
import mysql from 'mysql2/promise';

if (process.env.NODE_ENV === 'production') {
    const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
    if (required.some(key => !process.env[key]?.trim()) || process.env.DB_USER.toLowerCase() === 'root') {
        throw new Error('Production requires explicit non-root database credentials');
    }
} else if (process.env.NODE_ENV !== 'test') {
    try {
        process.loadEnvFile();
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
}

const pool = mysql.createPool({
    socketPath: process.env.DB_SOCKET || undefined,
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'nims_db',

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 100
});

export default pool;
