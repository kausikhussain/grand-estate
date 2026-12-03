'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Menu,
  X,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Bath,
  BedDouble,
  Check,
  MapPin,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { ResponsivePhoto, slugFromMediaUrl } from '@/components/media/ResponsivePhoto';
import { addDays, formatMoney } from '@/lib/format';
import { PHOTO_MANIFEST } from '@/lib/photoManifest';
import { useHotel, type LightboxSlide } from '@/store/HotelContext';
import type { FacilityRecord, RoomCategoryRecord, RoomRecord } from '@/types/hotel';

function RoomEditorialCard({
  category,
  rooms,
  currency,
  reverseLayout,
}: {
  category: RoomCategoryRecord;
  rooms: RoomRecord[];
  currency: string;
  reverseLayout: boolean;
}) {
  const { openBookingModal, openLightbox } = useHotel();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id || '');
  const [slideIdx, setSlideIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];

  // Dynamically align photos with the selected room's true database bathroom state
  const slides: LightboxSlide[] = category.media
    .filter((m) => {
      if (!activeRoom?.bathroom.hasBathtub && m.imageUrl.includes('tub')) return false;
      return true;
    })
    .map((m) => ({
      slug: slugFromMediaUrl(m.imageUrl),
      title: m.title,
      caption: m.caption,
      zone: m.zone,
    }));

  const safeIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIdx] || slides[0];

  useEffect(() => {
    setSlideIdx(0);
  }, [selectedRoomId]);

  return (
    <article
      aria-labelledby={`cat-heading-${category.slug}`}
      className="grid items-start gap-8 border-t border-[#DED6C7] pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-16"
    >
      {/* Editorial Photo Frame with Inline Swipe + Fullscreen Lightbox Trigger */}
      <div className={`min-w-0 lg:col-span-7 ${reverseLayout ? 'lg:order-2' : ''}`}>
        <div
          className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#E6DFD3]"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null || slides.length <= 1) return;
            const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
            if (dx > 40) setSlideIdx((safeIdx - 1 + slides.length) % slides.length);
            else if (dx < -40) setSlideIdx((safeIdx + 1) % slides.length);
            setTouchStartX(null);
          }}
        >
          {currentSlide && (
            <ResponsivePhoto
              slug={currentSlide.slug}
              mobileSlug={category.slug === 'superior-courtyard-king' && safeIdx === 0 ? 'suite-mobile-wood' : undefined}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
            />
          )}

          {/* Subtle Gallery Controls */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

          <button
            type="button"
            onClick={() => openLightbox(category.name, slides, safeIdx)}
            className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-[#141210]/85 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[#FAF7F2] uppercase backdrop-blur-sm transition hover:bg-[#141210]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fullscreen · Zoom ({slides.length})</span>
            <span className="sr-only"> for {category.name}</span>
          </button>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setSlideIdx((safeIdx - 1 + slides.length) % slides.length)}
                aria-label="Previous room angle"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#141210]/70 p-2 text-white backdrop-blur-sm transition hover:bg-[#141210]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((safeIdx + 1) % slides.length)}
                aria-label="Next room angle"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#141210]/70 p-2 text-white backdrop-blur-sm transition hover:bg-[#141210]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <div className="absolute bottom-4 left-4 hidden sm:block text-left text-[#F7F4EE]">
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#EDE6DA]">Reference Stock Photography</p>
            <p className="text-xs font-medium">{currentSlide?.title}</p>
          </div>
        </div>

        {/* Thumb Strip */}
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {slides.map((s, idx) => (
            <button
              key={`${s.slug}-${idx}`}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`View ${s.title}`}
              className={`relative h-16 w-28 shrink-0 overflow-hidden rounded border transition ${
                idx === safeIdx ? 'border-[#6B4E23] ring-1 ring-[#6B4E23]' : 'border-[#D8CFC0] opacity-75 hover:opacity-100'
              }`}
            >
              <ResponsivePhoto slug={s.slug} sizes="140px" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Suite Editorial Copy & Live DB Specifications */}
      <div className={`min-w-0 lg:col-span-5 ${reverseLayout ? 'lg:order-1' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-[0.22em] text-[#6B4E23] uppercase">
          <span>
            Tier 0{category.tierRank} · {category.areaSqm} m²
          </span>
          <span>From {formatMoney(category.nightlyRatePaise, currency)} / night</span>
        </div>

        <h3 id={`cat-heading-${category.slug}`} className="mt-2 font-serif text-3xl text-[#1E1A16] sm:text-4xl">
          {category.name}
        </h3>
        <p className="mt-1.5 font-serif text-lg italic text-[#524A42]">{category.tagline}</p>
        <p className="mt-4 text-sm leading-relaxed text-[#3C3630]">{category.description}</p>

        {/* Key Architecture & Bathroom Fixtures Specification Ledger */}
        <dl className="mt-6 space-y-2.5 border-y border-[#E3DCCE] py-4 text-xs text-[#3C3630]">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="flex items-center gap-1.5 text-[#595047]">
              <BedDouble className="h-3.5 w-3.5 text-[#6B4E23]" aria-hidden="true" /> Bedding &amp; Occupancy
            </dt>
            <dd className="font-medium sm:text-right">
              {category.bedConfig} · Up to {category.maxOccupancy} guests
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-[#595047]">Outlook &amp; Wing</dt>
            <dd className="font-medium sm:text-right">{activeRoom ? activeRoom.viewOrientation : category.viewType}</dd>
          </div>
          {activeRoom && (
            <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="flex items-center gap-1.5 text-[#595047]">
                <Bath className="h-3.5 w-3.5 text-[#6B4E23]" aria-hidden="true" /> Bath Fixtures (Unit {activeRoom.roomNumber})
              </dt>
              <dd className="font-medium sm:text-right">
                {activeRoom.bathroom.stoneFinish} ·{' '}
                {activeRoom.bathroom.hasBathtub ? 'Rain Shower & Soaking Tub' : 'Walk-in Rain Shower Only'}
              </dd>
            </div>
          )}
        </dl>

        {/* Suite Floor Units Selector (Live Synced with /admin) */}
        <div className="mt-5">
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#595047] uppercase">
            Inspect Residence Unit ({rooms.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {rooms.map((rm) => (
              <button
                key={rm.id}
                type="button"
                onClick={() => setSelectedRoomId(rm.id)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  activeRoom?.id === rm.id
                    ? 'border-[#1E1A16] bg-[#1E1A16] font-medium text-[#F7F4EE]'
                    : 'border-[#D5CCBC] bg-white text-[#3C3630] hover:border-[#6B4E23]'
                }`}
              >
                Room {rm.roomNumber} · L0{rm.floorNumber}
                {rm.status !== 'AVAILABLE' ? ` (${rm.status})` : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Amenities */}
        <ul className="mt-5 grid grid-cols-1 gap-1.5 text-xs text-[#463F38] sm:grid-cols-2">
          {category.amenities.slice(0, 4).map((am) => (
            <li key={am.id} className="flex items-start gap-1.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B4E23]" aria-hidden="true" />
              <span>{am.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              openBookingModal({
                roomId: activeRoom?.id,
                categorySlug: category.slug,
              })
            }
            className="inline-flex items-center gap-2 rounded-full bg-[#1E1A16] px-6 py-2.5 text-xs font-medium tracking-[0.18em] text-[#F7F4EE] uppercase transition hover:bg-[#3A322A]"
          >
            Reserve {activeRoom ? `Room ${activeRoom.roomNumber}` : category.name}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => openLightbox(category.name, slides, safeIdx)}
            className="rounded-full border border-[#6B4E23]/55 px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-[#4B3719] uppercase transition hover:border-[#1E1A16] hover:text-[#1E1A16]"
          >
            Inspect Gallery
          </button>
        </div>
      </div>
    </article>
  );
}

function FacilityEditorialCard({
  facility,
  darkTheme,
}: {
  facility: FacilityRecord;
  darkTheme: boolean;
}) {
  const { openLightbox } = useHotel();

  const slides: LightboxSlide[] = facility.media.map((m) => ({
    slug: slugFromMediaUrl(m.imageUrl),
    title: m.title,
    caption: facility.description,
  }));

  const primarySlug = slides[0]?.slug || 'hero-dusk';

  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#2A2520]">
        <ResponsivePhoto
          slug={primarySlug}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <button
          type="button"
          onClick={() => openLightbox(facility.name, slides, 0)}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[#141210]/85 px-3 py-1 text-[10px] font-medium tracking-wider text-[#FAF7F2] uppercase backdrop-blur-sm hover:bg-[#141210]"
        >
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          <span>Gallery</span>
          <span className="sr-only"> — {facility.name}</span>
        </button>
      </div>

      <div className="mt-4 flex-1">
        <div
          className={`flex items-center justify-between text-[11px] font-medium tracking-[0.2em] uppercase ${
            darkTheme ? 'text-[#E3C68A]' : 'text-[#6B4E23]'
          }`}
        >
          <span>
            Level {String(facility.floorNumber).padStart(2, '0')} · {facility.category}
          </span>
          {facility.reservationRequired && <span>Advance Booking Advised</span>}
        </div>

        <h3 className={`mt-1.5 font-serif text-2xl ${darkTheme ? 'text-[#FAF7F2]' : 'text-[#1E1A16]'}`}>
          {facility.name}
        </h3>

        <p className={`mt-2 text-sm leading-relaxed ${darkTheme ? 'text-[#CFC7BB]' : 'text-[#463F38]'}`}>
          {facility.description}
        </p>

        <div className={`mt-4 space-y-1 text-xs ${darkTheme ? 'text-[#C2B8AC]' : 'text-[#524A42]'}`}>
          {facility.hours.map((h, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <Clock className={`h-3.5 w-3.5 shrink-0 ${darkTheme ? 'text-[#E3C68A]' : 'text-[#6B4E23]'}`} aria-hidden="true" />
              <span>
                {h.dayRange}: {h.openTime} – {h.closeTime} {h.notes ? `(${h.notes})` : ''}
              </span>
            </div>
          ))}
          <p className="pt-0.5 text-[11px]">{facility.usageRestrictions}</p>
        </div>
      </div>
    </article>
  );
}

export function HotelEditorialExperience() {
  const { snapshot, openBookingModal, openLightbox, setLookupModalOpen } = useHotel();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tomorrow = addDays(new Date().toISOString().slice(0, 10), 2);
  const twoNightsOut = addDays(tomorrow, 2);
  const [heroIn, setHeroIn] = useState(tomorrow);
  const [heroOut, setHeroOut] = useState(twoNightsOut);
  const [heroAdults, setHeroAdults] = useState(2);

  const [tierFilter, setTierFilter] = useState<string>('all');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 55);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const reception = snapshot.facilities.find((f) => f.slug === 'grand-reception');
  const culinaryVenues = snapshot.facilities.filter((f) => f.floorNumber === 5);
  const wellnessVenues = snapshot.facilities.filter((f) => f.floorNumber === 6);

  const filteredCategories =
    tierFilter === 'all' ? snapshot.categories : snapshot.categories.filter((c) => c.slug === tierFilter);

  const uniqueCredits = Object.values(PHOTO_MANIFEST);

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1E1A16]">
      {/* ==================== STICKY EDITORIAL HEADER ==================== */}
      <header
        className={`fixed top-0 right-0 left-0 z-30 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[#DED6C7] bg-[#F7F4EE]/95 text-[#1E1A16] backdrop-blur-md'
            : 'bg-gradient-to-b from-black/65 via-black/30 to-transparent text-[#FAF7F2]'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <a href="#top" className="shrink-0 text-left">
            <div className="font-serif text-lg tracking-[0.18em] sm:text-xl whitespace-nowrap">
              {snapshot.hotel.name}
            </div>
            <div
              className={`text-[9px] tracking-[0.26em] uppercase ${
                scrolled ? 'text-[#6B4E23]' : 'text-[#F2DEC0]'
              }`}
            >
              Malabar Headland · Mumbai
            </div>
          </a>

          <nav aria-label="Primary hotel navigation" className="hidden lg:flex items-center gap-7 text-xs tracking-[0.18em] uppercase">
            <a href="#sanctuary" className="hover:opacity-70 transition">
              Architecture
            </a>
            <a href="#lobby" className="hover:opacity-70 transition">
              Arrival
            </a>
            <a href="#residences" className="hover:opacity-70 transition">
              Residences
            </a>
            <a href="#culinary" className="hover:opacity-70 transition">
              Culinary
            </a>
            <a href="#wellness" className="hover:opacity-70 transition">
              Spa &amp; Pool
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setLookupModalOpen(true)}
              className="hidden sm:inline-block text-[11px] font-medium tracking-[0.18em] uppercase hover:opacity-75"
            >
              My Stay
            </button>
            <Link
              href="/admin"
              className="hidden xl:inline-block text-[11px] font-medium tracking-[0.18em] uppercase opacity-80 hover:opacity-100"
            >
              Admin
            </Link>
            <button
              type="button"
              onClick={() =>
                openBookingModal({
                  checkIn: heroIn,
                  checkOut: heroOut,
                  adults: heroAdults,
                })
              }
              className={`rounded-full px-5 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition ${
                scrolled
                  ? 'bg-[#1E1A16] text-[#F7F4EE] hover:bg-[#3A322A]'
                  : 'bg-[#F7F4EE] text-[#1E1A16] hover:bg-[#EAE2D3]'
              }`}
            >
              Reserve
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open navigation menu"
              className="inline-flex lg:hidden rounded-full border border-current/25 p-2"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Full-Width Dropdown Sheet */}
        {mobileMenuOpen && (
          <div className="border-t border-[#DED6C7] bg-[#F7F4EE] px-6 py-6 text-[#1E1A16] lg:hidden">
            <nav className="flex flex-col space-y-4 text-sm tracking-[0.18em] uppercase">
              {[
                ['#sanctuary', 'Architecture & Overview'],
                ['#lobby', 'Arrival & Reception'],
                ['#residences', 'Residences & Baths'],
                ['#culinary', 'Dining & Boardroom'],
                ['#wellness', 'Infinity Pool & Spa'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border-b border-[#E5DEC9] pb-2"
                >
                  {label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLookupModalOpen(true);
                }}
                className="border-b border-[#E5DEC9] pb-2 text-left uppercase"
              >
                Retrieve My Stay
              </button>
              <Link href="/admin" className="text-xs text-[#524A42]">
                Operations Admin CMS
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main id="top">
        {/* ==================== SECTION 1: FULL-SCREEN HERO ARCHITECTURE ==================== */}
        <section className="relative flex min-h-[92vh] sm:min-h-screen flex-col justify-end overflow-hidden bg-[#141210] text-[#FAF7F2]">
          <div className="absolute inset-0">
            <ResponsivePhoto
              slug="hero-dusk"
              mobileSlug="hero-mobile"
              sizes="100vw"
              priority
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12100E]/92 via-[#12100E]/50 to-[#12100E]/68 sm:via-[#12100E]/35 sm:to-[#12100E]/45" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-28 pb-10 sm:px-8 sm:pb-14">
            <div className="max-w-3xl">
              <p className="text-[11px] font-medium tracking-[0.32em] text-[#F2DEC0] uppercase">
                {snapshot.hotel.subtitle} · {snapshot.hotel.city}
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-[1.08] tracking-[-0.015em] text-[#FAF7F2] sm:text-6xl lg:text-7xl">
                {snapshot.hotel.tagline}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EDE6DA] sm:text-base">
                {snapshot.hotel.description}
              </p>
            </div>

            {/* Integrated Availability Bar -> Connects directly to real SQLite booking engine */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                openBookingModal({
                  checkIn: heroIn,
                  checkOut: heroOut,
                  adults: heroAdults,
                });
              }}
              aria-label="Check suite availability"
              className="mt-8 grid gap-3 rounded-xl border border-white/20 bg-[#141210]/90 sm:bg-[#141210]/80 p-4 sm:backdrop-blur-md sm:grid-cols-4 lg:max-w-4xl"
            >
              <div>
                <label htmlFor="hero-checkin" className="block text-[10px] tracking-[0.2em] text-[#D4B475] uppercase">
                  Arrival
                </label>
                <input
                  id="hero-checkin"
                  type="date"
                  value={heroIn}
                  onChange={(e) => setHeroIn(e.target.value)}
                  className="mt-1 w-full bg-transparent text-xs text-white border-b border-white/25 pb-1 focus:border-[#D4B475] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hero-checkout" className="block text-[10px] tracking-[0.2em] text-[#D4B475] uppercase">
                  Departure
                </label>
                <input
                  id="hero-checkout"
                  type="date"
                  value={heroOut}
                  onChange={(e) => setHeroOut(e.target.value)}
                  className="mt-1 w-full bg-transparent text-xs text-white border-b border-white/25 pb-1 focus:border-[#D4B475] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hero-adults" className="block text-[10px] tracking-[0.2em] text-[#D4B475] uppercase">
                  Guests
                </label>
                <select
                  id="hero-adults"
                  value={heroAdults}
                  onChange={(e) => setHeroAdults(Number(e.target.value))}
                  className="mt-1 w-full bg-[#1E1A16] text-xs text-white rounded px-2 py-1 border border-white/20"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} Adult{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D4B475] py-2.5 text-xs font-semibold tracking-[0.18em] text-[#141210] uppercase transition hover:bg-[#E7C98A]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Check Availability
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* ==================== SECTION 2: ARCHITECTURE & HONEST DISCLOSURE ==================== */}
        <section id="sanctuary" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="min-w-0 lg:col-span-7">
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#6B4E23] uppercase">
                01 · The Coastal Sanctuary
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-[#1E1A16] sm:text-5xl">
                Crafted in Honed Limestone, Smoked Walnut, and Coastal Horizon
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#463F38]">
                Spanning {snapshot.floors.length} architectural levels from the Arrival Atrium (Level G) through private
                oceanfront residences (Levels L01–L04), culinary salons (Level L05), and the open-air sky sanctuary
                (Level L06), housing {snapshot.rooms.length} distinct accommodations across {snapshot.categories.length}{' '}
                room tiers.
              </p>
            </div>
          </div>

          {/* Transparent Property Concept & Stock Reference Notice */}
          <div className="mt-10 rounded-xl border border-[#DFD6C7] bg-white/85 p-5 text-xs leading-relaxed text-[#463F38]">
            {(() => {
              const splitIdx = snapshot.hotel.demoDisclosure.indexOf(':');
              if (splitIdx > 0 && splitIdx < 90) {
                return (
                  <>
                    <strong className="font-semibold text-[#1E1A16]">
                      {snapshot.hotel.demoDisclosure.slice(0, splitIdx + 1)}
                    </strong>
                    {snapshot.hotel.demoDisclosure.slice(splitIdx + 1)}
                  </>
                );
              }
              return snapshot.hotel.demoDisclosure;
            })()}
          </div>

          {/* Diptych Architecture Showcase */}
          <div className="mt-12 grid gap-8 md:grid-cols-12">
            <figure className="min-w-0 md:col-span-7">
              <div
                onClick={() =>
                  openLightbox(
                    'Coastal Sanctuary Architecture',
                    [
                      { slug: 'hero-coastal', title: 'Coastal Headland Silhouette', caption: PHOTO_MANIFEST['hero-coastal'].alt },
                      { slug: 'hero-dusk', title: 'Dusk Arrival Colonnade', caption: PHOTO_MANIFEST['hero-dusk'].alt },
                      { slug: 'courtyard-lounge', title: 'Courtyard Reading Veranda', caption: PHOTO_MANIFEST['courtyard-lounge'].alt },
                    ],
                    0
                  )
                }
                className="group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-lg bg-[#E6DFD3]"
              >
                <ResponsivePhoto
                  slug="hero-coastal"
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </div>
              <figcaption className="mt-2.5 flex justify-between text-xs text-[#524A42]">
                <span>Headland Peninsula Configuration</span>
                <span>Reference Stock Photography</span>
              </figcaption>
            </figure>

            <figure className="min-w-0 md:col-span-5 flex flex-col justify-between">
              <div
                onClick={() =>
                  openLightbox(
                    'Coastal Sanctuary Architecture',
                    [
                      { slug: 'courtyard-lounge', title: 'Courtyard Reading Veranda', caption: PHOTO_MANIFEST['courtyard-lounge'].alt },
                      { slug: 'hero-coastal', title: 'Coastal Headland Silhouette', caption: PHOTO_MANIFEST['hero-coastal'].alt },
                    ],
                    0
                  )
                }
                className="group relative aspect-[16/10] md:aspect-[4/3] cursor-pointer overflow-hidden rounded-lg bg-[#E6DFD3]"
              >
                <ResponsivePhoto
                  slug="courtyard-lounge"
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </div>
              <figcaption className="mt-2.5 flex justify-between text-xs text-[#524A42]">
                <span>Garden Lounge &amp; Timber Shutters</span>
                <span>{snapshot.hotel.checkInTime} Check-in · {snapshot.hotel.checkOutTime} Check-out</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ==================== SECTION 3: LOBBY & ARRIVAL ==================== */}
        {reception && (
          <section id="lobby" className="border-y border-[#DFD6C7] bg-[#EFEAE0] py-20 sm:py-28">
            <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
              <div className="min-w-0 lg:col-span-5">
                <p className="text-[11px] font-medium tracking-[0.26em] text-[#6B4E23] uppercase">
                  02 · Arrival Experience · Level G
                </p>
                <h2 className="mt-3 font-serif text-4xl text-[#1E1A16] sm:text-5xl">{reception.name}</h2>
                <p className="mt-4 text-sm leading-relaxed text-[#463F38]">{reception.description}</p>
                <ul className="mt-6 space-y-2 border-t border-[#D8CFC0] pt-5 text-xs text-[#3C3630]">
                  {reception.services.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#6B4E23]" aria-hidden="true" />
                      {s}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() =>
                    openLightbox(
                      reception.name,
                      reception.media.map((m) => ({
                        slug: slugFromMediaUrl(m.imageUrl),
                        title: m.title,
                        caption: reception.description,
                      })),
                      0
                    )
                  }
                  className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#1E1A16] px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase transition hover:bg-[#1E1A16] hover:text-[#F7F4EE]"
                >
                  Explore Lobby Gallery
                </button>
              </div>

              <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-7">
                {reception.media.map((m, idx) => (
                  <div
                    key={m.id}
                    onClick={() =>
                      openLightbox(
                        reception.name,
                        reception.media.map((item) => ({
                          slug: slugFromMediaUrl(item.imageUrl),
                          title: item.title,
                          caption: reception.description,
                        })),
                        idx
                      )
                    }
                    className="group relative aspect-[16/11] cursor-pointer overflow-hidden rounded-lg bg-[#D8D0C3]"
                  >
                    <ResponsivePhoto
                      slug={slugFromMediaUrl(m.imageUrl)}
                      sizes="(max-width: 768px) 100vw, 35vw"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== SECTION 4: RESIDENCES & CONNECTED BATHROOMS ==================== */}
        <section id="residences" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#6B4E23] uppercase">
                03 · Private Suites &amp; Guestrooms
              </p>
              <h2 className="mt-2 font-serif text-4xl text-[#1E1A16] sm:text-5xl">
                Five Architectural Categories
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTierFilter('all')}
                className={`rounded-full border px-4 py-1.5 text-xs transition ${
                  tierFilter === 'all'
                    ? 'border-[#1E1A16] bg-[#1E1A16] text-[#F7F4EE]'
                    : 'border-[#D5CCBC] bg-white text-[#3C3630] hover:border-[#6B4E23]'
                }`}
              >
                All Categories ({snapshot.categories.length})
              </button>
              {snapshot.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTierFilter(cat.slug)}
                  className={`rounded-full border px-4 py-1.5 text-xs transition ${
                    tierFilter === cat.slug
                      ? 'border-[#1E1A16] bg-[#1E1A16] text-[#F7F4EE]'
                      : 'border-[#D5CCBC] bg-white text-[#3C3630] hover:border-[#6B4E23]'
                  }`}
                >
                  {cat.name.split(' ')[0]} {cat.name.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 space-y-16">
            {filteredCategories.map((cat, idx) => (
              <RoomEditorialCard
                key={cat.id}
                category={cat}
                rooms={snapshot.rooms.filter((r) => r.categoryId === cat.id)}
                currency={snapshot.hotel.currency}
                reverseLayout={idx % 2 === 1}
              />
            ))}
          </div>

          {/* Floor-by-Floor Architectural Directory (Honest Editorial Elevation Overview) */}
          <div className="mt-20 rounded-2xl border border-[#DFD6C7] bg-white p-6 sm:p-10">
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#6B4E23] uppercase">
              Property Elevation Directory
            </p>
            <h3 className="mt-1 font-serif text-2xl text-[#1E1A16] sm:text-3xl">Seven Levels at Malabar Headland</h3>
            <div className="mt-6 divide-y divide-[#EDE6DA]">
              {snapshot.floors.map((fl) => {
                const flRooms = snapshot.rooms.filter((r) => r.floorNumber === fl.floorNumber);
                const flFacs = snapshot.facilities.filter((f) => f.floorNumber === fl.floorNumber);
                return (
                  <div key={fl.id} className="grid gap-3 py-4 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-2 font-mono text-xs font-semibold text-[#6B4E23]">
                      LEVEL {fl.code}
                    </div>
                    <div className="sm:col-span-5">
                      <div className="font-serif text-lg text-[#1E1A16]">{fl.name}</div>
                      <div className="text-xs text-[#524A42]">{fl.category}</div>
                    </div>
                    <div className="sm:col-span-5 text-xs text-[#3C3630]">
                      {flRooms.length > 0 && (
                        <span>Accommodations: {flRooms.map((r) => `Room ${r.roomNumber}`).join(' · ')}</span>
                      )}
                      {flFacs.length > 0 && <span>Venues: {flFacs.map((f) => f.name).join(' · ')}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== SECTION 5: CULINARY PAVILIONS & BOARDROOM (DARK SANCTUARY) ==================== */}
        <section id="culinary" className="bg-[#161310] py-20 text-[#F5EFE6] sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B475] uppercase">
                04 · Gastronomy &amp; Executive Gathering · Level 05
              </p>
              <h2 className="mt-3 font-serif text-4xl text-[#FAF7F2] sm:text-5xl">
                Brasserie Solis, Patisserie Salon &amp; Private Gatherings
              </h2>
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-2">
              {culinaryVenues.map((fac) => (
                <FacilityEditorialCard key={fac.id} facility={fac} darkTheme />
              ))}
            </div>
          </div>
        </section>

        {/* ==================== SECTION 6: INFINITY POOL, SPA & WELLNESS ==================== */}
        <section id="wellness" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#6B4E23] uppercase">
              05 · Sky Pool, Thermal Spa &amp; Rooftop · Level 06
            </p>
            <h2 className="mt-3 font-serif text-4xl text-[#1E1A16] sm:text-5xl">
              Infinity Horizon Waters &amp; Restorative Rituals
            </h2>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {wellnessVenues.map((fac) => (
              <FacilityEditorialCard key={fac.id} facility={fac} darkTheme={false} />
            ))}
          </div>
        </section>
      </main>

      {/* ==================== SECTION 7: EDITORIAL FOOTER & HONEST CREDITS ==================== */}
      <footer className="border-t border-[#2E2924] bg-[#141210] py-16 text-[#DED6C7]">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="font-serif text-2xl tracking-[0.16em] text-[#FAF7F2]">{snapshot.hotel.name}</div>
              <p className="mt-2 flex items-start gap-2 text-xs text-[#A89E91]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4B475]" />
                <span>
                  {snapshot.hotel.addressLine}, {snapshot.hotel.city}, {snapshot.hotel.country}
                </span>
              </p>
              <p className="mt-2 text-xs text-[#A89E91]">
                Concierge: {snapshot.hotel.contactEmail} · {snapshot.hotel.contactPhone}
              </p>
              <p className="mt-2 text-xs text-[#A89E91]">
                Check-In: {snapshot.hotel.checkInTime} · Check-Out: {snapshot.hotel.checkOutTime}
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs">
              <p className="text-[10px] tracking-[0.24em] text-[#D4B475] uppercase">Guest Services</p>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="block text-left text-[#FAF7F2] hover:text-[#D4B475]"
              >
                New Suite Reservation →
              </button>
              <button
                type="button"
                onClick={() => setLookupModalOpen(true)}
                className="block text-left text-[#FAF7F2] hover:text-[#D4B475]"
              >
                Retrieve Existing Itinerary →
              </button>
              <Link href="/admin" className="block text-[#A89E91] hover:text-[#FAF7F2]">
                Hotel Operations &amp; Rates CMS (/admin) →
              </Link>
            </div>

            <div className="md:col-span-3 text-xs text-[#A89E91]">
              <p className="text-[10px] tracking-[0.24em] text-[#D4B475] uppercase">Integrity &amp; Transparency</p>
              <p className="mt-2 leading-relaxed">
                Zero fabricated reviews, ratings, or synthetic availability. Room counts, prices, and booking conflicts are
                validated transactionally in SQLite.
              </p>
            </div>
          </div>

          {/* Photography Attribution & Provenance Ledger */}
          <details className="mt-12 border-t border-white/10 pt-6 text-xs text-[#BFB6AA]">
            <summary className="cursor-pointer font-medium tracking-wider text-[#E3C68A] uppercase">
              Reference Photography Attribution &amp; Provenance ({uniqueCredits.length} Verified Stock Assets)
            </summary>
            <p className="mt-2 text-[11px]">
              Until verified owner architectural photography is supplied for production launch, the imagery below is licensed
              stock architectural and hospitality photography (classified as stock reference media).
            </p>
            <div className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3 text-[11px]">
              {uniqueCredits.map((c) => (
                <div key={c.slug} className="truncate">
                  <span className="text-[#DED6C7]">{c.title}</span> — {c.credit} ({c.license})
                </div>
              ))}
            </div>
          </details>
        </div>
      </footer>
    </div>
  );
}
