
import pool from '../config/db.js';

// ----Register part----

export async function findUserByUsername(username) {
    const [rows] = await pool.execute(
        'SELECT * FROM users WHERE username = ? LIMIT 1',
        [username]
    );

    return rows[0] || null;
}

export async function findUserByEmail(email) {
    const [rows] = await pool.execute(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [email]
    );

    return rows[0] || null;
}

export async function createUser(user) {
    const [result] = await pool.execute(
        `INSERT INTO users
        (username, email, full_name, password_hash, role)
        VALUES (?, ?, ?, ?, ?)`,
        [
            user.username,
            user.email,
            user.full_name,
            user.passwordHash,
            'viewer'
        ]
    );

    return result.insertId;
}

// ----Login part-----

export async function findUserById(userId) {
    const [rows] = await pool.execute(
        `SELECT
            id,
            username,
            email,
            full_name,
            password_hash,
            role,
            is_active
         FROM users
         WHERE id = ?
         LIMIT 1`,
        [userId]
    );

    return rows[0] || null;
}

// User Session
export async function createUserSession(session) {
    const [result] = await pool.execute(
        `INSERT INTO user_sessions
        (user_id, token_jti, ip_address, user_agent,
         expires_at, last_activity_at)
        VALUES (?, ?, ?, ?, ?, NOW())`,
        [
            session.userId,
            session.tokenHash,
            session.ipAddress,
            session.userAgent,
            session.expiresAt
        ]
    );

    return result.insertId;
}

// Cancel User Session
export async function revokeUserSession(tokenHash) {
    const [result] = await pool.execute(
        `UPDATE user_sessions
         SET revoked_at = NOW()
         WHERE token_jti = ?
           AND revoked_at IS NULL`,
        [tokenHash]
    );

    return result.affectedRows > 0;
}

// ค้นหา Session ที่ยังใช้งานได้
export async function findActiveUserSession(tokenHash) {
    const [rows] = await pool.execute(
        `SELECT
            u.id,
            u.username,
            u.email,
            u.full_name,
            u.role
         FROM user_sessions s
         INNER JOIN users u ON s.user_id = u.id
         WHERE s.token_jti = ?
           AND s.revoked_at IS NULL
           AND s.expires_at > NOW()
           AND u.is_active = 1
         LIMIT 1`,
        [tokenHash]
    );

    return rows[0] || null;
}
