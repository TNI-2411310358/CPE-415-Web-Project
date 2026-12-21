ALTER TABLE devices ADD COLUMN address_since_at TIMESTAMP(3) NULL DEFAULT NULL;

CREATE TABLE IF NOT EXISTS device_check_history (
  device_id INT UNSIGNED NOT NULL,
  ip_address VARBINARY(16) NOT NULL,
  checked_at TIMESTAMP(3) NOT NULL,
  result VARCHAR(16) NOT NULL,
  status VARCHAR(16) NOT NULL,
  response_ms DECIMAL(12,3) NULL,
  PRIMARY KEY (device_id, checked_at),
  KEY idx_device_check_history_address (device_id, ip_address, checked_at),
  CONSTRAINT fk_device_check_history_device FOREIGN KEY (device_id) REFERENCES devices (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
