# Hotel Relational Data Model (25 Tables)

Defined authoritatively in [`src/db/schema.sql`](../src/db/schema.sql) and shared via [`src/types/hotel.ts`](../src/types/hotel.ts).

## Entity Groups

1. **Property & Architectural Hierarchy**
   - `hotels`: Core property identity, disclosure notice (`demo_disclosure`), tax rate (`tax_bps = 1800`), service fee (`service_fee_paise = 150000`), check-in/out policies.
   - `hotel_floors`: Floors `0..6` (`G` through `L06`), categories, public visibility flags, and descriptions shown in the Property Elevation Directory.
   - `floor_plans`: Stored architectural floor metadata retained in the core property schema.

2. **Accommodations, Connected Bathrooms & Media**
   - `room_categories`: Five architectural room tiers (`superior`, `deluxe`, `executive`, `junior_suite`, `presidential_suite`) governing occupancy limits, dimensions, amenities, and cancellation policy.
   - `rooms`: Physical inventory units (`101..403`), floor FK, wing orientation, and operational status (`AVAILABLE | MAINTENANCE | OUT_OF_SERVICE`).
   - `bathrooms`: **1-to-1 with `rooms`**, governing `stone_finish`, `has_walk_in_shower`, `has_bathtub` (dynamically controls both room specification copy and gallery bathtub photo visibility), and `has_double_vanity`.
   - `room_amenities`, `room_media`: Room feature lists and curated photographic slide references (`/images/hotel/<slug>-1280.webp` matched to ResponsivePhoto AVIF/WebP manifest sets).
   - `room_3d_assets`: Legacy nullable asset metadata column retained for relational backward compatibility (`glb_url` seeded as `NULL`; all guest UI uses verified photographic galleries).

3. **Facilities**
   - `hotel_facilities`: 9 hospitality spaces across Levels `G`, `5`, and `6` (Reception, Brasserie Solis, Café Aurelia, Salon Privé Dining Room, Executive Boardroom, Cantilevered Infinity Pool, Skyline Gym, Sunset Terrace, Thermal Spa).
   - `facility_hours`, `facility_media`: Structured operating schedules, restriction notices, and venue photography sets.

4. **Pricing, Inventory Blocks, Reservations & Payments**
   - `rate_plans`: Nightly rates stored strictly in integer minor units (`nightly_rate_paise`).
   - `room_inventory`: Per-date room inventory/price override extension table.
   - `availability_blocks`: Admin-managed maintenance/blackout date ranges (`start_date < requested_check_out AND end_date > requested_check_in`).
   - `guests`, `reservations`, `reservation_rooms`, `reservation_holds`: Core booking entities tracking itemized subtotal/tax/fees, lifecycle status (`PENDING_PAYMENT | CONFIRMED | CANCELLED | PAYMENT_FAILED | EXPIRED`), and secret per-booking `access_token`.
   - `payments`, `payment_webhook_events`, `booking_status_history`: Payment initiation records with unique `idempotency_key`, verified webhook deduplication (`event_id` unique constraint + `signature_verified`), and immutable transition history.

5. **Administration & Compliance**
   - `admin_roles`, `admin_users`, `audit_logs`: Role permissions, `scrypt` salted hashes (`salt:derivedHex`), and traceable admin action log.
