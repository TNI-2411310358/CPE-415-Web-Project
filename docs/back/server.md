# Server entry point line by line

This module starts the HTTP server. The app import initializes the database pool before this module's own settings loader runs. Use the startup command in the [CLI setup guide](../local-setup-cli.md) so the settings are available at import time. [server.js](../../backend/src/server.js)

## Configuration and listener

| Line | What it does |
| ---: | --- |
| 1 | Imports the configured Express application and initializes its imported modules. |
| 2 | Blank line for readability. |
| 3 | Starts the block that attempts to load local process settings. |
| 4 | Loads local process settings into Node's process environment. |
| 5 | Catches errors raised during that settings load. |
| 6 | Ignores a missing settings file and rethrows other load errors. |
| 7 | Closes the current block. |
| 8 | Blank line for readability. |
| 9 | Reads the HTTP port, defaults to 3000 if unset, and converts it to a number. |
| 10 | Blank line for readability. |
| 11 | Starts listening on the local loopback address and supplies a startup callback. |
| 12 | Prints the intended local URL from the callback. |
| 13 | Closes the object and its enclosing call. |
