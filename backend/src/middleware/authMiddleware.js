import { createHash } from 'node:crypto';

import {
    findActiveUserSession
} from '../repositories/userRepository.js';

export async function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน'
            });
        }

        const token = authHeader.slice(7);

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token ไม่ถูกต้อง'
            });
        }

        const tokenHash = createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await findActiveUserSession(tokenHash);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Session ไม่ถูกต้องหรือหมดอายุแล้ว'
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error('Auth Middleware Error:', error);

        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดภายใน Server'
        });
    }
}
