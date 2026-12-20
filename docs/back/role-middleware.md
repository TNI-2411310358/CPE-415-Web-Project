# Role middleware line by line

This middleware factory checks a user's role after authentication has populated req.user. [roleMiddleware.js](../../backend/src/middleware/roleMiddleware.js)

## Authorized roles

| Line | What it does |
| ---: | --- |
| 1 | Defines the factory. The rest parameter collects all allowed roles into an array. |
| 2 | Returns the Express middleware that closes over that array. |
| 3 | Checks whether the request has an authenticated user. |
| 4 | Returns HTTP 401 if no user is available. |
| 5 | Marks the request as unsuccessful. |
| 6 | Asks the client to sign in. |
| 7 | Closes the object and its enclosing call. |
| 8 | Closes the current block. |
| 9 | Blank line for readability. |
| 10 | Checks whether the authenticated user's role is in the allowed list. |
| 11 | Returns HTTP 403 when the user lacks the required role. |
| 12 | Marks the authorization check as unsuccessful. |
| 13 | Reports that the user lacks access. |
| 14 | Closes the object and its enclosing call. |
| 15 | Closes the current block. |
| 16 | Blank line for readability. |
| 17 | Passes control to the next middleware or handler when the role is allowed. |
| 18 | Ends the returned middleware function. |
| 19 | Ends the role middleware factory. |
