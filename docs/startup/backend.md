# Start Express

Start [MariaDB](database.md) first. From the repository root, install the backend dependencies and verify the database connection.

```bash
cd backend
npm ci
node --env-file=../database/.env src/database/testConnection.js
```

The check should print `MySQL Connected Successfully` and `Database: nims_db`. The project's local `database/.env` supplies `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`. If your credentials are stored in `backend/.env`, use `--env-file=.env` in both Node commands on this page.

From the same terminal, start Express in watch mode.

```bash
node --env-file=../database/.env --watch src/server.js
```

Leave Express running at `http://127.0.0.1:3000`. Vite forwards API requests to that address.
