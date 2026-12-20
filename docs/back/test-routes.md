# Protected test routes line by line

These routes demonstrate session and role checks. The frontend Account page uses /api/test/protected to retrieve its current profile. [testRoutes.js](../../backend/src/routes/testRoutes.js)

## Imports and profile route

| Line | What it does |
| ---: | --- |
| 1 | Blank line for readability. |
| 2 | Imports Express to create the router. |
| 3 | Blank line for readability. |
| 4 | Opens the named import for session middleware. |
| 5 | Selects the middleware that checks the bearer token and sets req.user. |
| 6 | Loads that middleware from its source module. |
| 7 | Blank line for readability. |
| 8 | Opens the named import for role middleware. |
| 9 | Selects the factory that builds a role check. |
| 10 | Loads the role factory from its source module. |
| 11 | Blank line for readability. |
| 12 | Creates the Express router. |
| 13 | Blank line for readability. |
| 14 | Marks the authentication test route. |
| 15 | Registers the protected GET route and runs authentication before its handler. |
| 16 | Sends HTTP 200 with a JSON response. |
| 17 | Marks the response as successful. |
| 18 | Adds the signed-in message. |
| 19 | Includes the user loaded by authentication middleware. |
| 20 | Closes the object and its enclosing call. |
| 21 | Closes the profile route registration. |
| 22 | Blank line for readability. |

## Admin access test

| Line | What it does |
| ---: | --- |
| 23 | Labels the route that is limited to Admin. |
| 24 | Begins registering another GET route. |
| 25 | Sets the route to `/api/test/admin` under the mounted prefix. |
| 26 | Checks the session before checking the user's role. |
| 27 | Requires the user's role to be `admin`. |
| 28 | Opens the handler that runs after both checks pass. |
| 29 | Sends HTTP 200 with a JSON response. |
| 30 | Marks the admin access check as successful. |
| 31 | Supplies the Admin welcome message. |
| 32 | Closes the object and its enclosing call. |
| 33 | Closes the current block. |
| 34 | Closes the function call. |
| 35 | Blank line for readability. |

## Admin and Viewer access test

| Line | What it does |
| ---: | --- |
| 36 | Labels the route available to both Admin and Viewer. |
| 37 | Begins registering the Viewer access test. |
| 38 | Sets the route to `/api/test/viewer` under the mounted prefix. |
| 39 | Requires a valid session. |
| 40 | Allows users with either the `admin` or `viewer` role. |
| 41 | Opens the handler for authorized users. |
| 42 | Sends HTTP 200 with a JSON response. |
| 43 | Marks the access check as successful. |
| 44 | Supplies a message confirming the user's read access. |
| 45 | Closes the object and its enclosing call. |
| 46 | Closes the current block. |
| 47 | Closes the function call. |
| 48 | Blank line for readability. |
| 49 | Exports the router for mounting under `/api/test`. |
