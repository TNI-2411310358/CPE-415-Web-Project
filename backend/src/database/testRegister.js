import { randomUUID } from 'node:crypto';

if (process.env.NODE_ENV !== 'test' || process.env.DB_NAME !== 'nims_review' || !process.env.DB_SOCKET) {
    throw new Error('Requires the isolated nims_review test socket');
}
const { registerUser } = await import('../services/authService.js');
const { default: pool } = await import('../config/db.js');
const username = randomUUID();
try {
    await registerUser({
        username,
        email: username + '@example.invalid',
        full_name: 'Registration fixture',
        password: randomUUID()
    });
    console.log('Registration succeeded');
} catch {
    console.error('Registration failed');
    process.exitCode = 1;
} finally {
    await pool.end();
}
