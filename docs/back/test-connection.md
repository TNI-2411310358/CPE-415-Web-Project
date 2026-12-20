# Database connection check line by line

This local script checks which database the shared pool can reach and closes the pool before exiting. [testConnection.js](../../backend/src/database/testConnection.js)

## Connection probe and cleanup

| Line | What it does |
| ---: | --- |
| 1 | Loads local database settings before the pool module initializes. |
| 2 | Imports the shared connection pool. |
| 3 | Blank line for readability. |
| 4 | Opens the block for the connection probe. |
| 5 | Runs a query through the pool and reads the rows from the driver result. |
| 6 | Asks the database server for the currently selected database name. |
| 7 | Closes the function call. |
| 8 | Blank line for readability. |
| 9 | Prints a success message after the query completes. |
| 10 | Prints the database name from the first returned row. |
| 11 | Blank line for readability. |
| 12 | Handles connection and query errors. |
| 13 | Prints a short failure message. |
| 14 | Prints the underlying error message for local diagnosis. |
| 15 | Blank line for readability. |
| 16 | Runs cleanup after either success or failure. |
| 17 | Closes the pool and waits for its connections to finish closing. |
| 18 | Closes the current block. |
