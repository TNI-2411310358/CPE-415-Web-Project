import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { prepareDatabase } from './local-database.mjs';
import { configureWebAdmin } from './local-admin.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const backend = resolve(root, 'backend');
const npm = process.env.npm_execpath;
const shutdown = new AbortController();
const children = new Set();
const reservations = new Set();
let prompt;

function closePrompt() {
    const current = prompt;
    prompt = undefined;
    current?.close();
}

function cleanup() {
    closePrompt();
    for (const server of reservations) server.close();
    for (const { child } of children) child.kill();
}

function interrupt() {
    shutdown.abort();
    process.exitCode = 130;
    cleanup();
}

process.once('SIGINT', interrupt);
process.once('SIGTERM', interrupt);

function start(command, args, options) {
    shutdown.signal.throwIfAborted();
    const child = spawn(command, args, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'], ...options });
    const task = { child };
    task.done = new Promise(resolve => {
        child.once('error', error => resolve({ error }));
        child.once('exit', (code, signal) => resolve({ code, signal }));
    }).finally(() => children.delete(task));
    children.add(task);
    return task;
}

async function run(command, args) {
    const result = await start(command, args).done;
    if (result.error) throw result.error;
    if (result.code !== 0) throw new Error(`${command} exited with ${result.code ?? result.signal}.`);
}

async function reserve(port) {
    const server = createServer(socket => socket.destroy());
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', resolve);
    }).catch(error => {
        throw new Error(`Port ${port} is unavailable (${error.code}). Stop the process using it and try again.`);
    });
    reservations.add(server);
    return () => new Promise((resolve, reject) => {
        reservations.delete(server);
        server.close(error => error ? reject(error) : resolve());
    });
}

function createPrompts() {
    let hidden = false;
    const output = new Writable({
        write(chunk, encoding, callback) {
            if (hidden) {
                callback();
            } else {
                process.stdout.write(chunk, encoding, callback);
            }
        },
    });
    prompt = createInterface({ input: process.stdin, output, terminal: true });
    prompt.on('SIGINT', interrupt);
    prompt.on('close', () => {
        if (prompt && !shutdown.signal.aborted) interrupt();
    });

    const ask = label => prompt.question(label, { signal: shutdown.signal });
    async function secret(label) {
        process.stdout.write(label);
        hidden = true;
        try {
            return await ask('');
        } finally {
            hidden = false;
            process.stdout.write('\n');
        }
    }
    return { ask, secret };
}

async function main() {
    const [, , mode, action] = process.argv;
    if (mode && (mode !== 'admin' || !['add', 'set-password'].includes(action))) {
        throw new Error('Use npm run admin -- add or npm run admin -- set-password.');
    }
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
        throw new Error('Run this command in an interactive terminal to enter your passwords.');
    }
    if (!npm) throw new Error('Start NIMS with npm run build.');

    const releaseWeb = mode ? undefined : await reserve(4173);
    const releaseApi = mode ? undefined : await reserve(3000);
    if (!mode) {
        await run(process.execPath, [npm, '--prefix', 'backend', 'ci', '--prefer-offline', '--no-audit', '--no-fund']);
    }

    const prompts = createPrompts();
    const require = createRequire(resolve(backend, 'package.json'));
    const db = await prepareDatabase({
        root, backend, mysql: require('mysql2/promise'), start, run, ...prompts,
        signal: shutdown.signal,
    });
    try {
        await configureWebAdmin(db.connection, prompts, action);
    } finally {
        await db.connection.end();
    }
    closePrompt();
    if (mode) return;

    await run(process.execPath, [npm, '--prefix', 'frontend', 'ci', '--include=dev', '--prefer-offline', '--no-audit', '--no-fund']);
    await run(process.execPath, [npm, '--prefix', 'frontend', 'run', 'build']);

    await releaseApi();
    const api = start(process.execPath, ['src/server.js'], {
        cwd: backend,
        env: { ...process.env, ...db.environment, NODE_ENV: 'development', PORT: '3000' },
    });
    await releaseWeb();
    const web = start(process.execPath, [
        'frontend/node_modules/vite/bin/vite.js', 'preview', 'frontend',
        '--host', '127.0.0.1', '--port', '4173', '--strictPort',
    ]);

    const { result, name } = await Promise.race([
        api.done.then(result => ({ result, name: 'API' })),
        web.done.then(result => ({ result, name: 'Frontend' })),
    ]);
    if (!shutdown.signal.aborted) {
        throw result.error ?? new Error(`${name} stopped (${result.code ?? result.signal}).`);
    }
}

try {
    await main();
} catch (error) {
    if (!shutdown.signal.aborted) {
        console.error(error.message);
        process.exitCode = 1;
    }
} finally {
    cleanup();
    await Promise.all([...children].map(task => task.done));
}
