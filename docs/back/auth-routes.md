# Authentication routes line by line

This router maps requests under /api/auth to the authentication controller. [authRoutes.js](../../backend/src/routes/authRoutes.js)

## Route registration

| Line | What it does |
| ---: | --- |
| 1 | Imports Express to create a router. |
| 2 | Imports the registration, login, and logout request handlers. |
| 3 | Blank line for readability. |
| 4 | Creates a router that the app can mount under a common prefix. |
| 5 | Blank line for readability. |
| 6 | Sends `POST /api/auth/register` requests to the registration handler. |
| 7 | Sends `POST /api/auth/login` requests to the login handler. |
| 8 | Sends `POST /api/auth/logout` requests to the logout handler. |
| 9 | Blank line for readability. |
| 10 | Exports the authentication router. |
