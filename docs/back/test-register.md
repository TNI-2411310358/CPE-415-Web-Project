# Local registration check line by line

This manual script calls the registration service directly. Its sample payload currently uses fullName, while the service expects full_name, so the current script fails required-field validation before inserting a row. [testRegister.js](../../backend/src/database/testRegister.js)

## Fixture, output, and cleanup

| Line | What it does |
| ---: | --- |
| 1 | Blank line for readability. |
| 2 | Loads local database settings before importing modules that use the pool. |
| 3 | Blank line for readability. |
| 4 | Imports the registration service used by the Express controller. |
| 5 | Imports the shared pool so the script can close it. |
| 6 | Blank line for readability. |
| 7 | Starts the block that runs the manual registration check. |
| 8 | Calls the service with a sample account object and waits for the result. |
| 9 | Supplies the sample username. |
| 10 | Supplies the sample email address. |
| 11 | Supplies the display name under `fullName`. The service reads `full_name`. |
| 12 | Supplies a sample password for the test. |
| 13 | Closes the object and its enclosing call. |
| 14 | Blank line for readability. |
| 15 | Prints a success message if registration completes. |
| 16 | Prints the returned user summary. |
| 17 | Blank line for readability. |
| 18 | Handles errors from validation or the database. |
| 19 | Prints a short registration failure message. |
| 20 | Prints the error message from the service or driver. |
| 21 | Blank line for readability. |
| 22 | Runs cleanup whether the call succeeds or fails. |
| 23 | Closes the shared pool. |
| 24 | Closes the current block. |
