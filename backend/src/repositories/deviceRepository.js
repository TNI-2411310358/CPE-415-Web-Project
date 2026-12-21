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
  const [rows] = await pool.query("SELECT DISTINCT owner_id AS ownerId FROM devices JOIN users ON users.id = devices.owner_id WHERE users.is_active = 1 ORDER BY owner_id");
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
         address_since_at = CASE WHEN ip_address = INET6_ATON(?) THEN address_since_at ELSE CURRENT_TIMESTAMP(3) END,
         name = ?, device_type = ?, ip_address = INET6_ATON(?), location = ?
     WHERE owner_id = ? AND id = ?`,
    [ipAddress, ipAddress, ipAddress, ipAddress, ipAddress, ipAddress, name, type, ipAddress, location, ownerId, id],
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
  if (!results.length) return;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const { ip, result, checkedAt, responseMs } of [...results].sort((a, b) => a.ip.localeCompare(b.ip, "en"))) {
      const checked = new Date(checkedAt);
      const [update] = await connection.execute(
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
           AND (last_checked_at IS NULL OR last_checked_at < ?)
           AND (address_since_at IS NULL OR address_since_at <= ?)`,
        [result, result, result, checked, checked, result, ownerId, ip, checked, checked],
      );

      if (update.affectedRows) {
        await connection.execute(
          `INSERT INTO device_check_history
             (device_id, ip_address, checked_at, result, status, response_ms)
           SELECT id, ip_address, last_checked_at, last_check_result,
                  CASE WHEN status = 'Unknown' AND last_seen_at IS NOT NULL
                       THEN 'Online' ELSE status END,
                  ?
           FROM devices WHERE owner_id = ? AND ip_address = INET6_ATON(?)`,
          [responseMs ?? null, ownerId, ip],
        );
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function readDeviceCheckHistory(ownerId, id) {
  const [devices] = await pool.execute(
    `SELECT id, INET6_NTOA(ip_address) AS ipAddress, address_since_at AS addressSinceAt
     FROM devices WHERE owner_id = ? AND id = ?`,
    [ownerId, id],
  );
  const device = devices[0];
  if (!device) return null;

  const scope = [device.id, device.ipAddress, device.addressSinceAt, device.addressSinceAt];
  const addressScope = "device_id = ? AND ip_address = INET6_ATON(?) AND (? IS NULL OR checked_at >= ?)";
  const [checks] = await pool.execute(
    `SELECT INET6_NTOA(ip_address) AS ipAddress, checked_at AS checkedAt,
            result, status, response_ms AS responseMs
     FROM device_check_history
     WHERE ${addressScope}
     ORDER BY checked_at DESC LIMIT 100`,
    scope,
  );
  const [[{ latestUnreachable }]] = await pool.execute(
    `SELECT MAX(checked_at) AS latestUnreachable
     FROM device_check_history
     WHERE ${addressScope}
       AND result = 'no_reply' AND status = 'Unreachable'`,
    scope,
  );

  let outage = null;
  if (latestUnreachable) {
    const [[{ previousReply, recoveredAt }]] = await pool.execute(
      `SELECT MAX(CASE WHEN checked_at < ? THEN checked_at END) AS previousReply,
              MIN(CASE WHEN checked_at > ? THEN checked_at END) AS recoveredAt
       FROM device_check_history
       WHERE ${addressScope} AND result = 'reply'`,
      [latestUnreachable, latestUnreachable, ...scope],
    );
    const [[{ firstMissAt, unreachableAt }]] = await pool.execute(
      `SELECT MIN(checked_at) AS firstMissAt,
              MIN(CASE WHEN status = 'Unreachable' THEN checked_at END) AS unreachableAt
       FROM device_check_history
       WHERE ${addressScope}
         AND result = 'no_reply' AND checked_at <= ? AND (? IS NULL OR checked_at > ?)`,
      [...scope, latestUnreachable, previousReply, previousReply],
    );
    outage = { firstMissAt, unreachableAt, recoveredAt };
  }

  return { checks, outage };
}
