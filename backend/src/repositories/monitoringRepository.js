import pool from "../config/db.js";

export async function readMonitoring() {
  const [rows] = await pool.query(
    `SELECT interface_name AS name, interface_address AS address,
            last_automatic_check_at AS lastAutomaticCheckAt
     FROM network_monitoring WHERE id = 1`,
  );
  return rows[0] ?? { name: null, address: null, lastAutomaticCheckAt: null };
}

export async function saveMonitoring(name, address) {
  await pool.execute(
    `INSERT INTO network_monitoring (id, interface_name, interface_address)
     VALUES (1, ?, ?)
     ON DUPLICATE KEY UPDATE interface_name = ?, interface_address = ?`,
    [name, address, name, address],
  );
}

export async function recordAutomaticCheck() {
  await pool.query(
    `INSERT INTO network_monitoring (id, last_automatic_check_at)
     VALUES (1, CURRENT_TIMESTAMP(3))
     ON DUPLICATE KEY UPDATE last_automatic_check_at = CURRENT_TIMESTAMP(3)`,
  );
}
