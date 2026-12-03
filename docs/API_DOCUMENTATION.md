# REST API Documentation

All endpoints are served under `/api/*` with `dynamic = 'force-dynamic'`.

## Public Property & Booking Endpoints

| Method | Endpoint | Purpose & Behavior |
|---|---|---|
| `GET` | `/api/property` | Returns full live `PropertySnapshot` (`hotel`, `floors`, `categories`, `rooms`, `bathrooms`, `facilities`). |
| `POST` | `/api/availability` | Body: `{ checkIn, checkOut, adults, children?, floorNumber?, categorySlug? }`. Validates dates/occupancy and excludes booked, held, blocked, or non-available rooms. |
| `POST` | `/api/bookings/hold` | Body: `{ roomId, checkIn, checkOut, adults, children, guestName, guestEmail, guestPhone, specialRequests? }`. Returns `201` with `{ reservationId, bookingReference, accessToken, totalPaise, expiresAt }` or `409` on conflict. |
| `GET` | `/api/reservations/[ref]?token=...` | Requires matching reservation `access_token` (`401` if absent, `403` if mismatched). |
| `POST` | `/api/bookings/cancel` | Body: `{ bookingReference, accessToken, reason? }`. Releases holds and marks `CANCELLED`. |
| `POST` | `/api/payments/initiate` | Body: `{ bookingReference, accessToken, idempotencyKey }`. Idempotent order creation returning `{ paymentId, providerOrderId, amountPaise }`. |
| `POST` | `/api/payments/sandbox-simulate` | Sandbox-only helper (`PAYMENT_MODE=sandbox`) signing and processing a simulated `payment.captured` or `payment.failed` event through `processSignedWebhookEvent`. |
| `POST` | `/api/payments/webhook` | Raw-body HMAC receiver expecting header `x-grand-hotel-signature` (`401` on invalid signature; `200 { deduplicated: true }` on replay of same `eventId`). |

## Authenticated Admin Endpoints (`gh_admin_session` HttpOnly cookie)

| Method | Endpoint | Capability |
|---|---|---|
| `POST` | `/api/admin/login` | Verifies email + `scrypt` password; issues signed `HttpOnly` cookie. |
| `POST` | `/api/admin/logout` | Clears session cookie. |
| `GET` | `/api/admin/me` | Returns authenticated admin user identity (`401` when unauthenticated). |
| `GET / PATCH` | `/api/admin/hotel` | Read/update hotel brand copy, concept disclosure notice, GST bps, service fee, hours. |
| `GET / PATCH` | `/api/admin/floors` | Update floor labels, categories, visibility, descriptions. |
| `GET / PATCH` | `/api/admin/rooms` | Update room status, bathtub/double-vanity/shower flags, stone finish, category nightly rates, and validated optional asset paths (`/` or `https://`). |
| `GET / PATCH` | `/api/admin/facilities` | Update facility name, description, restriction notice, reservation requirement, and validated optional asset paths. |
| `GET / POST / DELETE` | `/api/admin/blocks` | Manage date range maintenance/blackout blocks (`availability_blocks`). |
| `GET / PATCH` | `/api/admin/reservations` | Inspect bookings + audit logs; cancel reservations or mark sandbox refunds (`REFUNDED`). |
