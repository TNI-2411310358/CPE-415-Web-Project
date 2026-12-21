# NIMS code walkthrough

Line numbers are one-based, inclusive and refer to the reviewed working copy after fixes. Paths start at the repository root. Read a section alongside `nl -ba path/to/file`. Adjacent imports, callbacks, closing braces and declarative markup are grouped with their owner. The [security review](SECURITY-REVIEW.md) records the baseline and lockfile checks. Dependency code, lockfiles, generated output, binary font data, blank placeholders and visual mockups are excluded.

## Trace a request

1. **Login.** `frontend/src/pages/Login.jsx` 9–35 reads the form and posts JSON through the same origin. Development uses `frontend/vite.config.js` 3–9. Production needs the [proxy](DEPLOYMENT.md). `backend/src/app.js` 9–17 parses and dispatches to `backend/src/routes/authRoutes.js` 7, then `backend/src/controllers/authController.js` 47–87. `backend/src/services/authService.js` 70–142 reads an active user through `backend/src/repositories/userRepository.js` 6–13, verifies the supplied password and writes a session via 63–79. Only the digest goes to SQL. The response brings the raw session token and safe profile to the browser, which saves the token and a pending flag in sessionStorage and replaces the page with /devices. Failures leave the user on Login with localized feedback.
2. **Inventory.** `frontend/src/pages/Devices.jsx` 9–89 calls `frontend/src/services/deviceInventory.js` 3–64 for list, initial check, create, update and delete. Express dispatches through `backend/src/middleware/authMiddleware.js` 7–52 to `backend/src/routes/deviceRoutes.js` 10–76. `backend/src/repositories/deviceRepository.js` 11–57 binds the authenticated owner, normalizes addresses in SQL and returns rows, a single device or a deletion result. The page updates state only on success. Parent links stay in browser storage. History uses the same guard and repository lines 109–157. Duplicate address, invalid fields and missing records become distinct UI messages.
3. **Discovery.** `frontend/src/components/NetworkMonitoring.jsx` 20–98 saves an Admin-selected interface. `frontend/src/components/NetworkDiscovery.jsx` 51–134 gets the eligible selection, then posts only its address via `frontend/src/services/network.js`. `backend/src/routes/networkRoutes.js` 14–82 rechecks identity, role, current host and saved selection. `backend/check-devices.mjs` 103–120 calls the bounded worker pool. Every matching saved check goes to the transactional repository, including misses. Only responders enter the scan file and review list. The UI merges returned health by ID and address. A new responder opens the regular device form. No automatic import takes place. A saved device that missed can retain a stale on-screen status until inventory reloads.
4. **Logout.** Account 13–36 sends the same bearer to the logout controller. The service hashes it and the user repository stamps revoked_at. The page clears the token and returns to Login on success or 401. Other errors leave a retry path.

## Configuration and entry points

### `.gitignore`
- 1–3 omit installed packages, build output and coverage. 4–6 exclude environment files with an example exception. 7–9 exclude server snapshots and local design captures. Ignore rules do not remove tracked history.

### `backend/package.json`
- 1–5 declare a private ESM package. 6–9 define watch and direct startup. 10–15 provide dotenv for the connection helper, Express for HTTP and mysql2 for SQL. No build or test script.

### `backend/src/server.js`
- 1–4 import the already configured app and scheduler. Convert PORT to a number with default 3000. Import errors prevent listening.
- 5–10 bind loopback. The successful listen callback logs the local endpoint, starts the timer and registers a close callback to clear it. No DB readiness probe or explicit signal shutdown handler. A bind error reaches Node.

### `backend/src/config/db.js`
- 1–8 import the promise driver, reject missing production fields or root at module load. 9–16 load optional local .env before constructing the pool outside production and tests. Only missing-file errors are ignored.
- 17–24 take DB_SOCKET or host and port and choose credentials/schema. Local defaults are unsafe for production. 25–30 wait for up to ten connections with a bounded queue and export the lazy pool. Connection failures reject the first operation.

### `backend/src/app.js`
- 1–8 import all routers and construct Express without its identifying header. 9–13 mark responses no-store, continue middleware and parse JSON up to 16 KiB.
- 14–18 mount auth, profile/role checks, network and inventory. 19–26 forward already-started responses to Express, preserve selected parser error statuses, log a generic unexpected failure and return JSON. Export the app without binding a port.

## Authentication and authorization

Request handlers take req and res. Middleware also takes next. A successful guard calls next exactly once. Rejected guards terminate the request. Service and repository promises propagate errors to the caller unless a handler is described below.

### `backend/src/routes/authRoutes.js`
- 1–5 construct a router with the three controllers. 6–10 dispatch POST register, login and logout and export it. Logout validates its own bearer.

### `backend/src/controllers/authController.js`
- 1–14 register passes body to registerUser and wraps the safe result in 201 JSON. 15–25 map username and email conflicts to 409. 26–44 map required fields and short passwords to 400. Unexpected failures log a fixed label and return generic 500.
- 45–59 login passes body, peer address and user agent to loginUser and returns 200 with session data. 60–69 missing fields give 400. 70–87 bad credentials give 401. Other failures use a generic 500.
- 88–104 logout requires the Bearer prefix, rejects missing headers with 401 and passes the sliced token to logoutUser. 105–121 send success or a 401 for missing and unmatched tokens. 122–129 hide unexpected errors behind 500. These controller mappings depend on exact service message text.

### `backend/src/services/authService.js`
- 1–15 import crypto, promisify and repository calls. Wrap callback scrypt in a promise. 16–23 hashPassword takes a password, creates a unique 16-byte salt encoded as hex, derives 64 bytes and returns a tagged string. Crypto errors reject.
- 24–37 registerUser accepts a possibly absent body. Extract four fields, check nonblank strings, lengths, basic email shape and minimum password length. Invalid inputs throw domain errors. 38–49 look up username then email and throw on duplicates. 50–68 hash and insert the user, return ID and profile with Viewer role. Input role is never passed to SQL.
- 69–84 loginUser takes credentials and optional request metadata. Reject invalid types and lengths, missing or inactive users. 85–94 call verifyPassword and use the same credential rejection on mismatch. 95–105 make a random token, digest and 24-hour deadline. 106–125 persist digest, metadata and expiry. Return token, deadline and profile after insertion.
- 126–143 verifyPassword takes plaintext and a stored string. Split its tag, salt and key. Reject malformed components and length mismatch before timing-safe comparison. Return boolean. Unexpected storage/crypto errors propagate.
- 144–161 logoutUser rejects empty input, hashes the token, asks revokeUserSession to update and throws if no row changed. Returns true on success.

### `backend/src/repositories/userRepository.js`
- 1–14 findUserByUsername binds a username, selects one full row including the verification hash and returns row or null. 15–23 findUserByEmail binds email, returns one ID row or null.
- 24–42 createUser takes the four validated fields including passwordHash and inserts a literal Viewer role. Returns insertId. Unique constraints can still reject races.
- 43–62 findUserById takes a numeric ID and returns authentication fields or null. Unused by current routes.
- 63–81 createUserSession takes user ID, digest, peer metadata and expiry. Insert sets initial activity to DB time. Return insertId.
- 82–94 revokeUserSession binds digest and stamps unrevoked rows. Returns whether any row changed. 95–114 findActiveUserSession binds digest and joins an active user to an unrevoked, unexpired row. Returns a limited profile or null. All operations use execute and let driver failures reject.

### `backend/src/middleware/authMiddleware.js`
- 1–21 read authorization and reject missing prefix or empty token. 22–34 compute a digest and call findActiveUserSession. 35–44 return 401 on failure or set req.user before next. 45–52 log a fixed category and return 500 on internal error.

### `backend/src/middleware/roleMiddleware.js`
- 1–9 allowRoles captures allowed names and returns middleware. It requires req.user or returns 401. 10–19 deny unlisted roles with 403 or continue. No caller-supplied role is trusted.

### `backend/src/routes/testRoutes.js`
- 1–13 import guards and create router. 14–22 GET protected returns req.user for Account. 23–35 GET admin requires Admin. 36–49 GET viewer admits Admin or Viewer. Each success is 200 JSON. Authentication and authorization failures end inside the guards.

## Inventory and health

### `backend/src/routes/deviceRoutes.js`
- 1–15 import dependencies, define five allowed types, require a session and prevent caching. 16–19 GET root returns listDevices for the owner. 20–23 POST initial-check awaits the shared check and returns inventory.
- 24–38 validateDevice takes body fields, defaults location, checks Unicode lengths, type, IP syntax and absence of a zone suffix. Send 400 or place trimmed values in res.locals.device and call next.
- 39–43 POST root creates for req.user.id and returns 201. 44–52 param callback checks decimal syntax and unsigned ID range. Send 404 or store numeric ID and continue.
- 53–58 GET history returns the repository object or 404. 59–64 PUT calls updateDevice with validated fields and returns the row or 404. 65–71 DELETE calls removeDevice and returns success or 404. 72–78 map duplicate keys to 409 and other rejected route promises to generic 500 with an error identifier.

### `backend/src/repositories/deviceRepository.js`
- 1–10 define a reusable projection with printable IP, client aliases and legacy Unknown with a last reply shown as Online. 11–18 listDevices binds owner and returns ordered rows. 19–23 listDeviceOwners returns distinct IDs joined to active users for scheduling.
- 24–32 createDevice takes owner and fields, inserts a packed address and returns the ID plus initial Unknown state. 33–43 updateDevice takes owner, ID and fields. Compare old packed IP before assignment. Keep health for the same address or clear it and stamp address_since_at on change. 44–54 bind values and scope, return null on no affected row, otherwise reread the projection. 55–59 removeDevice deletes by owner and ID and returns a boolean.
- 60–67 recordDeviceChecks accepts owner and checks. Skip empty batches. Acquire a dedicated connection, start a transaction, sort a copy by IP for consistent lock ordering and convert timestamps. 68–78 reply sets Online and clears misses. Miss increments up to three, with the third yielding Unreachable. Other outcomes preserve status and count.
- 79–86 update last reply only on reply, stamp latest check and result, match owner/address and reject stale or pre-address-change checks. 87–99 insert a history snapshot from the updated row only when changed. 100–108 commit on success, roll back and rethrow on error and always release. No rows are returned.
- 109–119 readDeviceCheckHistory takes owner and ID, returns null for absent ownership and builds a current address/time scope. 120–127 select the latest 100 checks. 128–136 find the latest unreachable miss across the scope. 137–145 locate the preceding and following replies. 146–157 locate first missed and unreachable times within those boundaries, then return checks and optional outage. No following reply means ongoing.

### `backend/src/services/initialDeviceCheck.js`
- 1–7 import check, persistence and scope functions and create a process-local pending map. 8–18 checkInventory loads approved interfaces and owner inventory. Filter addresses through canCheckAddress. Return unchanged rows if none qualify, otherwise collect, record and reread.
- 19–25 runInitialDeviceCheck takes owner ID and returns an existing or new promise. Its finally callback removes the map entry on either outcome. Request errors reach the route.
- 26–34 scheduleDeviceChecks computes milliseconds and starts a guarded interval. 35–43 fetch owners, check sequentially, isolate per-owner failures and stamp completion even if an owner failed. 44–52 log outer failure, reset guard in finally and return an unreferenced timer. First tick occurs after five minutes.

## Monitoring and host utilities

### `backend/src/services/hostNetwork.js`
- 1–12 readHostInterfaces maps OS interface entries into arrays of name and address metadata including CIDR, MAC and internal flag. 13–21 privateInterfaces filters out internal and non-private addresses, exposes only name, address, CIDR and a Linux /24 capability flag. OS failures propagate.

### `backend/src/services/monitoringNetwork.js`
- 1–6 import storage, private-IP and interface helpers. Export five-minute interval. 7–10 prefixOf takes an IPv4 string and returns the portion before its last dot. 11–15 canCheckAddress returns true only for private, non-boundary hosts sharing a listed prefix. 16–21 monitoringNetworks reads the singleton selection and filters eligible interfaces by both name and address. Missing or changed configuration gives an empty array. Query failures reject.

### `backend/src/repositories/monitoringRepository.js`
- 1–11 readMonitoring reads global row 1 and aliases its fields or returns null-valued defaults. 12–20 saveMonitoring accepts interface name and address and upserts them without touching completion time. 21–27 recordAutomaticCheck upserts only the timestamp using database time. Both writes resolve without a value and propagate SQL errors.

### `backend/src/routes/networkRoutes.js`
- 1–19 create router and local scan guard, require authentication followed by Admin and no-store. 20–23 GET host returns only the saved eligible list. 24–28 GET monitoring combines stored settings, candidate interfaces and interval.
- 29–37 PUT monitoring matches submitted name and address to a current scannable interface or sends 400. Save and reread global configuration. 38–46 POST monitoring/test validates a known IP against saved networks or sends 400. Check one address and return that result without updating inventory.
- 47–55 POST scan resolves the submitted address against the saved live selection. Invalid requests get 400 and overlapping work gets 409. 56–63 build a set of owned IPs and a callback collecting all matching results. Run scanSubnet and persist those checks.
- 64–78 reread owner devices, map responder addresses to a limited device projection or null and send scan metadata and results. 79–83 always release the scan flag. 84–89 log generic failure and send 500 for rejected operations.

### `backend/check-devices.mjs`
- 1–9 import standard modules and wrap execFile. 10–24 checkDevice validates an address, timestamps the attempt and runs ping with fixed arguments, restricted environment and a timeout. 25–39 parse optional milliseconds and return reply. Exit 1 becomes no_reply. Other errors propagate.
- 40–47 isPrivateIPv4 checks type, IP family and private octets and returns boolean. 48–56 getScanTargets rejects other inputs and returns the host portion of a single /24. This CLI helper does not check the database.
- 57–66 collectCheck takes IP and error callback. Return a result or notify and produce check_error. 67–80 saveScan creates a private directory, writes a unique restricted temporary file, renames it to latest.json and cleans up even on failure. Filesystem errors reject.
- 81–89 checkAddresses takes targets and optional callbacks, retention predicate and worker limit. 90–98 each worker reserves the next index, awaits collectCheck, notifies the caller and retains selected results at their original index. 99–102 await workers and flatten gaps. Callback errors reject.
- 103–110 scanSubnet builds targets and start time, chooses its worker limit and keeps only replies in the returned list. 111–121 build timestamps and subnet, await saveScan and return the object.
- 122–130 CLI main creates error and output callbacks. 131–145 choose scan, explicit hosts or usage error. Only replies print in scan mode. 146–155 direct invocation guard runs main and sets a failure exit code on rejection. Imports alone perform no checks.

### `backend/check-host-network.mjs`
- 1–17 import system helpers, detect WSL and define a fixed Windows route query. 18–27 collectCommand takes executable, arguments, parser and warning array. Run with timeout, return parsed output or append a warning and return null.
- 28–46 main reads interfaces and translates Linux default route JSON by family. 47–65 Windows or WSL also collects ipconfig output, normalizes PowerShell JSON and groups routes by address family. Native Windows adopts these defaults.
- 66–76 build a snapshot with timestamp, runtime and warnings. 77–88 create private storage, write a unique temporary file, rename and clean up. 89–98 flatten route names, log destination, defaults and warnings. 99–106 only run when directly invoked. Failures set exit status. This snapshot is independent of the HTTP interface list.

## Database installation order

### `database/nims_db.sql`
- 1–11 define user identity fields, credential hash, Viewer default, active flag and timestamps. 12–23 define session digest, metadata and lifecycle times. Both tables use InnoDB and utf8mb4.
- 24–32 add primary, unique identity and digest indexes and user lookup index. 33–36 enable generated IDs. 37–38 cascade user changes and deletion to sessions. No inserted users. Requires an empty schema. DDL can commit before a later error.

### `database/migrations/001_create_devices.sql`
- 1–9 create device identity, required owner, display fields, packed address, default status and creation time. 10–14 index IDs, enforce owner/address uniqueness and cascade owner deletion.

### `database/migrations/002_add_device_last_seen.sql`
- 1–2 add a nullable millisecond reply time. Existing rows begin without a reply. Reapplication raises duplicate column.

### `database/migrations/003_add_device_health_and_monitoring.sql`
- 1–4 add latest check time, result and bounded counter storage. 5–12 create the interface selection and automatic-check timestamp table. The application uses a single row. The ALTER must run once.

### `database/migrations/004_create_device_check_history.sql`
- 1–2 add the current IP validity boundary once. 3–9 create a history table with binary IP, check time, outcome, resulting status and optional latency. 10–14 prevent duplicate timestamps per device, index address history and cascade device removal. No historical observations are backfilled.

## Browser entry and state

Components below return React elements unless a branch explicitly renders nothing. Event callbacks mutate tracked state, DOM or storage without a meaningful return value. HTTP helpers reject on failure. Render-only children depend on validated props and have no local error boundary. Native required/type constraints run before submit callbacks. Storage access and Intl errors generally bubble unless a catch is specified.

### `frontend/package.json`
- 1–5 identify a private module package. 6–10 expose development, production build and local preview. 11–18 declare React, React DOM and development Vite. Neither preview nor dev is the production HTTP server.

### `frontend/vite.config.js`
- 1–9 export Vite configuration. The development server forwards /api to loopback 3000 without rewriting the path. Production hosting must handle that prefix separately.

### `frontend/index.html`
- 1–6 declare HTML, language, encoding, viewport and title. 7–27 inline the pre-bundle brand and placeholder bars. 28–35 supply the root and initial status. 36–38 load the main ES module. A bundle failure can leave the placeholder visible.

### `frontend/src/main.js`
- 1–15 import shared styles, React, screens, locale provider and nav. 16–24 map register, confirmation, dashboard, devices, topology, settings and account. 25–30 select from pathname, falling back to Login, and omit navigation on auth pages. 31–33 mount the provider, conditional nav and page. Routing itself does not grant data access.

### `frontend/src/locales/LocaleProvider.jsx`
- 1–10 import dictionaries, define context and display labels. 11–16 LocaleProvider reads a stored language with a known-key check or defaults to English. 17–21 the effect sets document language and localStorage after changes. 22–28 expose current language, setter and dictionary to children. 29–31 useLocale returns that context.

### `frontend/src/locales/en.json`, `frontend/src/locales/th.json` and `frontend/src/locales/ja.json`
The same ranges apply independently to all three dictionaries. They supply plain display text with no control flow.
- 1–18 preferences and time labels. 19–28 identity and roles. 29–36 navigation. 37–71 auth forms, hints, messages and confirmation. 72–83 profile, access and logout.
- 84–125 device fields, states, validation and actions. 126–142 dashboard cards and actions. 143–173 discovery, scope, review and errors. 174–186 monitoring actions. 187–201 history and outage text. 202–217 topology links and editor help.

### `frontend/src/services/dateTime.js`
- 1–7 declare time zones and persistence keys. 8–15 readClockPreferences returns a whitelisted zone and 12 or 24 hour mode, defaulting to browser zone and 24 hours. 16–23 createDateTimeFormatter takes language and optional preferences, returns an Intl formatter using medium dates and times and the selected hour cycle.

### `frontend/src/services/deviceInventory.js`
- 1–8 deviceRequest takes fetch options and optional resource. Select collection or member URL, merge headers and add the current bearer. 9–18 clear session and redirect on 401. Parse and return JSON or throw a server code or fallback.
- 19–29 mergeDeviceHealth takes current and checked arrays. Index results by ID. The map callback ignores another address, missing timestamp or older check. Otherwise copy health fields without replacing edits. Return null for absent inventory.
- 30–36 useDeviceInventory initializes device, failure and background states and installs a mount effect with abort controller. 37–44 loadInventory fetches the collection, stores it or sets failure unless canceled. 45–56 consume a pending login marker once and POST initial-check. Merge returned health, log failure and clear progress. 57–64 start load, abort on cleanup and return state plus setter.

### `frontend/src/services/network.js`
- 1–7 networkRequest takes a relative network path and options. Add bearer to headers and fetch. 8–14 convert 401 and 403 into localization keys with status causes. Parse responses and return JSON or throw a code. Transport and parsing failures reach the caller.

### `frontend/src/services/topology.js`
- 1–3 key maps a device ID to a browser key. 4–13 readParents takes inventory, reads candidate numeric parent IDs, excludes missing and cyclic edges and returns a map.
- 14–20 canConnect follows the candidate's ancestor chain, returning false if it reaches the device. 21–25 saveParent sets or removes one storage item. 26–31 clearLinks removes the device's parent and references from its children. No API call or server persistence.

## Browser screens

### `frontend/src/pages/Login.jsx`
- 1–8 Login gets localized strings and message state. 9–22 handleSubmit prevents navigation, reads username and password, clears prior feedback and posts JSON. 23–29 on success save token and pending check and replace location. 30–36 map validation, credentials, server and network errors to feedback. 37–61 render AuthLayout, required autocomplete fields, submit, register link and conditional alert.

### `frontend/src/pages/Register.jsx`
- 1–15 Register gets locale. handleSubmit prevents navigation and compares confirmation before any request. Mismatch alerts and returns. 16–35 build four fields without role or confirmation and POST same-origin JSON. 36–48 map server messages and errors to alerts. 49–54 navigate on success or report network failure. 55–75 render Viewer notice, five required fields, submit and login link.

### `frontend/src/pages/RegisterThanks.jsx`
- 1–10 RegisterThanks sets a three-second replacement timer and returns cleanup to cancel on unmount. 11–28 render confirmation, explanatory text and immediate login link. This standalone page is visual confirmation, not account verification.

### `frontend/src/pages/Account.jsx`
- 1–12 Account holds profile, status and logout flags. 13–24 handleLogout reads the token and attempts revocation when present, accepting 401 as already signed out. 25–36 clear local login and redirect or restore the button and show an error.
- 37–46 the effect redirects without a session and creates cancellation state otherwise. 47–61 loadProfile requests test/protected, clears stale authentication on 401 and rejects other failed statuses. 62–75 save the profile or mark a non-abort failure. Cleanup aborts the request.
- 76–92 render heading, role badge, skeleton and load errors. 93–101 display identity and access text. 102–111 provide logout, pending state and retry message.

### `frontend/src/pages/Dashboard.jsx`
- 1–17 Panel takes title, description, destination, action and children and returns a linked section. 18–23 Dashboard takes optional modules, reads inventory and filters Warning, Offline and Unreachable.
- 24–38 render Patch, scan hash link, topology navigation, counts and initial progress. 39–52 show failed, pending, empty or up to two affected devices with detail links and localized badges. 53–61 provide discovery instructions and optional children. No runtime module is supplied by main.

### `frontend/src/pages/Devices.jsx`
- 1–23 Devices initializes locale, modal and form refs, inventory, per-action state and browser links. 24–38 openDeviceForm resets the form, populates edit fields or a discovered IP, sets selected parent and edit ID, clears errors and opens a native modal.
- 39–52 handleSaveDevice prevents submit navigation, captures named fields and awaits POST or PUT. The unnamed parent selector is excluded from the request. 53–61 append or replace the returned row, close the dialog and separately persist the parent, reporting link failure without repeating the device write. 62–69 map errors and release saving state.
- 70–84 removeDevice takes a confirmed device, awaits DELETE, filters local rows and removes browser edges. Failure sets an alert and finally clears busy state. A storage error after remote deletion also enters that catch. 85–90 updateHealth converts recognized scan rows and merges newer checks.
- 91–107 toolbar connects discovery callbacks and manual creation. 108–143 editor protects against cancel while saving, gathers required name, type and IP and optional location. 144–164 filter out cyclic parent choices, render local storage hint, save/cancel and validation states. 165–177 render alerts, DeviceList or load fallback.

### `frontend/src/pages/Settings.jsx`
- 1–13 Settings reads clock preferences and locale and formats a current preview during render. 14–19 handlePreferenceChange copies the selected field to component state and persists it under the matching key.
- 20–43 render available zones and hour formats plus alternate choices. 44–57 show preview, language control, alternatives and NetworkMonitoring with the current preferences. The preview updates on render, without an independent timer.

### `frontend/src/pages/Topology.jsx`
- 1–13 map device types to icons. 14–34 Branch takes a device, child map and selection callback, renders name, IP and status and recursively renders child branches. Clicking forwards the device.
- 35–44 NetworkMap converts the inventory and local parent map into children grouped by parent ID. 45–57 render roots, no-link hint and selected history. Closing clears selection.
- 58–72 Topology reads inventory, renders page, local-only tag and background progress. 73–89 choose failure, loading, map or empty state, show legend and link back to inventory.

## Shared components

### `frontend/src/components/AuthLayout.jsx`
- 1–11 import local art. 12–30 PatchNetwork takes register flag and returns layered orbit, bus, icons, signal points and robot. 31–50 AuthLayout takes register and children, switches badge and localized copy and renders children in the form area.

### `frontend/src/components/NavBar.jsx`
- 1–9 NavBar obtains labels, brand link and compact selector. 10–21 map known page names to anchors, set aria-current on path match and return the navigation landmark. Clicks reload the chosen route.

### `frontend/src/components/LanguageSelect.jsx`
- 1–6 LanguageSelect takes ID and compact flag and reads locale context. 7–16 render label and controlled select. The change callback calls the provider setter. Options show codes or translated names.

### `frontend/src/components/Loading.jsx`
- 1–16 Skeleton takes a label and optional row count and maps empty rows to hidden placeholders with an accessible status. 17–27 ScanActivity displays a Patch radar and supplied label and subnet. Neither initiates work or estimates progress.

### `frontend/src/components/DeviceSummary.jsx`
- 1–13 DeviceSummary takes devices and loading, counts total and groups Offline and Unreachable while tracking unknown separately. 14–28 render cadence, unknown count and four SummaryCards with values, placeholders or dashes.

### `frontend/src/components/SummaryCard.jsx`
- 1–9 SummaryCard accepts title, value, status and optional description. Return a styled article and omit absent descriptions.

### `frontend/src/components/DeviceList.jsx`
- 1–17 DeviceList takes inventory, parents, edit/remove callbacks and busy ID. Prepare clock, history selection and optional device query selection constrained to loaded rows.
- 18–36 render inventory count, table columns and empty state. 37–55 map devices to accessible rows, open details by name and format status, check error and timestamps. 56–82 menu handlers close the menu, restore focus for editing/history and either call edit, open history or request confirmation.
- 83–94 resolve the selected parent and pass callbacks to DeviceDetails. Its close handler clears selection and device query. History has independent close state.

### `frontend/src/components/DeviceDetails.jsx`
- 1–15 DeviceDetails takes device, parent, optional confirmation mode and callbacks. Show modal on mount. finish closes it then calls an optional action with the device. 16–26 destructive view shows the selection, cancel and confirmed removal. 27–44 detail view shows metadata and offers history, close, switch to confirmation or edit.

### `frontend/src/components/DeviceCheckHistory.jsx`
- 1–14 DeviceCheckHistory takes device and close callback, initializes clock, ref and state. 15–25 show modal and fetch owner history when device ID changes. Abort on cleanup and flag other failures.
- 26–34 compute elapsed seconds since unreachable to recovery or render time. Format seconds or minutes. 35–55 show title, loader, error, optional first miss, transition, recovery and duration. 56–83 choose empty or recent rows and format timestamps, result, status and latency. Close triggers supplied callback.

### `frontend/src/components/NetworkDiscovery.jsx`
- 1–10 subnetOf turns an eligible host address into the displayed /24. 11–19 Review takes scan, inventory and add callback. Build an IP index and display subnet and empty feedback. 20–40 map responses to existing or unnamed rows with time and optional latency. Only unsaved replies call onAddDiscovered with their IP.
- 41–50 NetworkDiscovery receives inventory, result and add callbacks and maintains modal, eligible interfaces, selection, result and feedback. 51–67 openDialog clears stale state, fetches host and filters scannable entries. Catch stores an error key and finally clears pending.
- 68–74 consume #scan once when inventory exists and open the chooser. 75–95 startScan guards pending or missing selection, POSTs address, sorts results numerically and updates parent health. Errors surface through localized feedback and pending is reset.
- 96–111 disable conflicting actions and switch between progress radar and review. 112–138 render select, skeleton, instructions, errors, Settings link, cancel and submit controls. Escape is suppressed during active scan. Closing review discards it on next open.

### `frontend/src/components/NetworkMonitoring.jsx`
- 1–8 interfaceKey serializes interface name and address for matching. 9–19 NetworkMonitoring takes clock preferences, prepares a formatter and maintains settings, selection, test, message and visibility state. 20–35 fetch configuration and initialize selection or hide on 401/403. Other failures show feedback. Abort on cleanup.
- 36–59 submit prevents form navigation, clears old results, sends method/path/payload and merges PUT success or stores the single-IP test result. Map errors to network or generic feedback and reset busy state. 60–65 return null for hidden roles, otherwise resolve current and saved candidates.
- 66–85 show loading, interval, completion and unavailable warnings. The save form submits a selected candidate only. 86–100 the test form trims IP and posts it. Render pending restrictions, alerts and optional response time.

## Styles and static inputs

### `frontend/src/styles/auth.css`
- 1–8 split auth canvas, brand colors and typography. 9–20 position fixed-size orbit art and signal paths. 21–27 center form and tune labels, fields, errors and button. 28–36 stack form and compact mascot under 801px. 37–40 reduce illustration again on narrow phones.

### `frontend/src/styles/nims.css`
- 1–18 import auth styles, declare local Inter and theme tokens. 19–33 reset spacing, heading scale, alerts, hidden labels and interactive text. 34–54 define primary, secondary, disabled, link and field styles.
- 55–69 constrain content and style sticky navigation, active state and wide spacing. 70–90 arrange headers, navy hero and actions. 91–100 position Patch rings and health heading. 101–113 lay out metric grid, status palette and value badges. 114–125 place modules, issues and future full-width items.
- 126–141 size toolbar, inventory, tables and desktop timestamps. 142–148 position expandable row menu. 149–163 size dialogs, backdrop, form elements, review rows and history.
- 164–177 at 980px stack panels and turn device rows into labeled blocks. 178–189 at 800px wrap navigation, toolbar and hero art. 190–218 at 600px tighten cards, split issues and resize dialogs.

### `frontend/src/styles/loading.css`
- 1–16 shape placeholder rows and values. 17–32 tune inventory and scan placeholders. 33–43 lay out scan status. 44–65 draw radar and overlay robot. 66–71 permit opacity and rotation only without a reduced-motion preference. 72–76 reshape rows on mobile.

### `frontend/src/styles/workspace.css`
- 1–7 color actions and style auth confirmation. 8–20 set workspace headings, panels, badges, account data and session button. 21–30 lay out preferences and monitoring. 31–40 size editor, inputs and removal warning.
- 41–55 arrange map, legend, forest and connecting lines. 56–72 style node art, label and branch endpoints. 73–76 move legend below map. 77–98 stack preferences and convert network to a vertical tree. 99–104 collapse editor fields on phones.

### Local artwork
- `frontend/src/assets/Patch.svg` 1 contains dashboard and radar art. `frontend/src/assets/PatchEditableNetworkRobot.svg` 1–25 contains the auth robot. `frontend/src/assets/TopologyInnerOrbit.svg` 1–3 and `frontend/src/assets/TopologyOuterOrbit.svg` 1–3 supply its rings.
- `frontend/src/assets/AccessPointIcon.svg` 1–5, `frontend/src/assets/PcIcon.svg` 1–5, `frontend/src/assets/RouterIcon.svg` 1–5 and `frontend/src/assets/SwitchIcon.svg` 1–6 provide node symbols. `frontend/src/assets/LinkStatus.svg` 1–3 and `frontend/src/assets/SignalPulse.svg` 1–3 supply indicator dots. These declarative images have no application logic. Preserve `frontend/src/assets/Inter-LICENSE.txt` with the distributed Inter font.

## Verification utilities

### `backend/src/database/testConnection.js`
- 1–8 load dotenv and pool, request selected schema. 9–18 log success or generic failure with nonzero status and always close the pool. This proves connectivity only.

### `backend/src/database/testRegister.js`
- 1–8 restrict execution to the test mode, schema and socket flag, then import service and pool and generate a fixture identity. 9–16 call registerUser with fresh random credentials and no role. 17–22 report generic failure, set exit status and close. Leaves a fixture for disposal with the test schema.

### `backend/tests/release.mjs`
- 1–24 import test dependencies, assert scratch path, socket, environment, OS user, database data directory and TCP isolation. Abort on mismatch. 25–30 schema reads a known simple DDL file, rejects data, drop and database selection statements, then executes each statement sequentially. Not a general SQL parser.
- 31–55 initialize creates fresh schemas, sorts scripts, seeds one disabled fixture before upgrade 004 in the upgrade schema and checks table counts and row preservation. 56–69 replace NIC enumeration and external command execution with fixtures. The async replacement counts calls and returns synthetic output.
- 70–80 request takes method, relative path, expected status, optional token and body. Fetch loopback JSON and assert status and response headers. 81–93 account generates a synthetic registration requesting Admin, checks Viewer assignment and duplicates, optionally promotes by test SQL and returns a verified login token.
- 94–121 regress exercises missing authentication, role decisions, selected network and rejection before execution. 122–136 exercise device ownership, history and mutations. 137–147 assert simulated discovery, logout and expiry. 148–166 initialize, load app after stubs, serve built files and fallback, bind ephemeral loopback, run assertions and optional smoke, then close resources. Errors propagate to the process.

### `backend/tests/screens.mjs`
- 1–14 smoke takes a local origin and opens an isolated browser. Collect page error names and intercept off-origin requests. 15–23 generate per-width credentials. Local check waits for a selector then asserts document width and loaded images.
- 24–39 register and navigate from confirmation to login and inventory. 40–54 verify denial, create an item, open details and edit. 55–70 visit dashboard, topology, history and settings then remove through confirmation. 71–80 verify profile and logout and cleared storage. Assertions reject and finally closes Chromium.
