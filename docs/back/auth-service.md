# Authentication service line by line

This module handles account validation, password hashing, credential verification, and session creation or revocation. It returns results to the controller and uses the repository for database access. [authService.js](../../backend/src/services/authService.js)

## Imports and password hashing

| Line | What it does |
| ---: | --- |
| 1 | Imports Node's random-byte generator, scrypt password derivation, hashing function, and timing-safe comparison. |
| 2 | Imports `promisify` to adapt callback-based functions to promises. |
| 3 | Blank line for readability. |
| 4 | Marks the registration-related imports. |
| 5 | Opens the grouped repository import. |
| 6 | Imports the username lookup used by registration and login. |
| 7 | Imports the email lookup used by registration. |
| 8 | Imports the function that inserts a user. |
| 9 | Imports the function that inserts a session. |
| 10 | Imports the function that marks a session revoked. |
| 11 | Closes the repository import and identifies its source. |
| 12 | Blank line for readability. |
| 13 | Converts callback-based scrypt to a promise-returning function. |
| 14 | Blank line for readability. |
| 15 | Introduces the password-hashing helper. |
| 16 | Defines the async helper that hashes a new password. |
| 17 | Generates a random 16-byte salt and expresses it as hexadecimal text. |
| 18 | Blank line for readability. |
| 19 | Derives a 64-byte key from the password and salt with scrypt. |
| 20 | Blank line for readability. |
| 21 | Stores the algorithm, salt, and hexadecimal key in one dollar-separated string. |
| 22 | Closes the current block. |
| 23 | Blank line for readability. |

## Register an account

| Line | What it does |
| ---: | --- |
| 24 | Introduces the public registration service. |
| 25 | Exports the async function called by the registration controller. |
| 26 | Reads the username, email, full name, and password from the input object. |
| 27 | Blank line for readability. |
| 28 | Checks whether any of the four required values is missing or otherwise falsy. |
| 29 | Throws the missing-fields error handled by the controller. |
| 30 | Closes the current block. |
| 31 | Blank line for readability. |
| 32 | Requires a password length of at least eight. |
| 33 | Throws the minimum-password-length error. |
| 34 | Closes the current block. |
| 35 | Blank line for readability. |
| 36 | Looks up the requested username. |
| 37 | Blank line for readability. |
| 38 | Checks whether a user already has that username. |
| 39 | Throws the duplicate-username error. |
| 40 | Closes the current block. |
| 41 | Blank line for readability. |
| 42 | Looks up the requested email. |
| 43 | Blank line for readability. |
| 44 | Checks whether a user already has that email address. |
| 45 | Throws the duplicate-email error. |
| 46 | Closes the current block. |
| 47 | Blank line for readability. |
| 48 | Hashes the password before sending account data to the repository. |
| 49 | Blank line for readability. |
| 50 | Starts inserting the new user and waits for the generated ID. |
| 51 | Passes the username to the repository. |
| 52 | Passes the email address. |
| 53 | Passes the full name. |
| 54 | Passes the derived password hash. |
| 55 | Closes the object and its enclosing call. |
| 56 | Blank line for readability. |
| 57 | Starts the user summary returned to the controller. |
| 58 | Uses the generated user ID. |
| 59 | Includes the username. |
| 60 | Includes the email address. |
| 61 | Includes the full name. |
| 62 | Reports the Viewer role assigned to public accounts. |
| 63 | Closes the object or function expression. |
| 64 | Closes the current block. |
| 65 | Blank line for readability. |

## Verify login and create a session

| Line | What it does |
| ---: | --- |
| 66 | Marks the start of the login service. |
| 67 | Blank line for readability. |
| 68 | Exports the async login function and defaults missing request metadata to an empty object. |
| 69 | Reads the username and password from the credentials object. |
| 70 | Blank line for readability. |
| 71 | Checks whether a username or password is missing. |
| 72 | Throws the missing-credentials error. |
| 73 | Closes the current block. |
| 74 | Blank line for readability. |
| 75 | Labels the user lookup. |
| 76 | Looks up the user by username. |
| 77 | Blank line for readability. |
| 78 | Rejects a missing account or an inactive account. |
| 79 | Throws the shared invalid-credentials error. |
| 80 | Closes the current block. |
| 81 | Blank line for readability. |
| 82 | Labels the password verification step. |
| 83 | Calls the password-verification helper and waits for the result. |
| 84 | Supplies the password from the request. |
| 85 | Supplies the stored hash from the user's database row. |
| 86 | Closes the function call. |
| 87 | Blank line for readability. |
| 88 | Checks whether the password verification failed. |
| 89 | Throws the same invalid-credentials error when the password does not match. |
| 90 | Closes the current block. |
| 91 | Blank line for readability. |
| 92 | Labels the session-token creation step. |
| 93 | Generates a random 32-byte token and encodes it as hexadecimal text. |
| 94 | Blank line for readability. |
| 95 | Explains that the database receives the token hash. |
| 96 | Starts a SHA-256 hash. |
| 97 | Adds the raw token as the hash input. |
| 98 | Encodes the digest as hexadecimal text. |
| 99 | Blank line for readability. |
| 100 | Labels the session lifetime. |
| 101 | Sets the expiration to 24 hours after the current time. |
| 102 | Blank line for readability. |
| 103 | Waits for the repository to save the new session. |
| 104 | Associates the session with the signed-in user's ID. |
| 105 | Passes the token hash for database storage. |
| 106 | Records the request IP address when it is available. |
| 107 | Records the user agent when it is available. |
| 108 | Supplies the computed session expiration. |
| 109 | Closes the object and its enclosing call. |
| 110 | Blank line for readability. |
| 111 | Starts the value returned to the login controller. |
| 112 | Includes the raw token the client will present on protected requests. |
| 113 | Includes the session expiration. |
| 114 | Starts the user profile object in the login response. |
| 115 | Includes the user's ID. |
| 116 | Includes the username. |
| 117 | Includes the email address. |
| 118 | Includes the full name. |
| 119 | Includes the role. |
| 120 | Closes the current block. |
| 121 | Closes the object or function expression. |
| 122 | Closes the current block. |
| 123 | Blank line for readability. |

## Compare a password with its stored hash

| Line | What it does |
| ---: | --- |
| 124 | Defines the internal helper that verifies a submitted password. |
| 125 | Splits the stored hash into algorithm, salt, and derived-key text. |
| 126 | Blank line for readability. |
| 127 | Checks for the expected scrypt format and both required parts. |
| 128 | Rejects entries whose hash format does not match. |
| 129 | Closes the current block. |
| 130 | Blank line for readability. |
| 131 | Recomputes the 64-byte derived key with the saved salt. |
| 132 | Decodes the stored hexadecimal key into a Buffer. |
| 133 | Blank line for readability. |
| 134 | Checks that the two buffers are the same length before comparing them. |
| 135 | Returns false for a mismatched buffer length. |
| 136 | Closes the current block. |
| 137 | Blank line for readability. |
| 138 | Compares the two keys using Node's timing-safe comparison. |
| 139 | Closes the current block. |
| 140 | Blank line for readability. |

## Revoke a session

| Line | What it does |
| ---: | --- |
| 141 | Introduces the logout service. |
| 142 | Exports the async function that revokes a session. |
| 143 | Checks whether a token was supplied. |
| 144 | Throws the missing-token error handled by the controller. |
| 145 | Closes the current block. |
| 146 | Blank line for readability. |
| 147 | Starts a SHA-256 hash for the incoming token. |
| 148 | Adds the raw token as the hash input. |
| 149 | Produces the hexadecimal digest used to locate the session. |
| 150 | Blank line for readability. |
| 151 | Sends the token hash to the repository and waits for the update result. |
| 152 | Blank line for readability. |
| 153 | Checks whether the repository failed to revoke a session. |
| 154 | Throws the invalid-session error if no matching unrevoked row was updated. |
| 155 | Closes the current block. |
| 156 | Blank line for readability. |
| 157 | Reports successful session revocation. |
| 158 | Closes the current block. |
