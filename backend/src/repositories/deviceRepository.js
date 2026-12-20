import pool from "../config/db.js";

export async function listDevices(ownerId) {
  const [rows] = await pool.execute(
    `SELECT id, name, device_type AS type, INET6_NTOA(ip_address) AS ipAddress,
            location, status
     FROM devices
     WHERE owner_id = ?
     ORDER BY id`,
    [ownerId],
  );
  return rows;
}

export async function createDevice(ownerId, { name, type, ipAddress, location }) {
  const [result] = await pool.execute(
    `INSERT INTO devices (owner_id, name, device_type, ip_address, location)
     VALUES (?, ?, ?, INET6_ATON(?), ?)`,
    [ownerId, name, type, ipAddress, location],
  );
  return { id: result.insertId, name, type, ipAddress, location, status: "Unknown" };
}
