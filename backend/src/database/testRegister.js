
import 'dotenv/config';

import { registerUser } from '../services/authService.js';
import pool from '../config/db.js';

try {
    const user = await registerUser({
        username: 'testuser01',
        email: 'testuser01@example.com',
        fullName: 'Test User',
        password: 'TestPassword123'
    });

    console.log('Register Successfully!');
    console.log(user);

} catch (error) {
    console.error('Register Failed!');
    console.error(error.message);

} finally {
    await pool.end();
}
