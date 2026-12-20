import pool from "../config/db.js";

const deviceSelect = `SELECT id, name, device_type AS type, INET6_NTOA(ip_address) AS ipAddress,
                            location,
                            CASE WHEN status = 'Unknown' AND last_seen_at IS NOT NULL
                                 THEN 'Online' ELSE status END AS status,
                            last_seen_at AS lastSeenAt, last_checked_at AS lastCheckedAt,
                            last_check_result AS lastCheckResult
                     FROM devices`;

export async function listDevices(ownerId) {
  const [rows] = await pool.execute(
    `${deviceSelect} WHERE owner_id = ? ORDER BY id`,
    [ownerId],
  );
  return rows;
}

export async function listDeviceOwners() {
  const [rows] = await pool.query("SELECT DISTINCT owner_id AS ownerId FROM devices ORDER BY owner_id");
  return rows.map(({ ownerId }) => ownerId);
}

export async function createDevice(ownerId, { name, type, ipAddress, location }) {
  const [result] = await pool.execute(
    `INSERT INTO devices (owner_id, name, device_type, ip_address, location)
     VALUES (?, ?, ?, INET6_ATON(?), ?)`,
    [ownerId, name, type, ipAddress, location],
  );
  return { id: result.insertId, name, type, ipAddress, location, status: "Unknown", lastSeenAt: null, lastCheckedAt: null, lastCheckResult: null };
}

export async function updateDevice(ownerId, id, { name, type, ipAddress, location }) {
  const [result] = await pool.execute(
    `UPDATE devices
     SET last_seen_at = CASE WHEN ip_address = INET6_ATON(?) THEN last_seen_at ELSE NULL END,
         status = CASE WHEN ip_address = INET6_ATON(?) THEN status ELSE 'Unknown' END,
         last_checked_at = CASE WHEN ip_address = INET6_ATON(?) THEN last_checked_at ELSE NULL END,
         last_check_result = CASE WHEN ip_address = INET6_ATON(?) THEN last_check_result ELSE NULL END,
         consecutive_misses = CASE WHEN ip_address = INET6_ATON(?) THEN consecutive_misses ELSE 0 END,
         name = ?, device_type = ?, ip_address = INET6_ATON(?), location = ?
     WHERE owner_id = ? AND id = ?`,
    [ipAddress, ipAddress, ipAddress, ipAddress, ipAddress, name, type, ipAddress, location, ownerId, id],
  );
  if (!result.affectedRows) return null;

  const [rows] = await pool.execute(
    `${deviceSelect} WHERE owner_id = ? AND id = ?`,
    [ownerId, id],
  );
  return rows[0] ?? null;
}

export async function removeDevice(ownerId, id) {
  const [result] = await pool.execute("DELETE FROM devices WHERE owner_id = ? AND id = ?", [ownerId, id]);
  return result.affectedRows > 0;
}

export async function recordDeviceChecks(ownerId, results) {
  for (const { ip, result, checkedAt } of results) {
    const checked = new Date(checkedAt);
    await pool.execute(
      `UPDATE devices
       SET status = CASE ?
             WHEN 'reply' THEN 'Online'
             WHEN 'no_reply' THEN CASE WHEN consecutive_misses >= 2 THEN 'Unreachable' ELSE 'Warning' END
             ELSE status END,
           consecutive_misses = CASE ?
             WHEN 'reply' THEN 0
             WHEN 'no_reply' THEN LEAST(consecutive_misses + 1, 3)
             ELSE consecutive_misses END,
           last_seen_at = CASE WHEN ? = 'reply' THEN ? ELSE last_seen_at END,
           last_checked_at = ?,
           last_check_result = ?
       WHERE owner_id = ? AND ip_address = INET6_ATON(?)
         AND (last_checked_at IS NULL OR last_checked_at < ?)`,
      [result, result, result, checked, checked, result, ownerId, ip, checked],
    );
  }
}
