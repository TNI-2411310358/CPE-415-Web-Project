# NIMS

NIMS is a Network Infrastructure Management System built with React, Express, and a MySQL-compatible database. It includes per-account device inventory, a health dashboard, check history, a manual topology map, and Admin-only subnet discovery.

## Local development

With Node.js 22.12+ on the 22.x line or Node.js 24+ and npm, run this from the repository root in an interactive terminal:

```bash
npm run build
```

On Linux, install the MariaDB server tools first. The command starts or reuses a private, checkout-local database. On Windows, install and start a [MariaDB Windows service](https://mariadb.com/docs/server/server-management/install-and-upgrade-mariadb/installing-mariadb/binary-packages/installing-mariadb-msi-packages-on-windows) with local TCP enabled. The launcher connects to `127.0.0.1:3306`. Set `NIMS_DB_PORT` if the service uses a different port. If `nims_db` and the `nims_dev` database user still need to be created, choose the database preparation option and enter your MariaDB administrator credentials. That account is separate from the web admin.

Enter the `nims_dev` database password at each launch. If setup creates the database user, choose and confirm its password. If there is no active NIMS web admin, choose the account details and password for the first admin. Existing web admins keep their credentials. The launcher hides the passwords as you type and does not save them to an environment file.

The launcher installs dependencies, builds the frontend, and starts it at [http://127.0.0.1:4173](http://127.0.0.1:4173) with the API on port 3000. Press Ctrl+C to stop the services it started. The database and web accounts persist between runs.

### Manage web admins from the terminal

```bash
npm run admin -- add
npm run admin -- set-password
```

Enter the database password and authenticate as an existing web admin to add another admin or change an admin password. Changing a password signs that admin out of existing sessions.

For hot reload or a separately managed database, use the [startup guides](docs/startup/README.md) and the [CLI setup guide](docs/local-setup-cli.md). The [development overview](docs/setup.md) describes the available pages and their current behavior.
