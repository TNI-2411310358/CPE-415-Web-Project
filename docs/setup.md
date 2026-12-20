# NIMS development setup

NIMS has a React frontend and an Express backend with database-backed authentication.

The [frontend codebase guide](front/README.md) covers pages, components, and API calls. The [backend codebase guide](back/README.md) covers the Express request flow, authentication, and database access.

## Login and registration

- The login screen opens at `/` and links to the registration form at `/register`.
- Login submits credentials to `POST /api/auth/login` through the Vite development proxy. On success, React stores the session token for the current tab and opens `/devices`.
- Registration checks password confirmation and submits the account details to Express. Public accounts are assigned Viewer. Successful registration opens `/register/thanks`, which returns to Login after three seconds.

## Application pages

- `/devices` displays sample devices and four sample summary counts. **Add Device** opens a form and adds the new device to the list for the current page visit. Saving and loading per-user devices through the API is pending.
- `/dashboard` shows sample device counts and a **Needs attention** list with a link to Devices.
- `/account` loads the signed-in user's name, username, email, and role using the session token. A missing or expired session returns to Login. **Log out** ends the session and returns to Login.
- `/topology` is a placeholder.
- `/settings` provides local date, time, and language preferences with English and Thai translations.

| Folder | Purpose |
| --- | --- |
| `frontend/public/` | Static assets |
| `frontend/src/` | React entry point, components, pages, API clients, and styles |
| `backend/src/` | Express app and server, configuration, database access, routes, controllers, services, repositories, and middleware |
| `backend/tests/` | Backend tests |
| `database/` | Initial SQL dump for users and sessions, with folders reserved for migrations and seeds |
| `docs/` | Project documentation |

## Install and run

Follow the [local CLI setup guide](local-setup-cli.md) for dependencies, database import, and startup commands.

## Build the frontend

```sh
npm --prefix frontend run build
```

The production build is generated in `frontend/dist/`.
