import { randomBytes, scrypt as scryptCallback,createHash, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

// ----Register part----
import {
    findUserByUsername,
    findUserByEmail,
    createUser,
    createUserSession,
    revokeUserSession
} from '../repositories/userRepository.js';

const scrypt = promisify(scryptCallback);

// เข้ารหัส Password
async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');

    const derivedKey = await scrypt(password, salt, 64);

    return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

// สมัครสมาชิก
export async function registerUser(user) {
    const { username, email, full_name, password } = user ?? {};

    if (![username, email, full_name, password].every(value => typeof value === 'string' && value.trim()) ||
        username.length > 50 || email.length > 100 || full_name.length > 100 ||
        password.length > 1024 || !/^[^@\s]+@[^@\s]+$/.test(email)) {
        throw new Error('กรุณากรอกข้อมูลให้ครบ');
    }

    if (password.length < 8) {
        throw new Error('Password ต้องมีอย่างน้อย 8 ตัวอักษร');
    }

    const existingUsername = await findUserByUsername(username);

    if (existingUsername) {
        throw new Error('Username นี้ถูกใช้งานแล้ว');
    }

    const existingEmail = await findUserByEmail(email);

    if (existingEmail) {
        throw new Error('Email นี้ถูกใช้งานแล้ว');
    }

    const passwordHash = await hashPassword(password);

    const userId = await createUser({
        username,
        email,
        full_name,
        passwordHash
    });

    return {
        id: userId,
        username,
        email,
        full_name,
        role: 'viewer'
    };
}

// ----Login part----

export async function loginUser(credentials, requestInfo = {}) {
    const { username, password } = credentials ?? {};

    if (typeof username !== 'string' || !username.trim() || username.length > 50 ||
        typeof password !== 'string' || !password || password.length > 1024) {
        throw new Error('กรุณากรอก Username และ Password');
    }

    // ค้นหาผู้ใช้
    const user = await findUserByUsername(username);

    if (!user || !user.is_active) {
        throw new Error('Username หรือ Password ไม่ถูกต้อง');
    }

    // ตรวจสอบ Password
    const isValid = await verifyPassword(
        password,
        user.password_hash
    );

    if (!isValid) {
        throw new Error('Username หรือ Password ไม่ถูกต้อง');
    }

    // สร้าง Session Token
    const token = randomBytes(32).toString('hex');

    // เก็บเฉพาะ Hash ของ Token ใน Database
    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex');

    // กำหนด Session อายุ 24 ชั่วโมง
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await createUserSession({
        userId: user.id,
        tokenHash,
        ipAddress: requestInfo.ipAddress || null,
        userAgent: requestInfo.userAgent || null,
        expiresAt
    });

    return {
        token,
        expiresAt,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            full_name: user.full_name,
            role: user.role
        }
    };
}

async function verifyPassword(password, storedHash) {
    const [algorithm, salt, key] = storedHash.split('$');

    if (algorithm !== 'scrypt' || !salt || !key) {
        return false;
    }

    const derivedKey = await scrypt(password, salt, 64);
    const storedKey = Buffer.from(key, 'hex');

    if (storedKey.length !== derivedKey.length) {
        return false;
    }

    return timingSafeEqual(derivedKey, storedKey);
}

// Logout User
export async function logoutUser(token) {
    if (!token) {
        throw new Error('ไม่พบ Token');
    }

    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex');

    const revoked = await revokeUserSession(tokenHash);

    if (!revoked) {
        throw new Error('Session ไม่ถูกต้องหรือหมดอายุแล้ว');
    }

    return true;
}
