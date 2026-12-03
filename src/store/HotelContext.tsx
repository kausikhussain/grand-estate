'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PropertySnapshot } from '@/types/hotel';

export interface LightboxSlide {
  slug: string;
  title: string;
  caption: string;
  zone?: string;
}

export interface LightboxState {
  open: boolean;
  heading: string;
  slides: LightboxSlide[];
  index: number;
}

interface BookingPrefill {
  roomId?: string | null;
  categorySlug?: string | null;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
}

interface HotelContextValue {
  snapshot: PropertySnapshot;
  refreshSnapshot: () => Promise<void>;
  bookingModalOpen: boolean;
  bookingPrefill: BookingPrefill;
  openBookingModal: (opts?: BookingPrefill) => void;
  closeBookingModal: () => void;
  lookupModalOpen: boolean;
  setLookupModalOpen: (v: boolean) => void;
  lightbox: LightboxState | null;
  openLightbox: (heading: string, slides: LightboxSlide[], startIndex?: number) => void;
  closeLightbox: () => void;
  setLightboxIndex: (index: number) => void;
  reducedMotion: boolean;
}

const HotelContext = createContext<HotelContextValue | null>(null);

export function HotelProvider({
  initialSnapshot,
  children,
}: {
  initialSnapshot: PropertySnapshot;
  children: React.ReactNode;
}) {
  const [snapshot, setSnapshot] = useState<PropertySnapshot>(initialSnapshot);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});
  const [lookupModalOpen, setLookupModalOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const refreshSnapshot = useCallback(async () => {
    try {
      const res = await fetch('/api/property', { cache: 'no-store' });
      if (res.ok) {
        const next = (await res.json()) as PropertySnapshot;
        setSnapshot(next);
      }
    } catch {
      // Preserve last loaded snapshot on transient error
    }
  }, []);

  const openBookingModal = useCallback((opts?: BookingPrefill) => {
    setBookingPrefill(opts ?? {});
    setBookingModalOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setBookingModalOpen(false);
  }, []);

  const openLightbox = useCallback((heading: string, slides: LightboxSlide[], startIndex = 0) => {
    if (!slides.length) return;
    setLightbox({
      open: true,
      heading,
      slides,
      index: Math.max(0, Math.min(slides.length - 1, startIndex)),
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  const setLightboxIndex = useCallback((index: number) => {
    setLightbox((prev) => {
      if (!prev || !prev.slides.length) return prev;
      const wrapped = (index + prev.slides.length) % prev.slides.length;
      return { ...prev, index: wrapped };
    });
  }, []);

  return (
    <HotelContext.Provider
      value={{
        snapshot,
        refreshSnapshot,
        bookingModalOpen,
        bookingPrefill,
        openBookingModal,
        closeBookingModal,
        lookupModalOpen,
        setLookupModalOpen,
        lightbox,
        openLightbox,
        closeLightbox,
        setLightboxIndex,
        reducedMotion,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used inside HotelProvider');
  return ctx;
}
