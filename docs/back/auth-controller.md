# Authentication controller line by line

The controller connects Express requests to the authentication service and turns service results or errors into HTTP responses. [authController.js](../../backend/src/controllers/authController.js)

## Registration request

| Line | What it does                                                     |
| ---: | ---------------------------------------------------------------- |
|    1 | Imports the registration, login, and logout service functions.   |
|    2 | Blank line for readability.                                      |
|    3 | Marks the registration handler section.                          |
|    4 | Blank line for readability.                                      |
|    5 | Exports the async handler for the registration route.            |
|    6 | Starts the block that calls the service and builds the response. |
|    7 | Passes the parsed request body to the registration service.      |
|    8 | Blank line for readability.                                      |
|    9 | Responds with HTTP 201 after the account is created.             |
|   10 | Marks registration as successful.                                |
|   11 | Adds the registration success message.                           |
|   12 | Returns the new user's summary in the response's data field.     |
|   13 | Closes the object and its enclosing call.                        |
|   14 | Blank line for readability.                                      |
|   15 | Starts handling a registration error.                            |
|   16 | Opens the condition for duplicate-account errors.                |
|   17 | Matches the service's duplicate-username message.                |
|   18 | Also matches its duplicate-email message.                        |
|   19 | Opens the conflict-response branch.                              |
|   20 | Sends HTTP 409 Conflict for a duplicate username or email.       |
|   21 | Marks the request as unsuccessful.                               |
|   22 | Returns the service's conflict message.                          |
|   23 | Closes the object and its enclosing call.                        |
|   24 | Closes the current block.                                        |
|   25 | Blank line for readability.                                      |
|   26 | Opens the condition for registration validation errors.          |
|   27 | Matches the missing-fields message.                              |
|   28 | Also matches the minimum-password-length message.                |
|   29 | Opens the bad-request branch.                                    |
|   30 | Sends HTTP 400 for invalid registration input.                   |
|   31 | Marks validation as unsuccessful.                                |
|   32 | Returns the service's validation message.                        |
|   33 | Closes the object and its enclosing call.                        |
|   34 | Closes the current block.                                        |
|   35 | Blank line for readability.                                      |
|   36 | Logs unexpected registration errors on the server.               |
|   37 | Blank line for readability.                                      |
|   38 | Sends HTTP 500 for an unexpected failure.                        |
|   39 | Marks registration as unsuccessful.                              |
|   40 | Returns a generic internal-server-error message.                 |
|   41 | Closes the object and its enclosing call.                        |
|   42 | Closes the current block.                                        |
|   43 | Closes the current block.                                        |
|   44 | Blank line for readability.                                      |

## Login request

| Line | What it does                                                                   |
| ---: | ------------------------------------------------------------------------------ |
|   45 | Marks the login handler section.                                               |
|   46 | Blank line for readability.                                                    |
|   47 | Exports the async handler for the login route.                                 |
|   48 | Starts the block that verifies credentials and creates a session.              |
|   49 | Passes the JSON credentials and request metadata to the login service.         |
|   50 | Records the client IP address from Express.                                    |
|   51 | Reads the browser's User-Agent header through Express.                         |
|   52 | Completes the service call and waits for the login result.                     |
|   53 | Blank line for readability.                                                    |
|   54 | Sends HTTP 200 when login succeeds.                                            |
|   55 | Marks login as successful.                                                     |
|   56 | Adds the login success message.                                                |
|   57 | Places the session token, expiry, and profile returned by the service in data. |
|   58 | Closes the object and its enclosing call.                                      |
|   59 | Blank line for readability.                                                    |
|   60 | Starts handling a login error.                                                 |
|   61 | Opens the condition for missing credentials.                                   |
|   62 | Matches the service's missing-username-or-password message.                    |
|   63 | Opens the validation-error response branch.                                    |
|   64 | Sends HTTP 400 for an incomplete login request.                                |
|   65 | Marks the request as unsuccessful.                                             |
|   66 | Returns the service's validation message.                                      |
|   67 | Closes the object and its enclosing call.                                      |
|   68 | Closes the current block.                                                      |
|   69 | Blank line for readability.                                                    |
|   70 | Opens the condition for rejected credentials.                                  |
|   71 | Matches the service's invalid-credentials message.                             |
|   72 | Opens the unauthorized response branch.                                        |
|   73 | Sends HTTP 401 when the credentials are rejected.                              |
|   74 | Marks the request as unsuccessful.                                             |
|   75 | Returns the service's login error message.                                     |
|   76 | Closes the object and its enclosing call.                                      |
|   77 | Closes the current block.                                                      |
|   78 | Blank line for readability.                                                    |
|   79 | Logs unexpected login failures on the server.                                  |
|   80 | Blank line for readability.                                                    |
|   81 | Sends HTTP 500 for an unexpected login failure.                                |
|   82 | Marks the request as unsuccessful.                                             |
|   83 | Returns a generic internal-server-error message.                               |
|   84 | Closes the object and its enclosing call.                                      |
|   85 | Closes the current block.                                                      |
|   86 | Closes the current block.                                                      |
|   87 | Blank line for readability.                                                    |

## Logout request

| Line | What it does                                                       |
| ---: | ------------------------------------------------------------------ |
|   88 | Marks the logout handler section.                                  |
|   89 | Blank line for readability.                                        |
|   90 | Blank line for readability.                                        |
|   91 | Exports the async handler for the logout route.                    |
|   92 | Starts the block that reads the token and revokes the session.     |
|   93 | Reads the request's Authorization header.                          |
|   94 | Blank line for readability.                                        |
|   95 | Checks for a missing header or a header without the Bearer prefix. |
|   96 | Sends HTTP 401 when the header cannot supply a bearer token.       |
|   97 | Marks the request as unsuccessful.                                 |
|   98 | Explains that logout requires the token.                           |
|   99 | Closes the object and its enclosing call.                          |
|  100 | Closes the current block.                                          |
|  101 | Blank line for readability.                                        |
|  102 | Removes the Bearer prefix and extracts the token.                  |
|  103 | Blank line for readability.                                        |
|  104 | Waits for the logout service to revoke the session.                |
|  105 | Blank line for readability.                                        |
|  106 | Sends HTTP 200 when logout succeeds.                               |
|  107 | Marks logout as successful.                                        |
|  108 | Returns the logout success message.                                |
|  109 | Closes the object and its enclosing call.                          |
|  110 | Blank line for readability.                                        |
|  111 | Starts handling a logout error.                                    |
|  112 | Opens the condition for recognized session errors.                 |
|  113 | Matches the service's missing-token message.                       |
|  114 | Also matches the service's invalid-session message.                |
|  115 | Opens the unauthorized response branch.                            |
|  116 | Sends HTTP 401 for those errors.                                   |
|  117 | Marks the request as unsuccessful.                                 |
|  118 | Returns the service's error message.                               |
|  119 | Closes the object and its enclosing call.                          |
|  120 | Closes the current block.                                          |
|  121 | Blank line for readability.                                        |
|  122 | Logs unexpected logout failures on the server.                     |
|  123 | Blank line for readability.                                        |
|  124 | Sends HTTP 500 for an unexpected failure.                          |
|  125 | Marks the request as unsuccessful.                                 |
|  126 | Returns a generic internal-server-error message.                   |
|  127 | Closes the object and its enclosing call.                          |
|  128 | Closes the current block.                                          |
|  129 | Closes the current block.                                          |
