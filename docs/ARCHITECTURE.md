# Architecture Overview — THE GRAND HOTEL

## 1. High-Level Stack

- **Editorial Presentation Layer (`src/components/editorial/`, `src/components/media/`):**
  - **Next.js 16.5 (App Router, React 19, TypeScript strict)** server-renders the initial `PropertySnapshot` directly from SQLite (`export const dynamic = 'force-dynamic'`).
  - **Responsive Photography Engine (`ResponsivePhoto.tsx` + `src/lib/photoManifest.ts`):** Native `<picture>` elements serve locally pre-encoded **AVIF** primary streams (`[640, 1280, 1920]` landscape; `[640, 1080]` portrait on mobile) with automatic **WebP** fallbacks, critical hero preloading separated by viewport media query, and lazy loading below the fold.
  - **Editorial Showcase (`HotelEditorialExperience.tsx`) & Interactive Gallery (`RoomGalleryLightbox.tsx`):** Seven dedicated luxury hospitality bands with accessible navigation, inline room sliders, fullscreen zoom (`100%–250%`), touch swipe, keyboard navigation, and dynamic filtering against SQLite bathroom fixture flags.
  - **Guest Services Modals (`BookingModal.tsx`, `ReservationLookupModal.tsx`):** Multi-step availability search, hold creation, simulated sandbox checkout, confirmation receipts, and token-verified itinerary lookup/cancellation.
- **State Synchronization (`src/store/HotelContext.tsx`):**
  - Holds `snapshot`, `lightbox`, `lookupModalOpen`, `bookingModalOpen`, `bookingPrefill`, `reducedMotion`, and `refreshSnapshot()`.
- **Backend API & Persistence (`src/app/api/`, `src/lib/`):**
  - **SQLite (`node:sqlite` `DatabaseSync` with `WAL` mode + `PRAGMA busy_timeout = 5000`):** 25 normalized tables initialized and idempotently seeded on first boot (`src/db/schema.sql`, `src/db/seed.ts`).
  - **Booking & Payment Services:** Server-only fee/tax computation (`src/lib/booking.ts`), `BEGIN IMMEDIATE` transaction isolation for conflict prevention, HMAC-SHA256 signed webhook verification (`src/lib/payment.ts`), and `scrypt`-hashed `HttpOnly` cookie sessions (`src/lib/auth.ts`).

## 2. Directory Map

```text
grand-hotel/
├── src/
│   ├── app/
│   │   ├── page.tsx                              # Server-rendered property entry
│   │   ├── layout.tsx                            # Fonts, metadata & responsive hero image preloads
│   │   ├── admin/page.tsx                        # Authenticated Admin Operations & Rates CMS
│   │   └── api/                                  # 17 public booking, signed webhook & Admin APIs
│   ├── components/
│   │   ├── GrandHotelApp.tsx                     # Client provider & editorial application root
│   │   ├── media/ResponsivePhoto.tsx             # AVIF/WebP <picture> with mobile art direction
│   │   ├── editorial/
│   │   │   ├── HotelEditorialExperience.tsx      # 7-section luxury architectural editorial showcase
│   │   │   ├── RoomGalleryLightbox.tsx           # Fullscreen zoom/pan/swipe lightbox viewer
│   │   │   └── ReservationLookupModal.tsx        # Token-verified My Stay itinerary & self-cancel
│   │   └── ui/BookingModal.tsx                   # Real SQLite availability search & checkout flow
│   ├── db/
│   │   ├── schema.sql                            # 25 relational DDL tables & indexes
│   │   └── seed.ts                               # Idempotent property seed & scrypt admin user setup
│   ├── lib/
│   │   ├── db.ts                                 # DatabaseSync singleton + getPropertySnapshot()
│   │   ├── photoManifest.ts                      # 32 stock reference photo sets + provenance metadata
│   │   ├── auth.ts                               # scrypt password hashing, HMAC session tokens, audit logger
│   │   ├── booking.ts                            # Date checks, hold expiration, atomic holds, token lookup
│   │   ├── payment.ts                            # Payment initiation, HMAC webhook verification, sandbox trigger
│   │   └── format.ts                             # Integer-paise formatting & UTC date helpers
│   ├── store/HotelContext.tsx                    # Editorial modals, lightbox & live property state
│   └── types/hotel.ts                            # Shared TypeScript domain contracts
├── public/images/hotel/                          # 32 local photographic sets (128+ AVIF & WebP variants)
└── docs/                                         # Engineering, photography, operations & QA documentation
```
