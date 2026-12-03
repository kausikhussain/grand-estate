# Photography & Responsive Media Pipeline — THE GRAND HOTEL

Every image displayed across **THE GRAND HOTEL** is a **real architectural, interior, or hospitality photograph** stored locally under `public/images/hotel/` and indexed in [`src/lib/photoManifest.ts`](../src/lib/photoManifest.ts). All procedural Three.js scenes, WebGL canvases, and GLB viewers were removed in favor of an editorial photographic showcase.

---

## 1. Honest Provenance & Licensing

Each photo asset entry in `PHOTO_MANIFEST` records:
- `sourceType`: Currently `'stock_reference'` across all 32 curated stock photography sets until authentic property-owned photographs are supplied.
- `isVerifiedPropertyAsset`: `false` while operating with reference stock photography.
- `credit`, `license`, and `sourceUrl`: Exact Wikimedia Commons (`CC0`, `CC BY 4.0`, `CC-BY-SA 4.0`, `CC-BY-SA 3.0`, `CC-BY-SA 2.0`, `Public Domain`) or `Pexels License` attribution exposed transparently in the footer attribution ledger (`Reference Photography Attribution & Provenance`) and inside every fullscreen lightbox slide caption.

All photographs were inspected cleanly prior to optimization to eliminate AI-generated interiors, off-theme subjects, or camera watermarks.

---

## 2. Responsive AVIF & WebP Variant Strategy

Using Python Pillow (`AVIF` + `WEBP` encoders):
- **Landscape frames (`16:9` aspect ratio):** Generated at `[640, 1280, 1920]` widths in both `.avif` and `.webp` (e.g., `hero-dusk-640.avif`, `hero-dusk-1280.avif`, `hero-dusk-1920.avif`).
- **Portrait mobile art-directed frames (`3:4` aspect ratio):** `hero-mobile` (`[640, 1080]`) and `suite-mobile-wood` (`[640, 1080]`) tailored specifically for narrow viewports (`max-width: 767px`).
- **Delivery (`src/components/media/ResponsivePhoto.tsx`):**
  - Renders native `<picture>` with `<source type="image/avif">` first, `<source type="image/webp">` fallback second, and `<img>` fallback.
  - Hero image sets `loading="eager"`, `fetchPriority="high"`, `decoding="sync"`, paired with responsive `<link rel="preload" as="image" imageSrcSet=... imageSizes="100vw">` in [`src/app/layout.tsx`](../src/app/layout.tsx) separated cleanly by `media="(max-width: 767px)"` and `media="(min-width: 768px)"`.
  - Below-the-fold architectural, lobby, suite, culinary, spa, and pool images use `loading="lazy"` and `decoding="async"`.

---

## 3. Fullscreen Gallery, Zoom, Swipe & Dynamic Bathroom Gating

Implemented in [`src/components/editorial/RoomGalleryLightbox.tsx`](../src/components/editorial/RoomGalleryLightbox.tsx) and [`src/components/editorial/HotelEditorialExperience.tsx`](../src/components/editorial/HotelEditorialExperience.tsx):
- **Zoom & Pan:** Zoom controls from `100%` up to `250%` (plus click/drag panning while zoomed).
- **Touch & Keyboard Navigation:** Mobile swipe gestures (`>= 45px` threshold) plus keyboard `ArrowLeft`, `ArrowRight`, `+`, `-`, and `Escape` controls alongside accessible thumbnail switching.
- **Database Bathroom Filtering:** Selecting a shower-only accommodation unit (e.g., `Room 101` with `hasBathtub: false`) dynamically filters bathtub images (`*tub*`) out of that unit's gallery slide list so displayed visuals match physical fixtures in SQLite.

---

## 4. Transitioning to Owner Property Photography

1. Replace the corresponding local files in `public/images/hotel/` (or add new slugs and re-generate `[640, 1280, 1920]` AVIF/WebP variants + `3:4` portrait variants for mobile hero/featured frames).
2. Update [`src/lib/photoManifest.ts`](../src/lib/photoManifest.ts) entries with `sourceType: 'verified_property'`, `isVerifiedPropertyAsset: true`, and official property photographer credits.
3. Update `room_media` / `facility_media` paths and update the disclosure notice (`hotels.demo_disclosure`, `is_demo_property = 0`) via `/admin` (`Property Metadata & Taxes`).
