# NIMS security review · 21 December 2026

**NO-GO.** Do not publish this checkout. Account and session material exists in the original SQL history. Public enrollment leads to a role that can cause network checks. No approved production boundary, traffic controls or recovery exercise was supplied.

## Scope and baseline

Branch `feature/device-check-history`, HEAD `0c06af745dc4f439be5d4c618826ef35300c14f7`. All results apply to the local files including the redesign and the changes below. A build of HEAD alone would omit essential files. At entry there were 23 modified and 29 untracked files, no staged changes. Initial `git status --short -uall` follows.

```text
 M .gitignore
 M README.md
 M frontend/index.html
 M frontend/src/components/DeviceCheckHistory.jsx
 M frontend/src/components/DeviceList.jsx
 M frontend/src/components/DeviceSummary.jsx
 M frontend/src/components/LanguageSelect.jsx
 M frontend/src/components/NavBar.jsx
 M frontend/src/components/NetworkDiscovery.jsx
 M frontend/src/components/NetworkMonitoring.jsx
 M frontend/src/components/SummaryCard.jsx
 M frontend/src/locales/en.json
 M frontend/src/locales/ja.json
 M frontend/src/locales/th.json
 M frontend/src/main.js
 M frontend/src/pages/Account.jsx
 M frontend/src/pages/Dashboard.jsx
 M frontend/src/pages/Devices.jsx
 M frontend/src/pages/Login.jsx
 M frontend/src/pages/Register.jsx
 M frontend/src/pages/RegisterThanks.jsx
 M frontend/src/pages/Settings.jsx
 M frontend/src/pages/Topology.jsx
?? docs/startup/README.md
?? docs/startup/backend.md
?? docs/startup/database.md
?? docs/startup/frontend.md
?? frontend/design/NIMS-Dashboard-Patch.svg
?? frontend/design/NIMS-Devices-Scan-Action.svg
?? frontend/design/NIMS-Figma.url
?? frontend/design/NIMS-Scan-Subnet.svg
?? frontend/design/README.md
?? frontend/src/assets/AccessPointIcon.svg
?? frontend/src/assets/Inter-LICENSE.txt
?? frontend/src/assets/LinkStatus.svg
?? frontend/src/assets/Patch.svg
?? frontend/src/assets/PatchEditableNetworkRobot.svg
?? frontend/src/assets/PcIcon.svg
?? frontend/src/assets/RouterIcon.svg
?? frontend/src/assets/SignalPulse.svg
?? frontend/src/assets/SwitchIcon.svg
?? frontend/src/assets/TopologyInnerOrbit.svg
?? frontend/src/assets/TopologyOuterOrbit.svg
?? frontend/src/assets/inter-latin-wght-normal.woff2
?? frontend/src/components/AuthLayout.jsx
?? frontend/src/components/DeviceDetails.jsx
?? frontend/src/components/Loading.jsx
?? frontend/src/services/topology.js
?? frontend/src/styles/auth.css
?? frontend/src/styles/loading.css
?? frontend/src/styles/nims.css
?? frontend/src/styles/workspace.css
```

Reviewed the paths and line intervals in the [walkthrough](CODE-WALKTHROUGH.md), both package manifests and locks, schema and migrations 001–004, the root ignore rules, startup notes, and the design sources in the [checklist](RELEASE-CHECKLIST.md). No deployment manifest, CI job, TLS settings or confirmed hosting target was found. Ignored credentials, existing database files, host snapshots and scan results are outside scope. The review used the local MariaDB binaries only. No historical credentials were tested. No deployment, live host probes, external login or real data import took place.

Tools on Ubuntu 24.04.3 x86_64 included Git 2.43.0, Node 22.19.0, npm 10.9.3, MariaDB 10.11.14, Playwright 1.66.1 and @sparticuz/chromium 158.0.1. Resolved application versions include React and React DOM 19.3.1, Vite 8.3.8, Express 5.3.0, mysql2 3.26.1 and dotenv 18.0.10. The browser packages were temporary test tools outside the app locks.

## Findings and disposition

Paths under `src/` in this table are relative to `backend/`. “Original” means the pre-review working tree. All other references use post-review lines. Severity assumes an internal monitoring host and changes if exposed publicly.

| ID and severity | Evidence and behavior | Change or required action | Verification |
|---|---|---|---|
| S1 High, blocker | Original `database/nims_db.sql:42–49,68–75` included user and session inserts. Importing could recreate identities and historical authentication records. Original `src/database/testRegister.js:7–15` had a fixed credential, incorrect name field and profile output. | Removed inserts and identity offsets. Replaced the helper with a random synthetic registration restricted to a named test schema and socket. Owners must assess historical distribution and old imports, disable seeded identities, invalidate associated sessions and reset affected credentials where applicable. Review history and existing artifacts privately. Removing rows from a file cannot revoke them. | Fresh database zero-row assertions and helper passed. Prior exposure, remediation and history clearance unverified. |
| S2 High, blocker | `src/routes/authRoutes.js:6–8`, `src/routes/deviceRoutes.js:10–42,53–70`, `src/services/initialDeviceCheck.js:8–48`. Public sign-up gives Viewer. Every valid account can create, edit and delete its own inventory and request server checks. The scheduler also checks active owners. Per-owner deduplication only covers simultaneous checks. | Obtain explicit approval for owner writes and host checks. Restrict enrollment to trusted operators and separate permission to initiate or schedule checks if Viewers should only read. Enforce at the API and scheduler. Bound device and work quotas. Keep network access blocked until approved. | Viewer CRUD and synthetic initial check confirmed. Cross-owner access denied. Disabled owners now excluded by scheduler SQL at `src/repositories/deviceRepository.js:19–22`, source review only. |
| S3 High, partially fixed | Original `src/routes/networkRoutes.js:20–22,47–52` ignored the saved selection. Original `src/services/monitoringNetwork.js:16–21` treated an empty choice as permission for every eligible interface. | Now discovery, test ping and inventory checks require the selected interface name and address on a currently eligible private Linux /24. No selection means no targets. Settings still lets any Admin change the global selection. A local private network can include VPN or container interfaces. Obtain an external range policy and restrict outbound traffic at the host. No binding to a specific egress NIC is guaranteed. | No-selection, mismatched selection, valid selection and synthetic scan tested. No real NIC, packet, OS capability or firewall verification. |
| S4 High, blocker | `src/routes/authRoutes.js:6–8`, `src/services/authService.js:25–125`, `src/routes/networkRoutes.js:38–82`. No application rate limits on login, registration, initial check or ping. Distinct duplicate name/email errors disclose account existence. The scan lock covers one process. | Require request and account throttles, single scheduler, enrollment controls, quotas and monitoring. Use generic public duplicate responses if registration stays public. See [example proxy](DEPLOYMENT.md). | Code review, duplicate registration 409 confirmed. No stress or edge tests. |
| S5 High, fixed in code | Original `src/config/db.js:4–13`, `src/server.js:1–9` allowed root and blank fallback and loaded environment after imports. Original `frontend/src/pages/Register.jsx:24–34` sent credentials to browser loopback over HTTP. Original `src/app.js:1–11` enabled wildcard CORS. | Require explicit non-root production config, load development environment before pool creation, cap pending pool work. Use same-origin relative requests and remove CORS dependency. Keep `NODE_ENV=production` mandatory. Only public static assets belong in the web root. | Missing production settings refused, browser registration passed, test requests had no allow-origin header. Actual grants, TLS and proxy unverified. |
| S6 Medium, fixed in code | `src/services/authService.js:25–36,70–76`, `src/repositories/userRepository.js:6–114`, `src/app.js:9–24`. Loose types could reach query formatting or password derivation. Raw DB errors could include statement data. | Bounded scalar checks, basic email shape, prepared execution, 16 KiB JSON cap, generic error responses, no-store and reduced error logs. See controllers 36,79,122, middleware 45, network router 85 and scheduler 40,45. Add structured event IDs and redacted audit records. Duplicate races can still result in 500. | Bad registration/login, invalid device, duplicate IP, SQL round trips and cache headers tested. Oversize and concurrent failures not exercised. |
| S7 Medium, open | `src/services/authService.js:13–22,34–36,127–142`. Unique random salts, 64-byte scrypt output and timing-safe comparison are present. Work factors use Node defaults and the stored format lacks parameters. Eight characters minimum. | Benchmark a versioned password policy and rehash on successful verification of legacy records. Plan migration and reset before imposing length restrictions on existing users. Compare [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) with [Node crypto](https://nodejs.org/api/crypto.html). | Synthetic registration and login passed. No password audit, load tuning or legacy migration performed. |
| S8 Medium, open | `src/services/authService.js:95–124,145–161`, `src/repositories/userRepository.js:63–114`, `frontend/src/pages/Login.jsx:24–28`, `Account.jsx:13–36`. A 32-byte opaque token lives in sessionStorage. Database holds a SHA-256 digest. Absolute 24-hour expiry compares application DATETIME to database NOW(). No idle timeout, session purge or distributed logout. Script injection would expose the bearer. | Use UTC throughout, verify clock sync, deploy restrictive CSP, set retention, revoke on incidents and clear stale client state on all 401s. Revoke checks only non-revocation, so an expired row can return logout success without granting access. Avoid token or credential logging. | Expiry and logout rejection on protected reads passed. Same active user is re-read for each request. Inactive-user and time-zone drift cases source-only. |
| S9 Medium, open | `backend/check-devices.mjs:67–79,103–119`, `backend/check-host-network.mjs:67–97`, `src/repositories/deviceRepository.js:60–107`, `database/migrations/004_create_device_check_history.sql:3–14`. Private addresses and host metadata persist locally. History is unbounded despite a 100-row UI. A failed ping executable can yield an empty scan indistinguishable from silence. | New files use restrictive modes and ping gets a reduced environment. Check existing directories separately. Keep reports outside public roots, rotate and prune according to policy, alert on check errors and failed inventories. Never interpret last automatic completion as universal success. | Synthetic responses tested. Real execution, retention, disk-full behavior and backup controls unverified. |
| S10 Low, open | `frontend/src/services/topology.js:1–31` stores device ID relationships in localStorage shared by origin, surviving logout. Available devices are filtered by the signed-in API. | Clear browser data on shared workstations or namespace links per account and move authoritative links into owner-scoped storage. Treat the map as manual. | Browser map rendered. Shared-browser ID reuse and recovery untested. |
| S11 Medium, operational | `frontend/src/main.js:1–14`, untracked source and assets in the baseline, `database/migrations/002_add_device_last_seen.sql:1–2`, 003 lines 1–4 and 004 line 1. HEAD omits redesign files and ALTERs are not repeatable. | Require complete reviewed release input, migration ledger and restore rehearsal. Never start from HEAD assuming local files will follow. | Clean isolated install used current files. Fresh and 003 upgrade passed. No exact release artifact, CI, MySQL or restore run. |

### Route coverage

All paths below start with `/api`. Mounts are in `backend/src/app.js:14–17`. Standard Express HEAD processing inherits GET middleware. OPTIONS alone does not return protected records.

| Method and path | Server decision and evidence | Local result |
|---|---|---|
| POST auth/register, auth/login | Public. Controller 5–87 and service 25–125. The repository binds the literal Viewer in `userRepository.js:24–39`. | Supplying an Admin role still produced Viewer at registration and login. Synthetic Admin was promoted only by fixture SQL. Missing fields 400, unknown user 401, duplicate registration 409. |
| POST auth/logout | Controller 91–129 checks bearer and calls revocation directly. | Missing 401, logout 200, subsequent protected GET 401. |
| GET test/protected, test/admin, test/viewer | `testRoutes.js:15–47` uses authentication, then Admin only or Admin and Viewer for the role endpoints. Protected supplies the Account page. | Guests 401 on each, Viewer denied Admin 403, expected role successes confirmed. |
| GET devices, POST devices, POST devices/initial-check, GET devices/:id/history, PUT and DELETE devices/:id | `deviceRoutes.js:10–70` authenticates without role filtering. Owner comes from the active session. `deviceRepository.js:11–17,24–57,109–125` scopes reads and writes. | Guests 401 across all six, Viewer operations passed, different owner empty list and 404 for history, edit and delete. |
| GET network/host, GET and PUT network/monitoring, POST network/monitoring/test, POST network/scan | `networkRoutes.js:14–82` authenticates before Admin check. Monitoring GET lists private interfaces. PUT validates name, address and capability. Host exposes only the selected eligible interface. | Guests 401 and Viewer 403 on all five. Admin read host, selected a fixture, rejected an invalid selection and out-of-range test and scan. Positive discovery was simulated. Admin GET monitoring and successful single ping not individually asserted. |

**Query and browser boundaries.** Device and session inputs bind through mysql2 execute. Remaining query calls in repositories are fixed SQL. Interpolated deviceSelect and addressScope are source constants. Device validation checks strings, lengths, enum, IP syntax, ID range and zone identifiers. Saving an IP does not establish permission to check it. The CLI is an operator tool outside Express authorization. Restrict shell access separately.

Authorization uses a header set explicitly by JS. Browsers do not attach this bearer as an ambient login cookie. No cookie-authenticated write path was found. Classic cookie CSRF has lower relevance here. Public registration and login are still callable by arbitrary clients. CORS is a browser read policy and cannot enforce authentication. Reassess Origin checks, CSRF tokens and SameSite if moving to cookies. See [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) and [session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

## Verification record and replay

Run these commands in Bash from a reviewed copy of the repository root on a Linux machine with the indicated tools. They describe the final checks. The review used a private directory under /tmp, an already extracted MariaDB distribution and existing test tools in /tmp/nims-browser. Use new paths each time. No repository dotenv files should be copied. Use a clean test shell without production environment variables or npm credentials. Check the file list before copying. Never point the test runner at an existing database. The tests create two new databases and intentionally fail on repeat in the same directory.

```bash
git branch --show-current
git rev-parse HEAD
git status --short -uall
git diff --check
git check-ignore backend/.env database/.env backend/.env.nims_admin backend/.env.mariadb/data
node -v
npm -v
git --version
uname -sm
R=$(mktemp -d /tmp/nims-release.XXXXXXXX)
export R
export M="$PWD/backend/.env.mariadb/runtime/usr"
git ls-files --cached --others --exclude-standard -- frontend backend database |
  grep -v '^frontend/design/' | xargs -d '\n' cp --parents -t "$R"
cmp frontend/package-lock.json "$R/frontend/package-lock.json"
cmp backend/package-lock.json "$R/backend/package-lock.json"
cd "$R"
export HOME="$R" NPM_CONFIG_USERCONFIG=/dev/null NPM_CONFIG_CACHE="$R/cache"
unset NODE_AUTH_TOKEN NPM_TOKEN
for d in frontend backend; do
  npm --prefix "$d" run
  npm --prefix "$d" ci --no-audit --no-fund --fetch-retries=1
  npm --prefix "$d" ls --depth=0
  npm --prefix "$d" ls --all > "$d.ls"
  npm --prefix "$d" audit --json --fetch-retries=1 > "$d.audit"
done
npm --prefix frontend run build
find backend/src backend/tests frontend/src -type f \( -name '*.js' -o -name '*.mjs' \) -print0 | xargs -0 -n1 node --check
node --check backend/check-devices.mjs
node --check backend/check-host-network.mjs
node -e 'for(let d of ["frontend","backend"]){const lock=require("./"+d+"/package-lock.json"); const a=Object.values(lock.packages).slice(1); console.log(d,lock.lockfileVersion,a.length,a.filter(p=>!p.integrity?.startsWith("sha512-")||!p.resolved.startsWith("https://registry.npmjs.org/")).length)}'
if env -i PATH="$PATH" NODE_ENV=production node -e "import('./backend/src/config/db.js')" >guard.log 2>&1; then exit 1; fi
grep -q 'Production requires explicit' guard.log
```

Both lockfile v3 installs passed before and after fixes. The integrity command reported 50 frontend and 75 backend entries with zero exceptions after removal of cors and its unused transitive dependency. The Linux install materialized 20 frontend and 75 backend packages. The remaining optional platform packages were not executed. Both full dependency trees resolved. npm audit returned zero reported vulnerabilities in both trees on the review date. This does not prove absence of unknown flaws or verify upstream publisher identity. Build passed with 55 modules. Node syntax checks passed. Final `npm --prefix backend ci --offline --omit=dev --no-audit --no-fund` also passed using this cache after the browser run. No lint script, test script, CI or pre-existing tests under backend/tests were present. No lint pass is claimed.

### Disposable database and browser

If the bundled binaries are absent, use a clean MariaDB 10.11 installation and set M to its prefix, normally /usr. Use a non-root OS user with the default socket-auth account created by mariadb-install-db. In the same scratch shell run the following. The optional browser packages can be prepared separately with `npm install --prefix "$R" --no-save playwright@1.66.1 @sparticuz/chromium@158.0.1` instead of the symlink. Use only a disposable browser host. No live scanner or session is required.

```bash
export LD_LIBRARY_PATH="$M/lib/x86_64-linux-gnu"
"$M/sbin/mariadbd" --no-defaults --version
"$M/bin/mariadb-install-db" --no-defaults --basedir="$M" --datadir="$R/db" --skip-test-db >init.log 2>&1
"$M/sbin/mariadbd" --no-defaults --basedir="$M" --datadir="$R/db" --skip-networking --socket="$R/review.sock" --pid-file="$R/review.pid" --innodb-use-native-aio=0 --log-error="$R/db.log" &
dbpid=$!
for i in {1..30}; do test -S "$R/review.sock" && break; sleep 1; done
test -S "$R/review.sock" || exit 1
if [ ! -d "$R/node_modules" ]; then ln -s /tmp/nims-browser/node_modules "$R/node_modules"; fi
export NODE_ENV=test DB_SOCKET="$R/review.sock" DB_NAME=nims_review DB_USER="$(id -un)" DB_PASSWORD='' TMPDIR="$R" TZ=UTC
node backend/tests/release.mjs --browser
node backend/src/database/testConnection.js
node backend/src/database/testRegister.js
kill -TERM "$dbpid"
wait "$dbpid"
```

The first attempt to run the extracted MariaDB client exited 127. The review started the database in its own terminal and shut it down through mysql2 after checking @@datadir and @@skip_networking. It exited cleanly. Remove only the private scratch directory after evidence collection. The MariaDB CLI attempt failed before any SQL because the bundled client lacks libncurses.so.6. The replacement mysql2 tests ran the actual files, with a simple statement splitter valid for these scripts only. This does not test a production command-line client. An extra scratch-root mysql2 import did not resolve because this is a two-package checkout. Run standalone driver checks from backend. The harness resolves the backend package directly.

| Result | Evidence |
|---|---|
| PASS | `backend/tests/release.mjs:13–55` checked isolated server identity, all five empty tables, staged migrations and preservation of a synthetic device across 004. |
| PASS | Lines 57–121 substituted interface enumeration and process execution before importing Express, exercised guest paths, role requests, wrong scope and selected interface. No real ping command. |
| PASS | Lines 122–166 verified CRUD, duplicate IP, cross-owner denials, saved health/history, simulated replies, logout and expiry. Test-only static serving used ephemeral loopback. It does not test the deployment proxy or scheduler. |
| PASS | `backend/tests/screens.mjs:6–80` used built assets and the real local Express API in Chromium at 1280×800 and 375×800. Registration, confirmation link, login, Viewer scan denial, inventory create/edit/details/delete, dashboard, manual map, history dialog, clock preference, profile and logout ran without reported page errors. |
| PASS | Connection helper selected nims_review. Registration helper created a fresh random test identity. Missing production settings failed as intended. |
| UNVERIFIED | No real ICMP, production data, five-minute timer endurance, concurrent load, Admin browser scan review, cross-browser/localization visual parity, Windows, MySQL, reverse proxy, TLS, least-privilege service start, disaster recovery or live staging tests. |

Credential-pattern searches reported file names only. The review checked ignored paths and tracked text for key markers and long hexadecimal strings. This is not an exhaustive history or secret scan. Never paste dumps, environment files, raw errors, or bearer values into evidence.
