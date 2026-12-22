import { constants } from 'node:fs';
import { access, mkdir, readFile, readdir } from 'node:fs/promises';
import { userInfo } from 'node:os';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const database = 'nims_db';
const user = 'nims_dev';
const existingSchema = `
    SELECT devices.last_seen_at, devices.last_checked_at, devices.last_check_result,
           devices.consecutive_misses, devices.address_since_at
    FROM devices, network_monitoring, device_check_history, users, user_sessions LIMIT 0
`;

async function exists(path) {
    try {
        await access(path, constants.F_OK);
        return true;
    } catch (error) {
        if (error.code === 'ENOENT') return false;
        throw error;
    }
}

async function loadSchema(admin, root) {
    await admin.query('CREATE DATABASE IF NOT EXISTS nims_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    await admin.query('USE nims_db');
    const [tables] = await admin.query('SHOW TABLES');
    if (tables.length === 0) {
        await admin.query(await readFile(resolve(root, 'database/nims_db.sql'), 'utf8'));
    }
    try {
        await admin.query(existingSchema);
    } catch (error) {
        if (!['ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR'].includes(error.code)) throw error;
        const directory = resolve(root, 'database/migrations');
        for (const file of (await readdir(directory)).filter(file => /^00[1-4]_.*\.sql$/.test(file)).sort()) {
            const sql = await readFile(resolve(directory, file), 'utf8');
            await admin.query(sql.replaceAll('ADD COLUMN ', 'ADD COLUMN IF NOT EXISTS '));
        }
        await admin.query(existingSchema);
    }
}

async function startLocalDatabase({ backend, mysql, run, start, signal }) {
    const runtime = resolve(backend, '.env.mariadb');
    const datadir = resolve(runtime, 'data');
    const socketPath = resolve(runtime, 'db.sock');
    const username = userInfo().username;
    const adminOptions = { socketPath, user: username, multipleStatements: true };
    try {
        return { socketPath, admin: await mysql.createConnection(adminOptions) };
    } catch (error) {
        if (!['ENOENT', 'ECONNREFUSED'].includes(error.code)) throw error;
    }

    await mkdir(runtime, { recursive: true, mode: 0o700 });
    if (!await exists(resolve(datadir, 'mysql'))) {
        await run('mariadb-install-db', [
            '--no-defaults', `--datadir=${datadir}`, '--auth-root-authentication-method=socket',
            `--auth-root-socket-user=${username}`, '--skip-test-db',
        ]);
    }
    const server = start('mariadbd', [
        '--no-defaults', `--datadir=${datadir}`, `--socket=${socketPath}`,
        `--pid-file=${resolve(runtime, 'db.pid')}`, `--log-error=${resolve(runtime, 'db.log')}`,
        '--skip-networking', '--innodb-use-native-aio=0',
    ]);
    for (let attempt = 0; attempt < 30; attempt += 1) {
        const exited = await Promise.race([server.done, delay(1000, null, { signal })]);
        if (exited) throw exited.error ?? new Error(`MariaDB stopped. Check ${resolve(runtime, 'db.log')}.`);
        try {
            return { socketPath, admin: await mysql.createConnection(adminOptions) };
        } catch (error) {
            if (!['ENOENT', 'ECONNREFUSED'].includes(error.code)) throw error;
        }
    }
    throw new Error(`MariaDB did not start. Check ${resolve(runtime, 'db.log')}.`);
}

async function newPassword(secret, label) {
    const password = await secret(`Create ${label} password: `);
    if (password.length < 8 || password.length > 1024 || !password.trim()) {
        throw new Error('Use a password with 8 to 1024 characters.');
    }
    if (password !== await secret('Confirm password: ')) throw new Error('Passwords do not match.');
    return password;
}

export { newPassword };

export async function prepareDatabase(options) {
    const { root, mysql, ask, secret } = options;
    const tcp = process.platform === 'win32' || process.env.NIMS_DB_PORT !== undefined;
    const port = Number(process.env.NIMS_DB_PORT ?? 3306);
    if (tcp && (!Number.isInteger(port) || port < 1 || port > 65535)) {
        throw new Error('NIMS_DB_PORT must be a valid TCP port.');
    }
    const host = '127.0.0.1';
    const accountHost = tcp ? host : 'localhost';
    let transport = { host, port };
    let admin;
    let password;
    try {
        if (!tcp) {
            const local = await startLocalDatabase(options);
            admin = local.admin;
            transport = { socketPath: local.socketPath };
        } else if (/^y(es)?$/i.test((await ask('Prepare the database with a MariaDB administrator? [y/N] ')).trim())) {
            const administrator = (await ask('MariaDB administrator username [root]: ')).trim() || 'root';
            const adminPassword = await secret('MariaDB administrator password: ');
            if (!adminPassword) throw new Error('A MariaDB administrator password is required.');
            admin = await mysql.createConnection({
                ...transport, user: administrator, password: adminPassword, multipleStatements: true,
            });
        }

        let creatingUser = false;
        if (admin) {
            const [accounts] = await admin.execute('SELECT User FROM mysql.user WHERE User = ? AND Host = ?', [user, accountHost]);
            creatingUser = accounts.length === 0;
        }
        password = creatingUser ? await newPassword(secret, 'NIMS database') : await secret(`NIMS database password (${user}): `);
        if (!password) throw new Error('A NIMS database password is required.');

        if (admin) {
            if (!creatingUser) {
                const check = await mysql.createConnection({ ...transport, user, password });
                await check.end();
            }
            await loadSchema(admin, root);
            if (creatingUser) {
                // CREATE USER cannot bind its password using the prepared statement protocol.
                // Match mysql2's text escaping rules for this connection before using query().
                await admin.query("SET SESSION sql_mode = 'STRICT_TRANS_TABLES'");
                try {
                    await admin.query(`CREATE USER 'nims_dev'@'${accountHost}' IDENTIFIED BY ?`, [password]);
                } catch (error) {
                    throw new Error(`Could not create the NIMS database user (${error.code ?? 'unknown error'}).`);
                }
            }
            await admin.query(`GRANT SELECT, INSERT, UPDATE ON nims_db.* TO 'nims_dev'@'${accountHost}'`);
            await admin.query(`GRANT DELETE ON nims_db.devices TO 'nims_dev'@'${accountHost}'`);
        }
        const connection = await mysql.createConnection({ ...transport, user, password, database });
        try {
            await connection.query(existingSchema);
        } catch (error) {
            await connection.end();
            throw error;
        }
        return {
            connection,
            environment: {
                DB_HOST: host, DB_PORT: String(port), DB_SOCKET: transport.socketPath ?? '',
                DB_USER: user, DB_PASSWORD: password, DB_NAME: database,
            },
        };
    } catch (error) {
        if (error.code === 'ER_ACCESS_DENIED_ERROR') throw new Error('MariaDB rejected the username or password. Check your credentials and run the command again.');
        if (tcp && error.code === 'ER_BAD_DB_ERROR') throw new Error('The NIMS database is missing. Run setup and choose to prepare the database.');
        if (tcp && error.code === 'ECONNREFUSED') throw new Error(`MariaDB is not listening at ${host}:${port}. Start your local MariaDB service and try again.`);
        throw error;
    } finally {
        await admin?.end();
    }
}
