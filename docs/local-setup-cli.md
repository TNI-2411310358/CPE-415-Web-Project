# NIMS local setup with the CLI

These steps set up React, Express, and a local database for NIMS. Use Node.js 22.12 or newer on the 22.x line, or Node.js 24 or newer. Run commands from the repository root unless a step specifies another directory.

## 1. Install project dependencies

```bash
node --version
npm --prefix backend ci
npm --prefix frontend ci
```

## 2. Start the database

On Ubuntu 24.04, install MariaDB with APT and start its system service.

```bash
sudo apt update
sudo apt install mariadb-server
sudo systemctl start mariadb
sudo mariadb
```

If you already use XAMPP, start its database in the XAMPP Control Panel. For a default Windows XAMPP installation, use Command Prompt in the repository root to connect as the database administrator.

```bat
"C:\xampp\mysql\bin\mysql.exe" -u root -p
```

Use the password for your database administrator. If the XAMPP administrator has an empty password, press Enter at the prompt.

## 3. Create and import the schema

In the database prompt, create a fresh database and a local application account. Substitute your application database password for `REPLACE_WITH_YOUR_PASSWORD`.

```sql
CREATE DATABASE nims_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'nims_app'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_YOUR_PASSWORD';
GRANT SELECT, INSERT, UPDATE ON nims_db.* TO 'nims_app'@'127.0.0.1';
EXIT;
```

Import the SQL dump from the repository root.

### Ubuntu

```bash
sudo mariadb nims_db < database/nims_db.sql
```

### Windows XAMPP

Run the import in Command Prompt.

```bat
"C:\xampp\mysql\bin\mysql.exe" -u root -p nims_db < database\nims_db.sql
```

The base SQL creates empty `users` and `user_sessions` tables. No account is seeded. See [deployment](DEPLOYMENT.md) for role provisioning and upgrade checks. Import it once into a fresh database. The repository currently uses this dump to initialize the schema. Apply the device inventory migration after importing the base schema. Existing databases need only unapplied migrations in order. Run this from the repository root using a database administrator.

Ubuntu or WSL with a MariaDB system service

```bash
sudo mariadb nims_db < database/migrations/001_create_devices.sql
```

Windows with the MySQL client on PATH, from Command Prompt

```bat
mysql.exe -u root -p nims_db < database\migrations\001_create_devices.sql
```

For XAMPP, use the same command with `"C:\xampp\mysql\bin\mysql.exe"` in place of `mysql.exe`. Apply [002_add_device_last_seen.sql](../database/migrations/002_add_device_last_seen.sql) once after migration 001, using the same command with the new filename. The app user needs `SELECT`, `INSERT`, and `UPDATE` on `devices`. The schema-level grant above already covers them.

Apply [003_add_device_health_and_monitoring.sql](../database/migrations/003_add_device_health_and_monitoring.sql) once after migration 002. Use the same command with that filename. The app user needs `DELETE` on `devices` and `SELECT`, `INSERT`, and `UPDATE` on `network_monitoring`. For the example `nims_app` account, the existing schema-level grant covers monitoring settings. Add the table-specific removal grant as a database administrator.

```sql
GRANT DELETE ON nims_db.devices TO 'nims_app'@'127.0.0.1';
```

Apply [004_create_device_check_history.sql](../database/migrations/004_create_device_check_history.sql) once after migration 003. The existing schema-level grant covers the history table. For table-specific grants, provide the app account `SELECT` and `INSERT` on `device_check_history`.

The Devices page saves each device to the signed-in user's inventory. The same user can save an IP address once. A newly saved device starts with the Unknown status.

## 4. Verify the connection and start Express

Run the connection check in the backend terminal before starting Express.

```bash
cd backend
node src/database/testConnection.js
```

Once the check prints `MySQL Connected Successfully` and `Database: nims_db`, start Express from the same terminal.

```bash
node --env-file=.env --watch src/server.js
```

Leave that terminal open. If the startup process immediately exits, check whether another backend already uses port 3000.

## 5. Start the frontend

Open a second terminal in the repository root for Vite.

```bash
npm --prefix frontend run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. Register with a new username and email, then log in with the account you created. Successful registration opens the thank-you page. Successful login opens Devices. Select **Account** to verify that your profile details load.
