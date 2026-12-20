# Database pool line by line

This module creates the shared MySQL-compatible connection pool used by the repository and the local database scripts. [db.js](../../backend/src/config/db.js)

## Pool configuration

| Line | What it does |
| ---: | --- |
| 1 | Blank line for readability. |
| 2 | Imports the promise-based interface from `mysql2`. |
| 3 | Blank line for readability. |
| 4 | Creates the pool once when the module is imported. |
| 5 | Reads the configured database host and falls back to the local host. |
| 6 | Reads the database port as a number and defaults to 3306. |
| 7 | Selects the configured database account or the fallback account. |
| 8 | Passes the configured password to the database driver. |
| 9 | Selects the configured database and falls back to `nims_db`. |
| 10 | Blank line for readability. |
| 11 | Queues connection requests when every pool connection is busy. |
| 12 | Limits the pool to 10 connections. |
| 13 | Allows the pool's waiting queue to grow without a fixed cap. |
| 14 | Closes the object and its enclosing call. |
| 15 | Blank line for readability. |
| 16 | Exports the shared pool instance. |
