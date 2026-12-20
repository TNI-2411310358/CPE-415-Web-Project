import pool from "../config/db.js";

export async function listDevices(ownerId) {
  const [rows] = await pool.execute(
    `SELECT id, name, device_type AS type, INET6_NTOA(ip_address) AS ipAddress,
            location, status, last_seen_at AS lastSeenAt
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
  return { id: result.insertId, name, type, ipAddress, location, status: "Unknown", lastSeenAt: null };
}

export async function recordDeviceReplies(ownerId, replies) {
  if (!replies.length) return;

  const assignments = replies.map(() =>
    "WHEN INET6_ATON(?) THEN GREATEST(COALESCE(last_seen_at, ?), ?)",
  ).join(" ");
  const matches = replies.map(() => "INET6_ATON(?)").join(", ");
  const values = replies.flatMap(({ ip, checkedAt }) => {
    const seenAt = new Date(checkedAt);
    return [ip, seenAt, seenAt];
  });

  await pool.execute(
    `UPDATE devices
     SET last_seen_at = CASE ip_address ${assignments} ELSE last_seen_at END
     WHERE owner_id = ? AND ip_address IN (${matches})`,
    [...values, ownerId, ...replies.map(({ ip }) => ip)],
  );
}
