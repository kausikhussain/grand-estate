# Verification & QA Checklist — THE GRAND HOTEL

Executed against the production Next.js server build (`npm run build` + `node node_modules/next/dist/bin/next start -p 3100 -H 127.0.0.1`) via automated Playwright browser verification, API concurrency/security checks, and Lighthouse audits after the final source edit.

## 1. Automated Verification Summary

| Check | Result | Observed Evidence |
|---|---|---|
| TypeScript & Production Bundle | **PASS** | `npm run build` exited `0`; compiled 20 App Router & API routes (`/`, `/_not-found`, `/admin`, and 17 `/api/*` handlers) with zero errors. |
| Zero 3D / WebGL / Canvas Guarantee | **PASS** | Uninstalled `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`; Playwright DOM check confirmed `canvas_count: 0`. |
| Console / Page / HTTP Errors | **PASS** | Playwright Chromium session reported `console_errors: []`, `page_errors: []`, and `failed_requests: []`. |
| Responsive Photography & AVIF | **PASS** | `188` image variants (`94` `.avif` + `94` `.webp`) across `32` curated sets; verified `pictures: 37` (`37` AVIF sources, `37` WebP sources), `56` AVIF network loads, and `0` broken `<img>` elements. |
| Visual Screenshot Suite | **PASS** | `15` Desktop (`1280×800`) and Mobile (`390×844`) screenshots captured under `docs/screenshots/` covering hero, sanctuary, lobby, residences, zoom lightbox, culinary/boardroom, pool/spa, booking receipt, Admin CMS, footer credits, mobile drawer, and mobile modals. |
| Lightbox Zoom, Swipe & Dynamic Fixtures | **PASS** | Tested desktop lightbox open/zoom/next/close and dynamic bathroom separation (`Superior Courtyard King` Room `101` shows `Walk-in Rain Shower Only`; `Deluxe Oceanfront King` Room `201` shows `Rain Shower & Soaking Tub`); `/admin` bathtub toggle verified live via `/api/property` and restored. |
| End-to-End Booking & My Stay Lookup | **PASS** | Hero bar -> `Select Room 201` -> guest details -> hold -> sandbox payment confirmed `CONFIRMED` -> `My Stay` reference+token lookup (`CONFIRMED`) -> self-service cancellation (`CANCELLED`). |
| Concurrent Double-Booking Race | **PASS** | Simultaneous `POST /api/bookings/hold` threads targeting `rm-202` returned `[201, 409]` via SQLite `BEGIN IMMEDIATE`. |
| Guest Reservation Token Isolation | **PASS** | `GET /api/reservations/[ref]` returned `401` (missing token), `403` (mismatched token), and `200` (valid token). |
| Payment Webhook HMAC & Replay Defense | **PASS** | Forged `x-grand-hotel-signature` rejected `401`; valid HMAC signature confirmed booking (`CONFIRMED`); replay of same `eventId` returned `{ deduplicated: true }`. |
| Admin Authentication Fail-Closed | **PASS** | Unauthenticated `GET /api/admin/rooms` returned `401`; `/admin` sign-in verified `scrypt` admin credentials cleanly and displayed zero GLB/Blender copy. |
| Responsive Viewport & Grid Overflow | **PASS** | Zero horizontal overflow (`scrollWidth <= innerWidth`) across `1920×1080`, `1600×900`, `1280×720`, `768×1024`, and `390×844` plus `390px` `#residences article` bounding-rect check (`card_clipped: false`). |

## 2. Measured Lighthouse V4 Audits (`http://127.0.0.1:3100`)

Measured against the production server under headless Chromium:

- **Desktop Preset:** Performance **`98`** · Accessibility **`100`** · Best Practices **`96`** · SEO **`100`**
  - First Contentful Paint `0.4 s` · Largest Contentful Paint `1.1 s` · Total Blocking Time `0 ms` · Cumulative Layout Shift `0` · Speed Index `0.6 s`
- **Mobile Preset:** Performance **`85`** · Accessibility **`100`** · Best Practices **`96`** · SEO **`100`**
  - First Contentful Paint `1.1 s` · Largest Contentful Paint `4.2 s` · Total Blocking Time `70 ms` · Cumulative Layout Shift `0` · Speed Index `1.1 s`

## 3. Pending Owner Actions Before Commercial Production Launch

1. Replace curated stock reference imagery (`sourceType: 'stock_reference'`) in `public/images/hotel/` and [`src/lib/photoManifest.ts`](../src/lib/photoManifest.ts) with licensed verified owner architectural photography (`isVerifiedPropertyAsset: true`). See [PHOTOGRAPHY_AND_MEDIA.md](PHOTOGRAPHY_AND_MEDIA.md).
2. Set `hotels.is_demo_property = 0`, update brand disclosure text, rotate strong `ADMIN_SESSION_SECRET` / `PAYMENT_WEBHOOK_SECRET`, and configure live payment gateway (`PAYMENT_MODE="live"`) and SMTP confirmations.
3. For multi-instance or serverless deployments (e.g., Vercel Functions), migrate SQLite access to managed Postgres or Turso libSQL per [DEPLOYMENT.md](DEPLOYMENT.md).
