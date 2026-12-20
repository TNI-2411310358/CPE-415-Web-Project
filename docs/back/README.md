# NIMS backend codebase

The backend is an Express API written in JavaScript. It uses the promise-based `mysql2` driver to read and write accounts and sessions in a MySQL-compatible database. The [local CLI setup guide](../local-setup-cli.md) covers running the server and importing the [initial schema](../../database/nims_db.sql).

## How a request reaches the database

1. The server starts the Express app on the local loopback address. The app parses JSON requests and mounts its routers.
2. The router picks an endpoint handler. Protected test routes check the session first and apply a role check where required.
3. The authentication controller reads the request and invokes the service. The service handles validation, password hashing, and session rules.
4. The repository runs SQL through the shared pool. The controller uses the service result to send a JSON response.

## Endpoints

| Request | What it does |
| --- | --- |
| `POST /api/auth/register` | Creates a Viewer account and returns HTTP 201 with a user summary. |
| `POST /api/auth/login` | Verifies credentials, creates a session, and returns the token, expiry, and profile. |
| `POST /api/auth/logout` | Reads the bearer token and revokes the matching session. |
| `GET /api/test/protected` | Returns the user for a valid session. The frontend Account page uses this response. |
| `GET /api/test/admin` | Checks for an authenticated Admin. |
| `GET /api/test/viewer` | Checks for an authenticated Admin or Viewer. |

## Line-by-line guides

| Area | Source walkthrough |
| --- | --- |
| Startup | [Server entry point](server.md) and [Express app](app.md) |
| Routes | [Authentication routes](auth-routes.md) and [protected test routes](test-routes.md) |
| HTTP handling | [Authentication controller](auth-controller.md) |
| Account and session rules | [Authentication service](auth-service.md) |
| Session and role checks | [Authentication middleware](auth-middleware.md) and [role middleware](role-middleware.md) |
| Database access | [Connection pool](db.md) and [user repository](user-repository.md) |
| Local checks | [Database connection](test-connection.md) and [registration](test-register.md) |

The connection check reads the current database name. The registration check calls the service directly with a sample account. Its current payload uses the wrong name for the full-name field, which is explained in its walkthrough.
