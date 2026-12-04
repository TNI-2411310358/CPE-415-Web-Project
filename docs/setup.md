# NIMS development setup

NIMS has a React frontend and an Express backend. The initial login and registration screens are available for local development.

## Login and registration

- The login screen opens at `/` and links to the registration form at `/register`.
- Login submits a username and password to `POST /api/auth/login` through the Vite development proxy. Express returns HTTP 400 for missing credentials and HTTP 501 for a valid request while account verification is pending.
- Registration collects a username, email, full name, and password. It checks that both password fields match and offers a role selector with Viewer as the default and Administrator as the other option. The selector is UI-only.
- Registration redirects to `/register/thanks` after matching passwords. The thank-you component exists, but that URL currently renders the login screen. Account creation and database integration are pending.

| Folder | Purpose |
| --- | --- |
| `frontend/public/` | Static assets |
| `frontend/src/` | React entry point, components, pages, API clients, and styles |
| `backend/src/` | Express app and server, configuration, database access, routes, controllers, services, repositories, and middleware |
| `backend/tests/` | Backend tests |
| `database/` | MySQL migrations and seed data |
| `docs/` | Project documentation |

## Install and run

Use Node.js 22.12+ on the 22.x release line, or Node.js 24+. From the NIMS project folder, install dependencies using the committed npm lockfiles.

```sh
npm --prefix frontend ci
npm --prefix backend ci
```

Start the frontend in one terminal.

```sh
npm --prefix frontend run dev
```

Open the URL Vite prints to see the login screen. It usually uses `http://localhost:5173` and chooses another port if that one is busy.

Start the backend in a second terminal.

```sh
npm --prefix backend run dev
```

Express listens at `http://127.0.0.1:3000` by default. Watch mode restarts the server when source files change. An HTTP 404 at the backend root is expected.

The backend can start without `.env`. To change the port, copy `backend/.env.example` to `backend/.env`, set `PORT`, and restart the backend. The template includes placeholders for future MySQL credentials. Git ignores the local `.env` file.

## Build the frontend

```sh
npm --prefix frontend run build
```

The production build is generated in `frontend/dist/`.
