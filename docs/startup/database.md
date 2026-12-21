# Start MariaDB

Run these commands from the NIMS repository root if the project-local MariaDB instance has already been set up under `backend/.env.mariadb/`.

```bash
cd backend
base="$PWD/.env.mariadb/runtime/usr"

LD_LIBRARY_PATH="$base/lib/x86_64-linux-gnu" \
  "$base/sbin/mariadbd" --no-defaults \
  --basedir="$base" \
  --datadir="$PWD/.env.mariadb/data" \
  --socket="$PWD/.env.mariadb/nims.sock" \
  --pid-file="$PWD/.env.mariadb/nims.pid" \
  --bind-address=127.0.0.1 --port=3306 \
  --skip-name-resolve --innodb-use-native-aio=0
```

Leave the terminal open after MariaDB prints **ready for connections**. This starts the server with the existing data directory.

For a fresh clone without that directory, follow the database installation and schema import steps in the [first-time CLI setup guide](../local-setup-cli.md). If you already have a MariaDB server running on port 3306, use that instance with the matching credentials. Verify access using the [backend connection check](backend.md).
