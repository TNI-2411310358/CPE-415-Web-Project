# Start NIMS locally

Use Node.js 22.12 or later in the 22.x line, or Node.js 24 or later. Start each component in its own terminal and leave it running.

1. [MariaDB database](database.md) listens on `127.0.0.1:3306`.
2. [Express backend](backend.md) listens on `127.0.0.1:3000`.
3. [React frontend](frontend.md) usually runs at `http://localhost:5173`.

Open the URL Vite prints. To verify the full setup, register a new account, sign in, and open **Account** to check that your profile loads.

To stop NIMS, press **Ctrl+C** in the frontend terminal, then the backend terminal, then the project-local MariaDB terminal.
