# Authentication middleware line by line

This middleware validates a bearer session token and loads the user before a protected route runs. [authMiddleware.js](../../backend/src/middleware/authMiddleware.js)

## Imports and bearer token

| Line | What it does |
| ---: | --- |
| 1 | Imports Node's hash function for deriving the stored session-token hash. |
| 2 | Blank line for readability. |
| 3 | Opens the named repository import. |
| 4 | Selects the query that finds a valid session and its associated user. |
| 5 | Loads that query from the user repository. |
| 6 | Blank line for readability. |
| 7 | Exports the async Express middleware. |
| 8 | Starts the block that handles authentication and database errors. |
| 9 | Reads the Authorization request header. |
| 10 | Blank line for readability. |
| 11 | Requires the header to start with the Bearer scheme and a space. |
| 12 | Returns HTTP 401 when the header is missing or uses another scheme. |
| 13 | Marks authentication as unsuccessful. |
| 14 | Asks the client to sign in. |
| 15 | Closes the object and its enclosing call. |
| 16 | Closes the current block. |
| 17 | Blank line for readability. |
| 18 | Removes the seven-character bearer prefix to get the raw token. |
| 19 | Blank line for readability. |
| 20 | Checks for an empty token after the prefix. |
| 21 | Returns HTTP 401 for an empty token. |
| 22 | Marks the token check as unsuccessful. |
| 23 | Adds the invalid-token message. |
| 24 | Closes the object and its enclosing call. |
| 25 | Closes the current block. |
| 26 | Blank line for readability. |

## Session lookup and request user

| Line | What it does |
| ---: | --- |
| 27 | Starts a SHA-256 hash for the supplied token. |
| 28 | Adds the raw token to the hash input. |
| 29 | Produces the hexadecimal digest used as the database lookup key. |
| 30 | Blank line for readability. |
| 31 | Queries for the user associated with the valid session. |
| 32 | Blank line for readability. |
| 33 | Checks whether the repository found a matching user and session. |
| 34 | Responds with HTTP 401 if the session lookup returned no user. |
| 35 | Marks the session check as unsuccessful. |
| 36 | Reports that the session is invalid or expired. |
| 37 | Closes the object and its enclosing call. |
| 38 | Closes the current block. |
| 39 | Blank line for readability. |
| 40 | Attaches the database user to `req.user` for later handlers. |
| 41 | Blank line for readability. |
| 42 | Passes control to the next Express middleware or route handler. |
| 43 | Blank line for readability. |

## Unexpected errors

| Line | What it does |
| ---: | --- |
| 44 | Catches unexpected errors from hashing or querying the database. |
| 45 | Logs the error on the server. |
| 46 | Blank line for readability. |
| 47 | Returns HTTP 500 for an internal error. |
| 48 | Marks the request as unsuccessful. |
| 49 | Sends a generic server-error message to the client. |
| 50 | Closes the object and its enclosing call. |
| 51 | Closes the current block. |
| 52 | Closes the current block. |
