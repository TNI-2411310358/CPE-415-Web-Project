import 'dotenv/config';
import pool from '../config/db.js';

try {
    const [rows] = await pool.query(
        'SELECT DATABASE() AS db_name'
    );

    console.log('MySQL Connected Successfully');
    console.log('Database:', rows[0].db_name);

} catch (error) {
    console.error('MySQL Connection Failed');
    process.exitCode = 1;

} finally {
    await pool.end();
}
