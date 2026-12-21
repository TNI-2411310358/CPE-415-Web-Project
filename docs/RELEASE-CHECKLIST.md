# NIMS release checklist · CPE-415

**Decision — NO-GO for production.** Local regression passed on the current working copy. The controls and environment below still need independent evidence. No release was created.

- [Security findings, original file list and exact verification commands](SECURITY-REVIEW.md)
- [Source and request walkthrough](CODE-WALKTHROUGH.md)
- [Private Linux deployment example and rollback](DEPLOYMENT.md)

## Checks completed

- [x] Recorded branch, revision, pre-existing modified and untracked paths and tool versions. Compared the tested frontend, backend and database files to the checkout.
- [x] Clean npm ci for both applications. Both locks v3 with integrity and registry checks. npm ls and npm audit passed. No reported advisories on review date. Vite production build and backend omit-dev install passed.
- [x] MariaDB 10.11 fresh installation resulted in five empty tables. A second installation preserved an existing synthetic device from migration 003 through 004. The bundled client failed to load a library. mysql2 executed the reviewed DDL.
- [x] Synthetic registration, duplicate handling, role assignment, login, bearer authorization, logout and expiry. All protected paths rejected absent credentials. Admin only on network routes. Viewer CRUD and checks are allowed for owned devices.
- [x] Owner isolation, health persistence, history, deletion, simulated network selection and discovery scope. No OS ping was issued. See [API tests](../backend/tests/release.mjs).
- [x] Built React screens with Express and a disposable DB in Chromium at 1280 and 375 pixels. See [browser tests](../backend/tests/screens.mjs). No real credentials, production records or live system tests.

## Design comparison

Reviewed [design notes](../frontend/design/README.md), [Figma shortcut](../frontend/design/NIMS-Figma.url), the three local SVGs, and the local screenshots index and references. The screenshot directory is intentionally ignored. No live Figma refresh or pixel-perfect sign-off is claimed. The SVGs supersede older dashboard and inventory images.

| Reference in frontend/design | Actual implementation and limits |
|---|---|
| screenshots 01–03, 12–13, 17 | Patch sign-in and registration, Viewer notice, confirmation with three-second timer and direct link. Real API and navigation. Browser checks used the direct link. |
| NIMS-Dashboard-Patch.svg, older 04 | Four inventory-derived cards, unknown count, first two issues with device links, topology and discovery actions. No sample metrics. Future module slot is empty. Status is a fetched snapshot. |
| NIMS-Devices-Scan-Action.svg, older 05, screenshots 09–11, 14, 19–21 | Adjacent scan/add actions, extra timestamp columns, details, add, edit, remove, history and optional manual connections. No dedicated PC backend type. Other is available. Deletion cascades history. |
| NIMS-Scan-Subnet.svg | Real authorized API. Selected private interface only after the review fix. Responders require explicit review and save. Radar is visual feedback, not measured progress. Positive API response simulated. Browser verified Viewer denial only during this pass. |
| screenshots 06, 15 | Real saved devices and status, clickable history. Manual tree connections are stored in this browser. No database link table, automatic physical topology, shared map or authoritative adjacency. |
| screenshots 07–08 | Browser-local language and clock preferences, role-dependent monitoring from API, server-backed profile and logout. Settings shell may render without login. Protected monitoring requires Admin. |
| screenshots 16–18 | Legacy overview, UI draft and flow context only. No extra routes inferred. Standalone CLI snapshots are private files, with no browser report archive. |

## Release blockers

- [ ] **Security owner — S1.** Inventory historical dump exposure, prior imports and distributed artifacts. Document identity remediation, resets, revocations and the decision on repository history. Record only sanitized evidence.
- [ ] **Product and security owners — S2–S4.** Approve enrollment, role permissions and authorized networks. Prevent untrusted users from causing host checks. Test limits for authentication, inventory size, concurrent checks and job volume. Ensure one scheduler. Validate outbound enforcement independently of Admin UI selection.
- [ ] **Operations — S5, S8–S9.** Confirm real target, TLS, private ingress and egress, DB grants, UTC, secret rotation, log redaction, process identity, service restart and ping permissions. Exercise lost interface, missing command and scheduler failure in an authorized isolated environment.
- [ ] **DB owner — S1, S11.** Rehearse backup, restore, migration and rollback with synthetic data and documented recovery objectives using the intended engine, client and permissions. Verify MySQL separately if chosen.
- [ ] **Release owner — S11.** Assemble a reviewed artifact that includes untracked implementation inputs and the data-free schema. Verify hashes, font license, clean tests, secret scanning and staging results. HEAD alone is insufficient.

## Other open checks

- [ ] Record disposition for S6–S10, including password cost migration, idle session policy, UI storage scope, audit retention and stale scan status. Confirm character rendering in all three locales.
- [ ] Add or select a lint policy and CI. No lint or prior test script existed. Exercise Admin UI review/import, long-running scheduling, inactive accounts, duplicate races, throttling and browser coverage. No unperformed test counts as a pass.
- [ ] Have a release owner record date, artifact digest, staging identity, outstanding risks, rollback owner and approval. Re-evaluate the recommendation only after the blockers are closed.

## Changes made in this review

All paths are relative to the repository root. Earlier local work remains in the baseline list.

- `backend/package.json`, `backend/package-lock.json`, `backend/src/app.js` — remove wildcard CORS dependency, restrict JSON, suppress identifying header, protect cache behavior and handle parser failures.
- `backend/src/config/db.js`, `backend/src/server.js`, `backend/src/database/testConnection.js`, `backend/src/database/testRegister.js` — correct environment timing, require production settings, allow local test socket and fix helper safety and failure status.
- `backend/src/controllers/authController.js`, `backend/src/middleware/authMiddleware.js`, `backend/src/services/authService.js`, `backend/src/repositories/userRepository.js` — reduce error disclosure, validate scalar inputs and use prepared execution.
- `backend/check-devices.mjs`, `backend/src/repositories/deviceRepository.js`, `backend/src/routes/networkRoutes.js`, `backend/src/services/initialDeviceCheck.js`, `backend/src/services/monitoringNetwork.js` — restrict saved network scope and report permissions, reduce logging and skip disabled owners in scheduling.
- `database/nims_db.sql` — schema only. No existing database was altered.
- `frontend/src/pages/Register.jsx`, `frontend/src/components/NetworkDiscovery.jsx`, `frontend/src/locales/en.json`, `frontend/src/locales/ja.json`, `frontend/src/locales/th.json` — same-origin registration and guidance for the required saved interface.
- `backend/tests/release.mjs` and `backend/tests/screens.mjs` — isolated regression and optional browser harness.
- `docs/local-setup-cli.md` and `docs/network-discovery.md` — reconcile setup and scope. Added `docs/CODE-WALKTHROUGH.md`, `docs/SECURITY-REVIEW.md`, `docs/DEPLOYMENT.md` and `docs/RELEASE-CHECKLIST.md`.
