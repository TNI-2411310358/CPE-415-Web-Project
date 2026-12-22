# NIMS

NIMS is a Network Infrastructure Management System built with React, Express, and a MySQL-compatible database. It includes per-account device inventory, a health dashboard, check history, a manual topology map, and Admin-only subnet discovery.

## Quick setup

### 1. Install prerequisites

Install Git and Node.js 22.12 or later in the 22.x line, or Node.js 24 or later, with npm. Check your installation in a terminal.

```sh
git --version
node --version
npm --version
```

**Ubuntu or Debian.** Install the MariaDB server and client tools. The launcher starts a private MariaDB instance under the checkout, so you can run it as your normal user.

```bash
sudo apt update
sudo apt install mariadb-server mariadb-client
```

**Windows.** Install MariaDB with the Windows MSI installer. Enable the database instance, Windows service, and TCP networking during installation. Set a MariaDB administrator password and start the service. The launcher connects to `127.0.0.1:3306` by default. If you chose a different port, such as 3307, set it in PowerShell before running the launcher. [MariaDB Windows installer guide](https://mariadb.com/docs/server/server-management/install-and-upgrade-mariadb/installing-mariadb/binary-packages/installing-mariadb-msi-packages-on-windows)

```powershell
$env:NIMS_DB_PORT = "3307"
```

If PowerShell blocks `npm.ps1`, use `npm.cmd` in place of `npm` in the commands below.

### 2. Clone and start NIMS

Open an interactive terminal in VS Code or your terminal app. Clone the repository if you need a fresh checkout.

```sh
git clone https://github.com/TNI-2411310358/CPE-415-Web-Project.git
cd CPE-415-Web-Project
```

Run the launcher from the repository root.

```sh
npm run build
```

### 3. Answer the setup prompts

1. **Prepare MariaDB on Windows.** On first setup, answer `y` to **Prepare the database with a MariaDB administrator?** if `nims_db` or the `nims_dev` database user still needs to be created. Enter the MariaDB administrator username and password from the database installation. On later runs, press Enter to accept the default `N`. The private Linux database is prepared automatically.
2. **Set the NIMS database password.** If the launcher is creating the `nims_dev` database user, choose and confirm a password of at least eight characters. On subsequent runs, enter that same password. The launcher hides passwords as you type and does not write them to an environment file.
3. **Create the first web admin.** If the database has no active NIMS web admin, enter a username, email address, full name, and password. You can press Enter to use `admin` as the username and `Administrator` as the full name. Choose and confirm a password of at least eight characters. Use the web admin username and password to sign in to NIMS. The MariaDB credentials are for setup and the database connection.

### 4. Open the app

The launcher installs the dependencies, builds the frontend, and starts the app at [http://127.0.0.1:4173](http://127.0.0.1:4173). The API runs on port `3000`. Keep the terminal open while using NIMS. Press Ctrl+C to stop the services the launcher started. Run `npm run build` again to restart, using the same database password and web account.

### Manage web admins from the terminal

```bash
npm run admin -- add
npm run admin -- set-password
```

Enter the database password and authenticate as an existing web admin to add another admin or change an admin password. Changing a password signs that admin out of existing sessions.

### Troubleshooting

- **Port 3000 or 4173 is unavailable.** Stop any previous NIMS launcher or other process using the reported port, then rerun `npm run build`.
- **MariaDB rejected the username or password.** Enter the `nims_dev` password at the NIMS database prompt. If you selected database preparation on Windows, enter the MariaDB administrator password only at that prompt.
- **MariaDB is not listening on Windows.** Check that the MariaDB service is running and that `NIMS_DB_PORT` matches the configured TCP port if it differs from `3306`.

For hot reload or a separately managed database, use the [startup guides](docs/startup/README.md) and the [CLI setup guide](docs/local-setup-cli.md). The [development overview](docs/setup.md) describes the available pages and their current behavior.
