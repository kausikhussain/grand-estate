# Hospitality Availability, Holds & Booking Engine

Implemented in [`src/lib/booking.ts`](../src/lib/booking.ts) and [`src/lib/payment.ts`](../src/lib/payment.ts).

## 1. Server-Enforced Pricing Rules

- All rates, taxes, fees, and payment totals are stored in **exact integer paise** (`INR × 100`).
- Client browsers **cannot submit a room rate or final total**. When `POST /api/bookings/hold` runs, the backend queries `rate_plans`, `hotels.tax_bps` (`1800` = 18%), and `hotels.service_fee_paise` (`150000` = ₹1,500) directly inside SQLite.

## 2. Double-Booking Prevention & Concurrency Control

A room unit is unavailable for requested `[checkIn, checkOut)` whenever ANY of the following holds:
1. `rooms.status != 'AVAILABLE'` (e.g., `MAINTENANCE`, `OUT_OF_SERVICE`).
2. `availability_blocks` overlaps (`start_date < checkOut AND end_date > checkIn`).
3. `reservation_rooms` linked to a `CONFIRMED` reservation overlaps (`r.check_in < checkOut AND r.check_out > checkIn`).
4. An unreleased, unexpired `reservation_holds` record overlaps (`released_at IS NULL AND expires_at > nowIso`).

Every `createReservationHold()` call acquires a SQLite **`BEGIN IMMEDIATE`** write lock before inspecting conflicts and inserting the hold. When two simultaneous requests contend for the last available room unit on overlapping dates, one commits (`201 Created`) and the colliding request throws `BookingConflictError` (`409 Conflict`).

## 3. Hold Expiry & Signed Payment Webhooks

- Checkout holds remain valid for **15 minutes** (`expires_at`). Stale holds auto-release lazily during availability searches and hold locks (`status -> EXPIRED`).
- `POST /api/payments/initiate` creates a transaction tied to an idempotency key (`payments.idempotency_key UNIQUE`).
- Confirmation (`CONFIRMED`) or decline (`PAYMENT_FAILED`) transitions occur strictly inside `processSignedWebhookEvent()` upon valid HMAC-SHA256 verification and `payment_webhook_events.event_id` deduplication.
