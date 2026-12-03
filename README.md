<div align="center">

# THE GRAND HOTEL
### *Aurelia Coastal Palace · Malabar Headland, Mumbai*

An international five-star editorial hospitality showcase and full-stack transactional room reservation platform powered by **Next.js 16 (App Router)**, curated architectural & interior photography (**AVIF + WebP**), and relational **SQLite (`node:sqlite`)**.

![Hero Sanctuary Entrance at Twilight](docs/screenshots/01_desktop_hero_arrival.png)

</div>

> **Honest Concept & Provenance Disclosure**
> All brand copy, nightly tariffs, and curated hospitality photographs in this repository represent an **editable Concept Flagship**. Room availability, dynamic bathroom fixture matching (such as walk-in rain showers vs. freestanding soaking tubs), 15-minute checkout holds, HMAC-SHA256 webhook confirmation, and Admin CMS updates execute transactionally against live SQLite. All photography is curated open-licensed reference media (`sourceType: 'stock_reference'`, `isVerifiedPropertyAsset: false`) credited cleanly in-app until verified owner architectural photography is supplied. No real merchant charges or live property PMS connections are active by default.

---

## Visual Showcase

### Architecture, Reception & Guest Residences

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/02_desktop_sanctuary_architecture.png" alt="Sanctuary Architecture Overview & Diptych" />
      <br /><sub><b>01 · Coastal Sanctuary Overview</b> — Limestone palette, transparent notice & headland diptych</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/03_desktop_lobby_arrival.png" alt="Level G Grand Reception & Concierge Atrium" />
      <br /><sub><b>02 · Level G Arrival & Reception</b> — Travertine concierge hall & evening rotunda</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/04_desktop_residences_showcase.png" alt="Five Architectural Room Categories" />
      <br /><sub><b>03 · Residences & Bath Fixture Ledger</b> — Unit switcher & live SQLite shower/tub state</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/05_desktop_room_lightbox_zoom.png" alt="Fullscreen Lightbox Gallery with Zoom & Attribution" />
      <br /><sub><b>04 · Fullscreen Zoom & Pan Lightbox</b> — 100%–250% zoom, swipe & provenance credits</sub>
    </td>
  </tr>
</table>

### Culinary Pavilions, Pool, Thermal Spa & Live Operations

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/06_desktop_culinary_boardroom.png" alt="Level 05 Culinary Pavilions & Boardroom" />
      <br /><sub><b>05 · Gastronomy & Boardroom (L05)</b> — Brasserie Solis, Café Aurelia, Salon Privé & Boardroom</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/07_desktop_wellness_pool_spa.png" alt="Level 06 Infinity Sky Pool, Gym, Rooftop & Hydrotherapy Spa" />
      <br /><sub><b>06 · Horizon Pool, Hydrotherapy Spa & Rooftop (L06)</b> — Curated leisure sanctuaries</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/08_desktop_booking_flow_receipt.png" alt="Confirmed Booking Receipt Modal" />
      <br /><sub><b>07 · Direct Reservation Receipt</b> — Confirmed hold, private lookup token & printable summary</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/09_desktop_admin_cms.png" alt="Authenticated Operations & Content CMS" />
      <br /><sub><b>08 · Operations & Content CMS (<code>/admin</code>)</b> — Live tariffs, fixture toggles & blackout blocks</sub>
    </td>
  </tr>
</table>

### Purpose-Built Mobile Art Direction (`390 × 844`)

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/11_mobile_hero_portrait.png" alt="Mobile Portrait Hero Arrival" />
      <br /><sub><b>3:4 Portrait Hero</b> & availability form</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/13_mobile_residences_card.png" alt="Mobile Residence Specification Card" />
      <br /><sub><b>Stacked Spec Cards</b> & unit pills</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/14_mobile_lightbox_swipe.png" alt="Mobile Touch-Swipe Gallery Lightbox" />
      <br /><sub><b>Touch-Swipe Lightbox</b> & zoom controls</sub>
    </td>
  </tr>
</table>

---

## Core Architecture & Engineering Highlights

- **Authentic Editorial Photography Pipeline:**
  - `32` curated architectural, suite, bathroom, culinary, spa, pool, and hospitality photography sets compiled locally into **`188` image files** (`94` `.avif` + `94` `.webp`) across desktop landscape (`640w`, `1280w`, `1920w`) and mobile portrait (`640w`, `1080w`).
  - Native `<picture>` components (`ResponsivePhoto`) serve AVIF first with automatic WebP fallbacks, responsive `<link rel="preload" imageSrcSet>` hero hints by media query, and lazy loading below the fold.
- **Immersive Gallery & Live Fixture Alignment:**
  - Fullscreen lightbox supporting `100%–250%` zoom, drag panning, mobile touch swipe gestures (`>= 45px`), keyboard shortcuts (`ArrowLeft`, `ArrowRight`, `+`, `-`, `Escape`), thumbnail switching, and per-photo licensing metadata.
  - Selecting an individual unit (`Room 101` through `Room 403`) synchronizes bedroom/bathroom specs and dynamically filters bathtub images out of shower-only rooms directly from SQLite.
- **Transactional Reservation & Double-Booking Defense:**
  - Server-authoritative integer-paise tariff calculations (`18%` tax + concierge fee) prevent client-side price tampering.
  - `BEGIN IMMEDIATE` write transactions guard against concurrent double-booking conflicts (`201 Created` vs. `409 Conflict` under simultaneous holds).
  - `15`-minute automatic hold expiration, idempotent payment order creation (`idempotency_key`), HMAC-SHA256 webhook signature verification (`x-grand-hotel-signature`), and webhook event replay deduplication (`event_id`).
- **Token-Isolated Guest Itinerary & Fail-Closed Admin CMS:**
  - Guests retrieve or self-cancel stays via **My Stay** only when presenting both `bookingReference` and the 48-character CSPRNG `accessToken` (`401`/`403` otherwise).
  - Operations staff manage rates, unit maintenance status, bathtub/vanity fixtures, availability blocks, and audit logs behind salted `scrypt` passwords and signed `HttpOnly` cookies at `/admin`.

---

## Repository Organization

```text
grand-estate/
├── .env.example                                  # Environment configuration template (safe defaults)
├── .gitignore                                    # Ignores node_modules/, .next/, local DBs & .env.local
├── next.config.ts                                # Next.js 16 configuration (SQLite serverExternalPackages)
├── package.json                                  # Project scripts & runtime dependencies
├── package-lock.json                             # Locked deterministic dependency tree
├── postcss.config.mjs                            # Tailwind CSS v4 PostCSS pipeline
├── tsconfig.json                                 # Strict TypeScript compiler configuration
├── README.md                                     # Architectural overview & visual project showcase
├── docs/
│   ├── screenshots/                              # 15 verified Desktop (1280×800) & Mobile (390×844) renders
│   ├── ARCHITECTURE.md                           # SSR/client boundaries & module topology
│   ├── PHOTOGRAPHY_AND_MEDIA.md                  # AVIF/WebP variant specs, lightbox & asset transition guide
│   ├── HOTEL_DATA_MODEL.md                       # 25-table relational SQLite schema documentation
│   ├── BOOKING_SYSTEM.md                         # Concurrency locks, 15-min holds & payment webhooks
│   ├── API_DOCUMENTATION.md                      # Complete REST API request/response reference
│   ├── SECURITY.md                               # scrypt hashing, HMAC webhooks & token isolation
│   ├── OWNER_GUIDE.md                            # Operating rooms, fixtures, blackout blocks & stays at /admin
│   ├── DEPLOYMENT.md                             # VPS/container deployment & serverless Postgres notes
│   └── QA_CHECKLIST.md                           # Automated Playwright, API security & Lighthouse test log
├── public/
│   └── images/hotel/                             # 32 photo sets · 188 responsive AVIF + WebP files
└── src/
    ├── app/
    │   ├── page.tsx                              # Server-rendered property snapshot entry
    │   ├── layout.tsx                            # Editorial serif/sans fonts & responsive hero preloads
    │   ├── globals.css                           # Warm limestone & brushed bronze design tokens
    │   ├── admin/page.tsx                        # Authenticated Operations & Content CMS
    │   └── api/                                  # 17 REST route handlers (availability, bookings, webhooks, admin)
    ├── components/
    │   ├── GrandHotelApp.tsx                     # Root client context & modals coordinator
    │   ├── media/ResponsivePhoto.tsx             # AVIF/WebP <picture> with mobile portrait art direction
    │   ├── editorial/
    │   │   ├── HotelEditorialExperience.tsx      # 7-section hospitality showcase & footer ledger
    │   │   ├── RoomGalleryLightbox.tsx           # Fullscreen zoom, pan & touch-swipe viewer
    │   │   └── ReservationLookupModal.tsx        # Token-verified My Stay itinerary lookup & cancel
    │   └── ui/BookingModal.tsx                   # Availability search, hold lock & sandbox payment flow
    ├── db/
    │   ├── schema.sql                            # 25 normalized SQLite DDL tables & indexes
    │   └── seed.ts                               # Idempotent seed data, scrypt admin & stock media links
    ├── lib/                                      # SQLite singleton, booking concurrency, HMAC, auth & photoManifest
    ├── store/HotelContext.tsx                    # UI state & live snapshot synchronization
    └── types/hotel.ts                            # Strict shared domain interfaces
```

---

## Local Setup

Requires **Node.js 22+** (`node:sqlite` native runtime support).

```bash
git clone https://github.com/kausikhussain/grand-estate.git
cd grand-estate
npm install
cp .env.example .env.local   # Review sandbox secrets & Admin CMS login credentials
npm run build
npm run start                # Production server at http://127.0.0.1:3100
```

- **Guest Experience:** `http://127.0.0.1:3100/`
- **Admin Operations CMS:** `http://127.0.0.1:3100/admin`

---

## Verified Quality Benchmarks

Measured after the final production build (see [QA_CHECKLIST.md](docs/QA_CHECKLIST.md) for full details):
- **Lighthouse Desktop:** Performance **`98`** · Accessibility **`100`** · Best Practices **`96`** · SEO **`100`** (`LCP 1.1 s`, `TBT 0 ms`, `CLS 0`).
- **Lighthouse Mobile:** Performance **`85`** · Accessibility **`100`** · Best Practices **`96`** · SEO **`100`** (`FCP 1.1 s`, `TBT 70 ms`, `CLS 0`).
- **Automated Verification:** Zero TypeScript errors, zero WebGL canvases (`canvas_count: 0`), `0` broken images (`56` verified AVIF network loads), zero horizontal overflow across `390px`–`1920px`, deterministic `[201, 409]` concurrency lock under simultaneous room holds, and strict `401`/`403` webhook HMAC and token isolation.

---

## Documentation Index

| Document | Topic |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Next.js App Router boundaries, directory map & SQLite integration |
| [Photography & Media](docs/PHOTOGRAPHY_AND_MEDIA.md) | 32 curated stock sets, AVIF/WebP variants, zoom lightbox & owner swap guide |
| [Data Model](docs/HOTEL_DATA_MODEL.md) | Complete 25-table relational database schema |
| [Booking Engine](docs/BOOKING_SYSTEM.md) | Integer-paise tariffs, 15-min holds, concurrency locks & webhook ledger |
| [REST API Reference](docs/API_DOCUMENTATION.md) | Public reservation endpoints & authenticated Admin CMS APIs |
| [Security Model](docs/SECURITY.md) | Salted `scrypt` authentication, HMAC webhook verification & token isolation |
| [Owner Guide](docs/OWNER_GUIDE.md) | Day-to-day suite, fixture toggle, rate & blackout management via `/admin` |
| [Deployment Guide](docs/DEPLOYMENT.md) | Environment secrets, SQLite persistence & Postgres migration notes |
| [QA Checklist](docs/QA_CHECKLIST.md) | Playwright, security race tests, screenshot audit & Lighthouse scores |
