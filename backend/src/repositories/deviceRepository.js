import pool from "../config/db.js";

const deviceSelect = `SELECT id, name, device_type AS type, INET6_NTOA(ip_address) AS ipAddress,
                            location,
                            CASE WHEN status = 'Unknown' AND last_seen_at IS NOT NULL
                                 THEN 'Online' ELSE status END AS status,
                            last_seen_at AS lastSeenAt
                     FROM devices`;

export async function listDevices(ownerId) {
  const [rows] = await pool.execute(
    `${deviceSelect} WHERE owner_id = ? ORDER BY id`,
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

export async function updateDevice(ownerId, id, { name, type, ipAddress, location }) {
  const [result] = await pool.execute(
    `UPDATE devices
     SET last_seen_at = CASE WHEN ip_address = INET6_ATON(?) THEN last_seen_at ELSE NULL END,
         status = CASE WHEN ip_address = INET6_ATON(?) THEN status ELSE 'Unknown' END,
         name = ?, device_type = ?, ip_address = INET6_ATON(?), location = ?
     WHERE owner_id = ? AND id = ?`,
    [ipAddress, ipAddress, name, type, ipAddress, location, ownerId, id],
  );
  if (!result.affectedRows) return null;

  const [rows] = await pool.execute(
    `${deviceSelect} WHERE owner_id = ? AND id = ?`,
    [ownerId, id],
  );
  return rows[0] ?? null;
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
