# NIMS development setup

NIMS uses React and Vite, an Express API, and a MySQL-compatible database. Run commands from the repository root, the directory containing `frontend/`, `backend/`, and `database/`.

## First installation

1. Use Node.js 22.12 or later in the 22.x line, or Node.js 24, with npm. The [local CLI guide](local-setup-cli.md) covers dependency installation and database setup on Ubuntu and Windows with XAMPP. The [release tests](SECURITY-REVIEW.md) used MariaDB 10.11 on Linux. MySQL and Windows remain unverified.
2. For an **empty database**, import [the base schema](../database/nims_db.sql) once, then apply [migrations 001 through 004](../database/migrations/) in order. Expect five empty tables and no seeded accounts. For an **existing database**, back it up, check the applied migrations, and run only missing scripts. See the [upgrade procedure](DEPLOYMENT.md#existing-installation-or-upgrade).
3. Configure a dedicated development database user. Keep `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in one local file. The commands below use `database/.env`. If you use `backend/.env`, replace `--env-file=../database/.env` with `--env-file=.env` in both commands. Keep credentials out of Git and the frontend.

## Start an existing installation

Use a separate terminal for each component. Leave the servers running while you use NIMS.

1. **Database** — Start your local MariaDB or MySQL service, normally on port 3306. If you already have the project-local MariaDB runtime, use the [database startup instructions](startup/database.md). Only one instance can listen on that port.
2. **Express** — Verify the database connection before starting the API.

   ```bash
   cd backend
   node --env-file=../database/.env src/database/testConnection.js
   node --env-file=../database/.env --watch src/server.js
   ```

   Expect `MySQL Connected Successfully`, the intended database name, and then `NIMS backend listening at http://127.0.0.1:3000`. The connection check alone does not verify migrations. See [backend startup](startup/backend.md).

3. **React** — From the repository root in another terminal, run the following.

   ```bash
   npm --prefix frontend run dev
   ```

   Open the **Local** URL Vite prints. It usually uses port 5173 and may choose 5174 if 5173 is busy. Vite forwards `/api` to Express on port 3000. See [frontend startup](startup/frontend.md).

To stop local development, press Ctrl+C in the frontend and backend terminals, then in the database terminal if you started a dedicated database there. Leave shared database services running.

## Verify the app without scanning a network

Use a fresh development database and leave Network Monitoring unconfigured. Register a test account, sign in, and open **Account** to confirm the profile loads. Add a device with the documentation address `192.0.2.10`, refresh **Devices**, and check that **Dashboard** counts it. Its status should remain **Unknown**. Edit the device, remove it, and log out.

| Route | Current behavior |
| --- | --- |
| `/` | Login stores the session token in the current tab and opens Devices. |
| `/register` and `/register/thanks` | Public registration creates a Viewer. Confirmation returns to Login after three seconds or immediately through the link. |
| `/devices` | Inventory is saved per account. Select a device name for details or use the three-dot menu to edit, inspect check history, or remove it. Removal deletes its history. |
| `/dashboard` | Four health cards summarize the signed-in user's inventory. Unknown devices are counted separately. Needs attention links to up to two affected devices. Refresh to load newer results. |
| `/topology` | The map uses saved devices and their health. Choose an optional parent when adding or editing a device. Manual links stay in this browser and do not sync through the database. |
| `/settings` | Language, time zone, and 12/24-hour format are browser preferences. English, Thai, and Japanese are available. Admins also see Network Monitoring. |
| `/account` | Shows the authenticated profile and role. Logging out revokes the session and returns to Login. |

## Optional network monitoring

Only configure a network you have permission to monitor. An Admin must first save a directly connected private IPv4 `/24` under **Settings → Network Monitoring**. Eligibility is based on the Linux or WSL Express host's interfaces. Without a matching saved interface, automatic checks have no targets and subnet discovery is unavailable.

- **Saved device checks** run in the background after login and every five minutes while Express runs. Viewers can manage their own inventory and trigger checks of eligible saved addresses. A reply sets Online, one or two misses set Warning, and three set Unreachable. Check errors preserve the previous health state.
- **Scan subnet** is an Admin-only operation beside **Add device**. It updates health for matching saved devices. Review responding addresses and explicitly save any new device you want to import. The radar indicates activity without measuring progress.
- **Test ping** checks one eligible address without changing inventory health.

See [network discovery](network-discovery.md) and [device check history](device-check-history.md) for details.

## Build and test

From the repository root, build the frontend with the following command.

```bash
npm --prefix frontend run build
```

Vite writes static files to `frontend/dist/`. The build does not start the API or initialize the database. For isolated API and browser regression tests, follow the [verification procedure](SECURITY-REVIEW.md#verification-record-and-replay). It requires a disposable database and simulated network checks.

For code details, see the [source walkthrough](CODE-WALKTHROUGH.md). Before considering deployment, review the [release checklist](RELEASE-CHECKLIST.md) and [deployment guide](DEPLOYMENT.md). The development servers are for local use only.
