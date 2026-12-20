CREATE TABLE IF NOT EXISTS devices (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  device_type VARCHAR(32) NOT NULL,
  ip_address VARBINARY(16) NOT NULL,
  location VARCHAR(150) NOT NULL DEFAULT '',
  status VARCHAR(16) NOT NULL DEFAULT 'Unknown',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_devices_owner_ip (owner_id, ip_address),
  CONSTRAINT fk_devices_owner FOREIGN KEY (owner_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
