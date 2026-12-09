# Express app line by line

This module constructs and exports the Express app. The listener starts in server.js. [app.js](../../backend/src/app.js)

## Imports and middleware

| Line | What it does |
| ---: | --- |
| 1 | Imports Express, which provides the application factory and JSON middleware. |
| 2 | Imports the middleware that sets CORS response headers. |
| 3 | Imports the router for registration, login, and logout. |
| 4 | Imports the router for protected test endpoints. |
| 5 | Blank line for readability. |
| 6 | Creates the Express application. |
| 7 | Blank line for readability. |
| 8 | Registers middleware that parses JSON request bodies into req.body. |
| 9 | Registers CORS middleware with its default options. |
| 10 | Blank line for readability. |

## Router mounts and export

| Line | What it does |
| ---: | --- |
| 11 | Mounts authentication routes under `/api/auth`. |
| 12 | Mounts the test and profile routes under `/api/test`. |
| 13 | Blank line for readability. |
| 14 | Exports the configured application for the server entry point. |
