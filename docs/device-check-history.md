# Device check history

1. Apply [migration 004](../database/migrations/004_create_device_check_history.sql) after migration 003, then restart Express. The app account needs `SELECT` and `INSERT` on the new history table. The [CLI setup guide](local-setup-cli.md) covers migration commands.
2. Login checks, scheduled checks, and manual discovery pass observations for matching saved devices to [the inventory repository](../backend/src/repositories/deviceRepository.js).
3. The repository updates device health and writes a history row in the same database transaction. Each row records the device IP, check time, ping result, resulting status, and response time when available. Duplicate or stale checks that cannot change inventory health are skipped.
4. A probe error is recorded separately. It does not count as a missed reply or move the device toward Unreachable.
5. Open **Devices → ⋯ → Check history**. The dialog requests `GET /api/devices/:id/history` and shows up to 100 recent checks, newest first, for the device's current IP assignment.
6. **Most recent outage** shows the first recorded miss in that episode, when the device reached Unreachable, and the first reply after that outage. **Unreachable duration** runs from the Unreachable timestamp to recovery or to the time the dialog was opened if the outage is ongoing.
7. Captured history starts after the migration. A device can already have a last successful reply from an earlier version, even when its history is empty.
8. History access is limited to the device owner. Changing an IP starts a new address assignment for the history view, and removing a device deletes its history.
