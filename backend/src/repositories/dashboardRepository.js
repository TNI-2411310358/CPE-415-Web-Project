import pool from '../config/db.js';

export async function getDeviceSummary() {
    const [rows] = await pool.query(`
        SELECT
            COUNT(*) AS totalDevices,
            SUM(status = 'Online') AS online,
            SUM(status = 'Warning') AS warning,
            SUM(status = 'Offline') AS offline
        FROM devices
    `);

    return rows[0];
}

export async function getDevicesNeedingAttention() {
    const [rows] = await pool.query(`
        SELECT
            device_name,
            location,
            status
        FROM devices
        WHERE status IN ('Warning', 'Offline')
        ORDER BY
            CASE status
                WHEN 'Offline' THEN 1
                WHEN 'Warning' THEN 2
            END,
            device_name ASC
    `);

    return rows;
}
