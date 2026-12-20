ALTER TABLE devices
  ADD COLUMN last_checked_at TIMESTAMP(3) NULL DEFAULT NULL,
  ADD COLUMN last_check_result VARCHAR(16) NULL DEFAULT NULL,
  ADD COLUMN consecutive_misses TINYINT UNSIGNED NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS network_monitoring (
  id TINYINT UNSIGNED NOT NULL,
  interface_name VARCHAR(255) NULL,
  interface_address VARCHAR(15) NULL,
  last_automatic_check_at TIMESTAMP(3) NULL DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
