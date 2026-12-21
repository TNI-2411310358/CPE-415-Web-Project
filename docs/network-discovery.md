# Network discovery implementation

## Use it locally

1. Start MariaDB, Express, and Vite using the [local CLI guide](local-setup-cli.md). If your database settings are in `database/.env`, start Express from `backend/` with `node --env-file=../database/.env --watch src/server.js`.
2. An administrator must first save an authorized private Linux /24 under **Settings → Network Monitoring**.
3. Open **Devices → Scan subnet**. The picker lists the saved interface only while its name and address still match an eligible interface on the Express host.
4. After confirming authorization, select the saved subnet and choose **Start scan**. Review shows responders in ascending address order. Adding a new device requires an explicit save.
5. The standalone command-line utilities are independent of HTTP permissions and the monitoring selection. Restrict shell access. See the [security review](SECURITY-REVIEW.md) for a simulated test.

## What changed

1. [check-devices.mjs](../backend/check-devices.mjs) exports the ping scan for Express and keeps the standalone CLI. Discovery checks host addresses 1–254 with up to 32 probes in flight. Each free slot immediately starts the next IP, while individual probes keep their two-second reply window. Checks of saved devices outside discovery use up to 16 slots.
2. A completed scan atomically replaces `backend/scan-results/latest.json`. The report stores the subnet, timestamps, and one entry per replying IP in ascending order. The API and `--scan` terminal output also list only replies. A scan with no replies saves an empty results array.
3. During discovery, outcomes for already saved IPs still update inventory health. Misses and check errors stay out of the discovery report.
4. [hostNetwork.js](../backend/src/services/hostNetwork.js) supplies interface data to both the API and [check-host-network.mjs](../backend/check-host-network.mjs). The CLI snapshot remains in `backend/host-config/latest.json`. Both output directories are Git-ignored.
5. [networkRoutes.js](../backend/src/routes/networkRoutes.js) requires an active Admin session. `GET /api/network/monitoring` lists candidates. `GET /api/network/host` lists only the current eligible selection.
6. `POST /api/network/scan` revalidates the selected address and returns 400 if absent or ineligible. Another running scan in this process returns 409.
7. [NetworkDiscovery.jsx](../frontend/src/components/NetworkDiscovery.jsx) adds the interface picker and review list to Devices. Its labels and messages follow the current English, Thai, or Japanese locale.

Full subnet discovery runs on demand. Use Network Monitoring in Settings to choose the network for automatic checks.

## Match scan replies to saved devices

1. Apply [migration 002](../database/migrations/002_add_device_last_seen.sql) after the device inventory migration.
2. A scan matches each address against the scanning administrator's own saved inventory. Saved devices appear by name and type. A reply from an address outside that inventory appears as **End device** in the results.
3. A reply from a saved address updates **Last ping reply** in the inventory. Misses and probe errors preserve the previous timestamp. A ping confirms reachability at that address at the time of the check.
4. End devices remain in the scan results and do not require approval to appear. The scan updates health for matching saved devices. A responding end device can be added through the scan results.

## Initial check after signing in

1. The first Dashboard, Topology or Devices visit after a successful login starts a background check while the saved inventory is visible.
2. The authenticated endpoint uses the current user's saved IPs. On Linux or WSL it checks eligible IPv4 hosts on directly connected private `/24` networks. It skips unsaved addresses and the subnet's network and broadcast addresses.
3. The server coalesces overlapping initial checks for the same account. Replies update the same last-reply data used by manually run discovery. Initial checks do not create or replace the manual scan report.
4. The clock format and time zone from Settings apply to both last-reply times and manual scan timestamps. The stored timestamps still represent the same instants.

## Automatic checks and device health

1. Apply [migration 003](../database/migrations/003_add_device_health_and_monitoring.sql) after migrations 001 and 002. It adds health fields to saved devices and creates the monitoring settings table.
2. Express starts a five-minute timer when it begins listening. The schedule runs without an open browser. It skips an overlapping cycle and reuses a pending login check for the same owner.
3. Automatic and login checks use saved IPv4 devices on directly connected private `/24` networks on Linux or WSL. Checks have no targets until an administrator saves a network. After selection, checks use only that interface and address. If that interface becomes unavailable, scheduled probes pause until it returns or an administrator selects another network.
4. A reply sets Online, resets consecutive misses, and updates **Last ping reply**. One or two misses set Warning; three set Unreachable. At the five-minute interval this can take up to about 15 minutes. Login checks and manual scans can also update the same counters.
5. **Last checked** updates for every completed probe. A probe error is displayed beside that timestamp. It preserves the previous status, miss count, and successful reply time. Older observations cannot overwrite newer ones.
6. Dashboard and Devices read saved health when opened or reloaded. Dashboard includes Warning and Unreachable devices under **Needs attention**.

## Enroll or remove a device

1. Use **Devices → Scan subnet** on the authorized saved interface.
2. An unsaved IP that replied is shown as **End device**. Click **Add to Devices** to open the existing Add Device dialog with the IP filled in.
3. Enter a name, choose the device type, and fill in a location if applicable. Once saved, that device belongs to your inventory and becomes eligible for automatic checks on the monitoring network.
4. Open the **⋯** menu on a saved device row and choose **Remove**. Confirm removal to delete the device from your inventory and stop future checks for that entry.
5. A removal from one user's inventory leaves another user's entry for the same IP intact.

## Configure Network Monitoring

1. Sign in as an administrator and open **Settings → Network Monitoring**.
2. Select a connected interface. The option includes its address and subnet.
3. Click **Save network**. Express revalidates the interface against the current host before saving it for the server.
4. Enter a known host IP on the monitoring network and click **Test ping**. The test displays the reply or error and any response time. It leaves inventory health intact.
5. The panel shows the check interval and when the last scheduled cycle completed. Reopen Settings or reload it to refresh that timestamp.
6. Full subnet discovery remains a manual operation from Devices.
