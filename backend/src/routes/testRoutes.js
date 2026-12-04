
import express from 'express';

import {
    authMiddleware
} from '../middleware/authMiddleware.js';

import {
    allowRoles
} from '../middleware/roleMiddleware.js';

const router = express.Router();

// ทดสอบ Authentication
router.get('/protected', authMiddleware, (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'คุณเข้าสู่ระบบแล้ว',
        user: req.user
    });
});

// เฉพาะ Admin
router.get(
    '/admin',
    authMiddleware,
    allowRoles('admin'),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: 'ยินดีต้อนรับ Admin'
        });
    }
);

// Admin และ Viewer
router.get(
    '/viewer',
    authMiddleware,
    allowRoles('admin', 'viewer'),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: 'คุณสามารถดูข้อมูลได้'
        });
    }
);

export default router;
