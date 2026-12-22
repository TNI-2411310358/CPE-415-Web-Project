import { hashPassword, verifyPassword } from '../backend/src/services/passwords.js';
import { newPassword } from './local-database.mjs';

async function addAdmin(connection, { ask, secret }) {
    const username = (await ask('Web admin username [admin]: ')).trim() || 'admin';
    const email = (await ask('Web admin email: ')).trim();
    const name = (await ask('Web admin full name [Administrator]: ')).trim() || 'Administrator';
    if (username.length > 50 || email.length > 100 || name.length > 100 || !/^[^@\s]+@[^@\s]+$/.test(email)) {
        throw new Error('Enter a valid email and a username and full name within the app limits.');
    }
    const password = await newPassword(secret, 'web admin');
    try {
        await connection.execute(
            "INSERT INTO users (username, email, full_name, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
            [username, email, name, await hashPassword(password)],
        );
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') throw new Error('That username or email is already in use.');
        throw error;
    }
    console.log(`Web admin account created: ${username}`);
}

export async function configureWebAdmin(connection, prompts, action) {
    const { ask, secret } = prompts;
    const [[{ acquired }]] = await connection.query("SELECT GET_LOCK('nims_local_web_admin', 0) AS acquired");
    if (!acquired) throw new Error('Another NIMS setup is managing web admins. Try again when it finishes.');
    try {
        const [admins] = await connection.query("SELECT 1 FROM users WHERE role = 'admin' AND is_active = 1 LIMIT 1");
        if (admins.length === 0) {
            console.log('Set up the first NIMS web admin.');
            await addAdmin(connection, prompts);
            return;
        }
        if (!action) return;

        const username = (await ask('Existing web admin username: ')).trim();
        const password = await secret('Existing web admin password: ');
        const [[admin]] = await connection.execute(
            "SELECT password_hash FROM users WHERE username = ? AND role = 'admin' AND is_active = 1",
            [username],
        );
        if (!admin || !password || password.length > 1024 || !await verifyPassword(password, admin.password_hash)) {
            throw new Error('Web admin credentials were rejected.');
        }
        if (action === 'add') {
            await addAdmin(connection, prompts);
            return;
        }

        const target = (await ask(`Web admin username to update [${username}]: `)).trim() || username;
        const [[user]] = await connection.execute("SELECT id FROM users WHERE username = ? AND role = 'admin'", [target]);
        if (!user) throw new Error('No web admin found with that username.');
        const replacement = await newPassword(secret, 'replacement web admin');
        const passwordHash = await hashPassword(replacement);
        await connection.beginTransaction();
        try {
            await connection.execute("UPDATE users SET password_hash = ? WHERE id = ? AND role = 'admin'", [passwordHash, user.id]);
            await connection.execute('UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL', [user.id]);
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        }
        console.log(`Updated the web admin password for ${target}.`);
    } finally {
        await connection.query("DO RELEASE_LOCK('nims_local_web_admin')");
    }
}
