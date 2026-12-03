# Production Deployment & Owner Transition Guide

## 1. Required Production Environment Variables

Configure these securely in your host environment (e.g., Vercel Project Settings / Railway / AWS ECS Secrets):

- `ADMIN_SESSION_SECRET` — Minimum 32+ random characters (never reuse local dev value).
- `ADMIN_DEMO_EMAIL` / `ADMIN_DEMO_PASSWORD` — Rotate owner credentials immediately before launch.
- `PAYMENT_WEBHOOK_SECRET` — Live provider signing secret (e.g. Razorpay or Stripe webhook secret).
- `PAYMENT_MODE` — Set `"live"` (disables `/api/payments/sandbox-simulate`).
- `NEXT_PUBLIC_SITE_URL` — Public HTTPS origin (e.g., `https://stay.thegrandhotel.com`).

## 2. Database Considerations for Multi-Instance Hosting

- **Current Runtime:** Zero-dependency local SQLite (`node:sqlite` + WAL) stored under `GRAND_HOTEL_DB_PATH` (works natively on single persistent VM/container disks like Railway/Fly/Render/VPS with persistent volume).
- **Important Serverless Caveat (Vercel Functions):** Ephemeral serverless functions do **not** retain local `./data/grand-hotel.db` writes across cold starts or concurrent workers. For serverless deployment on Vercel, switch `src/lib/db.ts` and `src/lib/booking.ts` to managed **Neon/Vercel Postgres** or **Turso libSQL** using the identical relational schema (`src/db/schema.sql`) and atomic `BEGIN` transactions.

## 3. Replacing Concept Photography & Copy Before Go-Live

1. Supply high-resolution property photography, generate landscape `[640, 1280, 1920]` + portrait `[640, 1080]` AVIF & WebP variants into `public/images/hotel/`, and update [`src/lib/photoManifest.ts`](../src/lib/photoManifest.ts) with `sourceType: 'verified_property'` and `isVerifiedPropertyAsset: true`. See [PHOTOGRAPHY_AND_MEDIA.md](PHOTOGRAPHY_AND_MEDIA.md).
2. Update `hotels.is_demo_property = 0`, brand copy, disclosure notice, GST/tax rate, and cancellation terms in `/admin`.
3. Configure real payment gateway keys and verified SMTP transactional confirmation emails.
