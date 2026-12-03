import { registerUser, loginUser,logoutUser } from '../services/authService.js';

// ----Register part----

export async function register(req, res) {
    try {
        const user = await registerUser(req.body);

        return res.status(201).json({
            success: true,
            message: 'สมัครสมาชิกสำเร็จ',
            data: user
        });

    } catch (error) {
        if (
            error.message === 'Username นี้ถูกใช้งานแล้ว' ||
            error.message === 'Email นี้ถูกใช้งานแล้ว'
        ) {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message === 'กรุณากรอกข้อมูลให้ครบ' ||
            error.message === 'Password ต้องมีอย่างน้อย 8 ตัวอักษร'
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error('Register Error:', error);

        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดภายใน Server'
        });
    }
}

// ----Login part----

export async function login(req, res) {
    try {
        const result = await loginUser(req.body, {
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        return res.status(200).json({
            success: true,
            message: 'เข้าสู่ระบบสำเร็จ',
            data: result
        });

    } catch (error) {
        if (
            error.message === 'กรุณากรอก Username และ Password'
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message === 'Username หรือ Password ไม่ถูกต้อง'
        ) {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        console.error('Login Error:', error);

        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดภายใน Server'
        });
    }
}

//Logout User


export async function logout(req, res) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'ไม่พบ Token สำหรับออกจากระบบ'
            });
        }

        const token = authHeader.slice(7);

        await logoutUser(token);

        return res.status(200).json({
            success: true,
            message: 'ออกจากระบบสำเร็จ'
        });

    } catch (error) {
        if (
            error.message === 'ไม่พบ Token' ||
            error.message === 'Session ไม่ถูกต้องหรือหมดอายุแล้ว'
        ) {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        console.error('Logout Error:', error);

        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดภายใน Server'
        });
    }
}
