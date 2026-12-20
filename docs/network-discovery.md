# Network discovery implementation

## Use it locally

1. Start MariaDB, Express, and Vite using the [local CLI guide](local-setup-cli.md). If your database settings are in `database/.env`, start Express from `backend/` with `node --env-file=../database/.env --watch src/server.js`.
2. Sign in with an existing administrator account and open **Devices → Network discovery**.
3. Click **Load server interfaces**, then select a private IPv4 interface with a directly connected `/24`. The interface belongs to the Express host. Under WSL, that means the WSL network interface.
4. Click **Scan subnet**. The result table shows IP, ping result, response time, and check time. A missing reply means the Express host received no ICMP response.
5. Run `node check-host-network.mjs` from `backend/` for a local adapter and route snapshot. Run `node check-devices.mjs --scan 192.168.1.1` for a standalone scan of a subnet you manage.

## What changed

1. [check-devices.mjs](../backend/check-devices.mjs) exports the existing ping scan for Express and keeps the standalone CLI. It checks host addresses 1–254, runs at most 16 checks in parallel, and records `reply`, `no_reply`, or `check_error`.
2. A completed scan atomically replaces `backend/scan-results/latest.json`. It stores scan timestamps, the subnet, and a result for each host. The API returns that same result in the scan response.
3. [hostNetwork.js](../backend/src/services/hostNetwork.js) supplies interface data to both the API and [check-host-network.mjs](../backend/check-host-network.mjs). The CLI snapshot remains in `backend/host-config/latest.json`. Both output directories are Git-ignored.
4. [networkRoutes.js](../backend/src/routes/networkRoutes.js) uses the existing bearer-session and admin middleware. `GET /api/network/host` lists private interface names, IP addresses, CIDRs, and scan eligibility. MAC addresses and raw Windows configuration stay in the local snapshot.
5. `POST /api/network/scan` accepts the server interface's IPv4 `address`. Express validates it against live interface data and accepts directly connected private `/24` networks on Linux and WSL. An in-progress scan returns HTTP 409 for another valid scan request.
6. [NetworkDiscovery.jsx](../frontend/src/components/NetworkDiscovery.jsx) adds the interface picker and result table to Devices. Its labels and messages follow the current English, Thai, or Japanese locale.

This first step runs discovery on demand. Saved device enrollment, scheduled heartbeats, and the Network Monitoring section in Settings are future steps.

## Match scan replies to saved devices

1. Apply [migration 002](../database/migrations/002_add_device_last_seen.sql) after the device inventory migration.
2. A scan matches each address against the scanning administrator's own saved inventory. Saved devices appear by name and type. A reply from an address outside that inventory appears as **End device** in the results.
3. A reply from a saved address updates **Last ping reply** in the inventory. Misses and probe errors preserve the previous timestamp. A ping confirms reachability at that address at the time of the check.
4. End devices remain in the scan results and do not require approval to appear. The scan leaves saved inventory and device status intact, apart from the last-reply timestamp.

## Initial check after signing in

1. The first Dashboard or Devices visit after a successful login starts a background check while the saved inventory is visible.
2. The authenticated endpoint uses the current user's saved IPs. On Linux or WSL it checks eligible IPv4 hosts on directly connected private `/24` networks. It skips unsaved addresses and the subnet's network and broadcast addresses.
3. The server coalesces overlapping initial checks for the same account. Replies update the same last-reply data used by manually run discovery. Initial checks do not create or replace the manual scan report.
4. The clock format and time zone from Settings apply to both last-reply times and manual scan timestamps. The stored timestamps still represent the same instants.
