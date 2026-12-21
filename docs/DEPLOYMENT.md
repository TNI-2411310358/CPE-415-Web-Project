# NIMS deployment runbook

**Status on 21 December 2026 — NO-GO.** These are future operator instructions. No production steps were executed. Resolve the [release gates](RELEASE-CHECKLIST.md) first. The [security review](SECURITY-REVIEW.md) has disposable verification commands, including a synthetic discovery test that sends no packets.

## Example target and prerequisites

There is no hosting target configured in this checkout. Example only — one dedicated Ubuntu 24.04 x86_64 host, one Express process, a local MariaDB 10.11 instance, systemd, nginx and a trusted internal TLS certificate. Use the site root. Do not publish an Internet endpoint. Users reach only HTTPS from an approved VPN or management LAN. Database socket, application listener and files remain private. A container platform, a second scheduler, separate database hosts and Windows require different deployment and tests.

Before installing packages, isolate the machine. Have the network owner enforce default-deny ingress, administrator-only SSH, restricted outbound ICMP to the one approved lab range, restricted package sources, DNS and time sync. Deny inbound 80, 3000, 3306, 4173 and 5173. Keep ingress 443 blocked until verification. Package installers can start daemons. Arrange internal DNS, renewal, certificate chain, key, protected backups and an audited secret delivery channel. Examples use reserved documentation addresses and names. Replace them throughout.

Use Bash on the target as a non-root deployment operator with sudo. Install a supported, patched Node build compatible with the tested Node 22.19.0/npm 10.9.3 from your organization's verified distribution. This example assumes a signed and checksum-verified tarball already staged by the administrator at `/var/tmp/node-linux-x64.tar.xz` and a reviewed source snapshot at `/srv/build/nims`. Include new source, local artwork and both lockfiles. Exclude .git, local environments, dumps with data, database runtimes, captures and node_modules. HEAD alone is incomplete at this review.

```bash
set -euo pipefail
sudo apt-get update
sudo apt-get install -y ca-certificates xz-utils mariadb-server mariadb-client nginx iputils-ping curl
sudo systemctl stop nginx
sudo install -d -m 0755 /opt/nims-node
sudo tar -xJf /var/tmp/node-linux-x64.tar.xz -C /opt/nims-node --strip-components=1
export PATH=/opt/nims-node/bin:$PATH
node --version
npm --version
mariadb --version
sudo timedatectl set-timezone UTC
timedatectl status
sudo systemctl enable --now mariadb
sudo mariadb -N -e "SELECT VERSION(), NOW()=UTC_TIMESTAMP(), @@socket"
sudo ss -ltnp
```

Expect the approved Node/npm versions, MariaDB 10.11, synchronized clocks, 1 and `/run/mysqld/mysqld.sock`. Stop if the host is shared or the database is externally bound. Configure MariaDB for socket-only service on this dedicated host. On an existing server, coordinate this change separately with its owner.

```bash
printf '[mysqld]\nskip-networking\ndefault-time-zone=+00:00\n' |
  sudo tee /etc/mysql/mariadb.conf.d/90-nims.cnf >/dev/null
sudo systemctl restart mariadb
sudo mariadb -N -e 'SELECT @@skip_networking, @@time_zone'
```

Expected 1 and +00:00. The example below uses socket transport, unlike the local demo.

## Build and stage without starting

From the reviewed source root in the same shell, use the pinned trees. If npm reports lock drift, install failure or advisories, stop and triage before proceeding. Never install as root or run an automatic audit fix on the target.

```bash
cd /srv/build/nims
export SRC="$PWD"
export RELEASE="$(date -u +%Y%m%dT%H%M%SZ)"
export DEST="/srv/nims/releases/$RELEASE"
npm --prefix frontend ci
npm --prefix frontend run build
npm --prefix frontend audit
npm --prefix backend ci --omit=dev
npm --prefix backend audit --omit=dev
test -s frontend/dist/index.html
test -s backend/src/server.js
node --check backend/src/server.js
id nims >/dev/null 2>&1 || sudo useradd --system --home-dir /var/lib/nims --shell /usr/sbin/nologin nims
sudo install -d -m 0755 /srv/nims /srv/nims/releases "$DEST" "$DEST/web"
sudo install -d -m 0750 -o root -g nims "$DEST/backend"
sudo cp -R frontend/dist/. "$DEST/web/"
sudo install -m 0644 frontend/src/assets/Inter-LICENSE.txt "$DEST/web/Inter-LICENSE.txt"
sudo cp -R backend/src backend/node_modules backend/check-devices.mjs backend/package.json backend/package-lock.json "$DEST/backend/"
sudo chown -R root:nims "$DEST/backend"
sudo chmod -R g+rX,o-rwx "$DEST/backend"
sudo chmod -R a+rX "$DEST/web"
sudo install -d -o nims -g nims -m 0700 /var/lib/nims /var/lib/nims/scan-results
sudo ln -s /var/lib/nims/scan-results "$DEST/backend/scan-results"
sudo install -d -m 0700 /etc/nims /var/backups/nims
```

Expect Vite to produce index.html and hashed assets. Only web is served. The scan writer resolves a directory beside check-devices.mjs. The private symlink lets it replace latest.json without write access to code. Do not publish that JSON. Save the release ID, reviewed source identifier, artifact hashes and migration record outside this checkout.

## Database — choose one path

### Fresh empty database

From `$SRC`, use the local privileged DBA socket for provisioning only. Confirm this is a new dedicated host. CREATE DATABASE deliberately fails on a name collision. Each client invocation must succeed. Never import a historical demo dump.

```bash
cd "$SRC"
sudo mariadb -e 'CREATE DATABASE nims_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
sudo mariadb nims_db < database/nims_db.sql
for f in database/migrations/00{1,2,3,4}_*.sql; do
  sudo mariadb nims_db < "$f"
  sha256sum "$f" | sudo tee -a /etc/nims/applied-migrations.sha256 >/dev/null
done
sudo mariadb nims_db -e 'SHOW TABLES; SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM user_sessions; SHOW COLUMNS FROM devices'
```

Expect users, user_sessions, devices, network_monitoring and device_check_history. Both counts must be zero. Confirm devices.address_since_at and health fields. No Admin is created.

### Existing installation or upgrade

Disable ingress and stop NIMS during backup and DDL. Record the previous release path. Check the external ledger and actual schema. Older installations may have no ledger. Do not infer successful migrations from file names.

```bash
cd "$SRC"
readlink -f /srv/nims/current
sudo systemctl stop nims
sudo mariadb nims_db -e 'SHOW TABLES; SHOW CREATE TABLE devices; SHOW COLUMNS FROM users; SHOW COLUMNS FROM user_sessions'
sudo sha256sum -c /etc/nims/applied-migrations.sha256
```

If no ledger exists, stop and reconcile with a DBA. Base contains users and sessions only. 001 adds devices, 002 last_seen_at, 003 latest check fields, misses and network_monitoring, 004 address_since_at and device_check_history. Apply only missing scripts in numerical order after the backup and restore exercise below. If only part of a migration exists, have the DBA repair or restore before continuing. SQL DDL may commit independently. Do not rerun the base or the ALTERs.

For a verified 003 installation only, after backup, use the following from `$SRC`. Existing rows should remain, with history beginning on future checks.

```bash
f=database/migrations/004_create_device_check_history.sql
sudo mariadb nims_db < "$f"
sudo mariadb nims_db -e 'SHOW COLUMNS FROM devices LIKE "address_since_at"; SHOW CREATE TABLE device_check_history'
sha256sum "$f" | sudo tee -a /etc/nims/applied-migrations.sha256 >/dev/null
```

Reconcile pre-existing seeded identities and revoke affected sessions before allowing any traffic. A new schema file cannot clean an existing installation.

## Runtime identity and environment

Have the DBA provision a new local password-authenticated account and use the same generated password in the service secret. Use the organization's secret manager to place the SQL below into a root-only temporary file on tmpfs at `/run/nims-provision.sql`. Substitute a unique high-entropy, SQL-safe value through the manager. Do not type secrets into shell history, commit them or log SQL. For upgrades review existing grants instead of recreating the account.

```sql
CREATE USER 'nims_app'@'localhost' IDENTIFIED BY '<GENERATED_DATABASE_PASSWORD>';
GRANT SELECT ON nims_db.users TO 'nims_app'@'localhost';
GRANT INSERT (username,email,full_name,password_hash,role) ON nims_db.users TO 'nims_app'@'localhost';
GRANT SELECT, INSERT, UPDATE ON nims_db.user_sessions TO 'nims_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON nims_db.devices TO 'nims_app'@'localhost';
GRANT SELECT, INSERT, UPDATE ON nims_db.network_monitoring TO 'nims_app'@'localhost';
GRANT SELECT, INSERT ON nims_db.device_check_history TO 'nims_app'@'localhost';
```

```bash
sudo sh -c 'mariadb < /run/nims-provision.sql'
sudo unlink /run/nims-provision.sql
sudo test ! -e /etc/nims/runtime.env && sudo install -m 0600 -o root -g root /dev/null /etc/nims/runtime.env
sudoedit /etc/nims/runtime.env
```

Create the empty environment file only on first install. Prefer manager delivery over interactive editing. Example template follows. Systemd reads it before dropping privileges. Use an unambiguous alphanumeric secret, no export syntax. No VITE secrets, JWT key or frontend environment is required.

```dotenv
NODE_ENV=production
TZ=UTC
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_SOCKET=/run/mysqld/mysqld.sock
DB_NAME=nims_db
DB_USER=nims_app
DB_PASSWORD=<GENERATED_DATABASE_PASSWORD>
```

PORT is loopback Express. DB_HOST is required even with DB_SOCKET. When supplied, the socket takes precedence over host and port. DB_PORT is the TCP fallback for a separately reviewed configuration. Production refuses missing credentials and root. Default local credentials must never serve production. Use an isolated working directory without a local .env. Verify placeholders were replaced without printing values.

```bash
sudo grep -q '<' /etc/nims/runtime.env && exit 1
sudo systemd-run --wait --pipe --collect --property=User=nims \
  --property=WorkingDirectory="$DEST/backend" --property=EnvironmentFile=/etc/nims/runtime.env \
  /opt/nims-node/bin/node src/database/testConnection.js
```

Expect “MySQL Connected Successfully” and the selected schema. Verify actual table grants with the full staging workflow. The helper tests only the selected database.

## Process supervision

Create `/etc/systemd/system/nims.service` with sudoedit. Keep one instance because each schedules its own five-minute checks and has its own scan mutex.

```ini
[Unit]
Description=NIMS private Express service
After=network-online.target mariadb.service
Requires=mariadb.service

[Service]
User=nims
Group=nims
WorkingDirectory=/srv/nims/current/backend
EnvironmentFile=/etc/nims/runtime.env
Environment=PATH=/usr/bin:/bin
ExecStart=/opt/nims-node/bin/node src/server.js
Restart=on-failure
RestartSec=5
UMask=0077
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadWritePaths=/var/lib/nims/scan-results

[Install]
WantedBy=multi-user.target
```

From the same deployment shell, switch the versioned link and start only after schema and configuration checks. Keep the previous target recorded separately. These commands assume there is no existing current.next.

```bash
sudo ln -s "$DEST" /srv/nims/current.next
sudo mv -Tf /srv/nims/current.next /srv/nims/current
sudo systemctl daemon-reload
sudo systemctl enable nims
sudo systemctl restart nims
sudo systemctl is-active nims
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/api/test/protected
```

Expect active and 401. That proves middleware is listening, not database readiness. Login, account retrieval and a DB check are required. Run the process as the service identity. If OS ICMP permissions fail, keep monitoring disabled pending least-privilege review. Do not grant root to Node.

## HTTPS and routing

Example dedicated nginx host. Provision the full certificate chain and private key at the indicated paths before testing. Use a trusted internal CA, controlled renewal, restricted key permissions and a private DNS record. Replace `192.0.2.10`, `192.0.2.0/24` and `nims.example.internal`. The allowed management client network is independent of the authorized monitored subnet. Keep all other virtual hosts and the default HTTP site disabled on this dedicated machine.

Place this file in `/etc/nginx/conf.d/nims.conf`, included under http. Example limits require tuning. The API uses a single origin, retains the /api prefix and must never fall back to index.html. The inline boot stylesheet needs a style allowance. Scripts are same origin only.

```nginx
limit_req_zone $binary_remote_addr zone=nims_api:10m rate=5r/s;
limit_req_zone $binary_remote_addr zone=nims_auth:10m rate=10r/m;
server {
    listen 192.0.2.10:443 ssl;
    server_name nims.example.internal;
    ssl_certificate /etc/nims/fullchain.pem;
    ssl_certificate_key /etc/nims/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    allow 192.0.2.0/24;
    deny all;
    root /srv/nims/current/web;
    client_max_body_size 16k;
    limit_req_status 429;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" always;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto https;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header Authorization $http_authorization;
    proxy_read_timeout 90s;
    location ~* ^/api/auth/(login|register)/?$ {
        limit_req zone=nims_auth burst=5 nodelay;
        proxy_pass http://127.0.0.1:3000;
    }
    location /api/ {
        limit_req zone=nims_api burst=15 nodelay;
        proxy_pass http://127.0.0.1:3000;
    }
    location /assets/ { try_files $uri =404; }
    location / { try_files $uri $uri/ /index.html; }
}
```

This example assumes direct clients from a strictly trusted operator network. The auth limit is per source address. It cannot authorize enrollment or replace per-account controls. Express does not enable trust proxy and ordinarily records loopback as the peer. Log the true client at the edge without bodies, query secrets or Authorization. See [nginx proxy behavior](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) and [request limiting](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html).

```bash
if test -L /etc/nginx/sites-enabled/default; then sudo unlink /etc/nginx/sites-enabled/default; fi
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx
sudo ss -ltnp
```

Expect syntax OK, only private HTTPS and loopback Express for NIMS, plus separately managed administration services. No DB TCP listener, Vite or public HTTP. Verify the proxy with a restricted staging client and trusted CA before opening the intended operator path.

## Provisioning and acceptance

1. In isolated staging have the designated operator create a Viewer via /register. Confirm identity and immutable ID with a DBA via the approved process. No built-in Admin exists. Disable open enrollment at the edge after controlled provisioning if required by policy. Public enrollment is a release gate.
2. In an authorized DBA session run the following only after substituting the verified ID and username, under change control. Expect one affected user. If different, roll back. Revoke existing sessions so the role change requires fresh credentials.

```sql
START TRANSACTION;
UPDATE users SET role='admin'
 WHERE id=<VERIFIED_ID> AND username='<VERIFIED_USERNAME>' AND role='viewer' AND is_active=1;
SELECT ROW_COUNT();
```

Pause here. If the result is anything other than one, run `ROLLBACK;` and stop. Otherwise finish in the same DBA session.

```sql
UPDATE user_sessions SET revoked_at=NOW() WHERE user_id=<VERIFIED_ID> AND revoked_at IS NULL;
COMMIT;
```

3. From a permitted client with the CA installed, run the following. Expect 200 for each document, 401 JSON for the API, no wildcard CORS and no-store on the API. Confirm certificate hostname and expiry. Never disable certificate verification.

```bash
base=https://nims.example.internal
for page in / /register /register/thanks /dashboard /devices /topology /settings /account; do
  curl -fsS -o /dev/null -w '%{http_code}\n' "$base$page"
done
curl -sS -D - -o /dev/null "$base/api/test/protected"
```

4. Use approved staging fixtures to verify account retrieval, logout, expired session rejection, owner isolation, duplicate IP rejection, CRUD, language/time preferences, responsive screens and Viewer denial. A successful HTML response alone proves no authentication. Confirm TLS, negative network access tests, rate controls and redacted logs under operations supervision.
5. Keep discovery disabled until independently approved. Admin must choose and save a connected private Linux /24 in Settings. The selection is global. Verify only against an isolated authorized lab using the documented test harness first. Confirm device history, error visibility, the single scheduler and a five-minute update. Do not test discovery against production, the Internet or unapproved interfaces. Require sign-off before enabling the egress rule.

## Logs, backups and recovery

From the host, review logs privately. Never transmit raw logs containing personal data. Configure journal and nginx rotation, disk and certificate alerts, backup freshness, 5xx and 429 alarms and a check for stale monitoring. Track history and expired-session growth. Set and test retention with the data owner. A completion timestamp can advance despite an individual failure.

```bash
sudo journalctl -u nims -u mariadb -u nginx --since '15 minutes ago' --no-pager
sudo systemctl status nims --no-pager
sudo du -sh /var/lib/nims/scan-results /var/backups/nims
```

Use a protected encrypted volume. Before changes and on a scheduled cadence, capture a consistent InnoDB backup with no concurrent DDL. Route it to encrypted off-host storage with a tested retention schedule. Record release ID, matching migration ledger and protected configuration reference separately. Treat dumps as sensitive. Browser topology links are outside backups.

```bash
backup="/var/backups/nims/$(date -u +%Y%m%dT%H%M%SZ).sql"
sudo sh -c 'umask 077; mariadb-dump --single-transaction --quick --skip-lock-tables nims_db > "$1"' sh "$backup"
sudo test -s "$backup"
sudo sha256sum "$backup" | sudo tee "$backup.sha256" >/dev/null
sudo sha256sum -c "$backup.sha256"
```

Expect OK. A matching digest alone cannot verify recoverability. On an isolated restore host with no external access use an authorized synthetic backup for practice. Record elapsed time and compare counts and constraints with the backup record. See [MariaDB dump options](https://mariadb.com/docs/server/clients-and-utilities/backup-restore-and-import-clients/mariadb-dump).

```bash
sudo mariadb -e 'CREATE DATABASE nims_restore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
sudo sh -c 'mariadb nims_restore < "$1"' sh "$backup"
sudo mariadb nims_restore -e 'SHOW TABLES; SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM devices; SHOW CREATE TABLE device_check_history'
```

For rollback, close ingress, stop writes and retain a failed-state backup. If the previous app is schema-compatible use the verified previous release path. For incompatible DDL, restore the pre-change backup to a new private database first. Have a DBA reconcile writes since backup, review loss tolerance, revoke restored sessions, provision grants and update DB_NAME. Never blindly reverse ALTERs or overwrite the only copy. Recheck any older release for unsafe configuration and stop if rollback would reintroduce a blocker.

```bash
sudo systemctl stop nims
prev=/srv/nims/releases/REPLACE_WITH_VERIFIED_PREVIOUS_ID
test -f "$prev/backend/src/server.js"
sudo ln -s "$prev" /srv/nims/current.next
sudo mv -Tf /srv/nims/current.next /srv/nims/current
sudo systemctl start nims
sudo nginx -t
sudo systemctl reload nginx
```

Repeat acceptance before restoring access. For a first deployment with no safe previous version keep the service offline and investigate.

## Troubleshooting

| Symptom | Check |
|---|---|
| Startup fails or 502 | Confirm the service environment, non-root DB identity, Node path, working directory and port. Check journal without printing environment. |
| HTML instead of API JSON | Verify proxy locations and preserved prefix. Test auth guard response and production build. |
| Register or login 500 | Check DB connectivity, schema, grants, free connections, UTC and migrations. Ensure the updated frontend uses the same origin. |
| 401 or 403 | Check session expiry, account activation and assigned role. Reauthenticate after role changes. |
| Unknown device or no selectable subnet | Check saved selection, server OS and prefix, approved route, ping permission and scan storage rights. Check errors separately from misses. |
| Missing table or duplicate column | Stop. Compare ledger and actual columns. Reconcile partial DDL before resuming. |
| DB client missing libncurses.so.6 | Install the distribution's matching MariaDB client and libraries. Avoid mixing extracted binaries with a server install. |

## Local demo only

Use the [local startup guide](startup/README.md) on a development machine with an isolated demo DB, no production credentials, and the current data-free schema plus all four migrations. From the root run `npm --prefix frontend ci` and `npm --prefix backend ci`. With an existing demo database and dev-only database/.env, run `cd backend && node --env-file=../database/.env --watch src/server.js` and in another terminal `npm --prefix frontend run dev -- --host 127.0.0.1`. Open only the local URL Vite prints. For a demo without a configured network, use the isolated tests in the security review. Do not serve Vite through the production proxy.
