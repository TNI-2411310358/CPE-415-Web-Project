# User repository line by line

This module uses the shared pool to read and write users and sessions. SQL placeholders receive values through separate query arguments. [userRepository.js](../../backend/src/repositories/userRepository.js)

## User lookups and registration

| Line | What it does |
| ---: | --- |
| 1 | Blank line for readability. |
| 2 | Imports the shared database pool. |
| 3 | Blank line for readability. |
| 4 | Marks the functions used by registration. |
| 5 | Blank line for readability. |
| 6 | Exports the async username lookup used by registration and login. |
| 7 | Runs the lookup through the pool and reads the returned rows. |
| 8 | Selects the first matching users row, including fields used by login to verify the account. |
| 9 | Supplies the username value for the SQL placeholder. |
| 10 | Closes the function call. |
| 11 | Blank line for readability. |
| 12 | Returns the first matching row or null. |
| 13 | Closes the current block. |
| 14 | Blank line for readability. |
| 15 | Exports the async lookup used to check an email address. |
| 16 | Runs the email query and reads the result rows. |
| 17 | Selects only the ID of a matching user because registration needs to know whether an account exists. |
| 18 | Supplies the email value for the placeholder. |
| 19 | Closes the function call. |
| 20 | Blank line for readability. |
| 21 | Returns the matching row or null. |
| 22 | Closes the current block. |
| 23 | Blank line for readability. |
| 24 | Exports the function that inserts a user. |
| 25 | Starts the insert and reads the driver result. |
| 26 | Begins an INSERT into the users table. |
| 27 | Names the five columns to populate. |
| 28 | Provides a placeholder for each column value. |
| 29 | Opens the ordered list of values. |
| 30 | Supplies the username. |
| 31 | Supplies the email. |
| 32 | Supplies the full name. |
| 33 | Supplies the password hash returned by the service. |
| 34 | Sets the role to Viewer for registered accounts. |
| 35 | Closes the list of SQL parameter values. |
| 36 | Closes the function call. |
| 37 | Blank line for readability. |
| 38 | Returns the database-generated user ID. |
| 39 | Closes the current block. |
| 40 | Blank line for readability. |

## User lookup by ID

| Line | What it does |
| ---: | --- |
| 41 | Marks the next section as a user lookup for login-related work. |
| 42 | Blank line for readability. |
| 43 | Exports the lookup that finds an account by its ID. |
| 44 | Runs the query and reads the result rows. |
| 45 | Opens the SELECT statement. |
| 46 | Selects the user ID. |
| 47 | Selects the username. |
| 48 | Selects the email address. |
| 49 | Selects the full name. |
| 50 | Selects the stored password hash for internal use. |
| 51 | Selects the role. |
| 52 | Selects whether the account is active. |
| 53 | Reads the fields from the users table. |
| 54 | Filters by the user ID placeholder. |
| 55 | Restricts the query to one row. |
| 56 | Supplies the requested user ID. |
| 57 | Closes the function call. |
| 58 | Blank line for readability. |
| 59 | Returns the first result or null. |
| 60 | Closes the current block. |
| 61 | Blank line for readability. |

## Create a session

| Line | What it does |
| ---: | --- |
| 62 | Introduces session insertion. |
| 63 | Exports the function that creates a session record. |
| 64 | Runs the insert and captures the result. |
| 65 | Starts an INSERT into user_sessions. |
| 66 | Names the user ID, token identifier, IP address, and user agent columns. |
| 67 | Adds the expiry and last-activity columns. |
| 68 | Uses five placeholders and sets the initial last activity timestamp with NOW(). |
| 69 | Opens the ordered list of session values. |
| 70 | Supplies the user ID that owns the session. |
| 71 | Supplies the token hash stored in the token_jti column. |
| 72 | Supplies the request IP address. |
| 73 | Supplies the request user agent. |
| 74 | Supplies the expiration timestamp calculated by the service. |
| 75 | Closes the list of SQL parameter values. |
| 76 | Closes the function call. |
| 77 | Blank line for readability. |
| 78 | Returns the database-generated session ID. |
| 79 | Closes the current block. |
| 80 | Blank line for readability. |

## Revoke a session

| Line | What it does |
| ---: | --- |
| 81 | Introduces the operation that revokes a session. |
| 82 | Exports the async revocation function. |
| 83 | Runs the update and captures the write result. |
| 84 | Starts an UPDATE on user_sessions. |
| 85 | Sets the revocation time to the database server's current time. |
| 86 | Selects the row by its token hash. |
| 87 | Limits the update to a session that has yet to be revoked. |
| 88 | Supplies the token hash for the query. |
| 89 | Closes the function call. |
| 90 | Blank line for readability. |
| 91 | Returns true when at least one row was updated. |
| 92 | Closes the current block. |
| 93 | Blank line for readability. |

## Find an active session

| Line | What it does |
| ---: | --- |
| 94 | Introduces the query for an active authenticated session. |
| 95 | Exports the lookup used by authentication middleware. |
| 96 | Runs the query and reads the result rows. |
| 97 | Begins selecting fields for the authenticated user. |
| 98 | Returns the user's ID. |
| 99 | Returns the username. |
| 100 | Returns the email address. |
| 101 | Returns the full name. |
| 102 | Returns the role used by authorization middleware. |
| 103 | Starts from the user_sessions table. |
| 104 | Joins the session to its corresponding users row. |
| 105 | Matches the hash of the supplied session token. |
| 106 | Requires the session to be unrevoked. |
| 107 | Requires its expiry time to be later than the database server's current time. |
| 108 | Requires the user account to be active. |
| 109 | Limits the result to one row. |
| 110 | Supplies the token hash for the placeholder. |
| 111 | Closes the function call. |
| 112 | Blank line for readability. |
| 113 | Returns the user's profile for a valid session, or null. |
| 114 | Closes the current block. |
