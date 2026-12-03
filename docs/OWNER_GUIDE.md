# Hotel Owner & Concierge Operations Guide

All property metadata, room fixture flags, nightly tariffs, blackout blocks, facilities, and reservations are managed live at `/admin`.

## Common Workflows

1. **Signing In (`/admin`):**
   - Navigate to `http://127.0.0.1:3100/admin` (or your deployed domain `/admin`).
   - Sign in using your configured `ADMIN_DEMO_EMAIL` and `ADMIN_DEMO_PASSWORD`.

2. **Toggling Bathroom Fixtures (`Shower Only` vs `Bathtub Installed`):**
   - Under **Rooms, Bathrooms & Rates**, locate any unit (e.g., Room `101 · L01`).
   - Click `Shower Only` / `Bathtub Installed` or `Single Basin` / `Double Basin`.
   - Changes persist in SQLite immediately — reloading `/` dynamically updates the unit's fixture specification ledger and filters bathtub photographs from its room gallery when `hasBathtub` is off.

3. **Blocking Dates for Renovations or Private Events:**
   - Open **Availability Blocks**, select the target room and `[startDate, endDate]`, provide an operational reason, and click **Create Availability Block**. Those dates are immediately excluded from `/api/availability`.

4. **Managing Reservations & Refunds:**
   - Open **Reservations & Audit Logs** to inspect stays, issue operational cancellations, or trigger sandbox refunds with immutable `audit_logs` records.
