'use client';

import React from 'react';
import { HotelEditorialExperience } from '@/components/editorial/HotelEditorialExperience';
import { ReservationLookupModal } from '@/components/editorial/ReservationLookupModal';
import { RoomGalleryLightbox } from '@/components/editorial/RoomGalleryLightbox';
import { BookingModal } from '@/components/ui/BookingModal';
import { HotelProvider } from '@/store/HotelContext';
import type { PropertySnapshot } from '@/types/hotel';

export function GrandHotelApp({ initialSnapshot }: { initialSnapshot: PropertySnapshot }) {
  return (
    <HotelProvider initialSnapshot={initialSnapshot}>
      <HotelEditorialExperience />
      <RoomGalleryLightbox />
      <ReservationLookupModal />
      <BookingModal />
    </HotelProvider>
  );
}
