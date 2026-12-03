export interface PhotoVariantMeta {
  slug: string;
  title: string;
  alt: string;
  orientation: 'landscape' | 'portrait';
  widths: number[];
  aspectRatio: string;
  sourceType: 'stock_reference' | 'verified_property';
  isVerifiedPropertyAsset: boolean;
  credit: string;
  license: string;
  sourceUrl: string;
}

export const PHOTO_MANIFEST: Record<string, PhotoVariantMeta> = {
  "hero-dusk": {
    "slug": "hero-dusk",
    "title": "Twilight Colonnade Arrival",
    "alt": "Warm twilight illumination across the sandstone entrance colonnade and water court.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Entrance_of_Amantaka_luxury_Resort_%26_Hotel_at_blue_hour_in_Luang_Prabang_Laos.jpg"
  },
  "hero-coastal": {
    "slug": "hero-coastal",
    "title": "Coastal Peninsula Architecture",
    "alt": "Cantilevered coastal sanctuary terraced above clear deep-water Mediterranean-style headland coves.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Vadim Indeikin",
    "license": "CC BY-SA 3.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Elounda_Peninsula_All_Suite_Hotel._Agios_Nikolas._Lasithi._Crete._Greece._%D0%98%D1%8E%D0%BB%D1%8C_2013_-_panoramio.jpg"
  },
  "hero-mobile": {
    "slug": "hero-mobile",
    "title": "Evening Poolside Colonnade",
    "alt": "Palm-shaded pool deck and coastal twilight pavilion seen in vertical frame.",
    "orientation": "portrait",
    "widths": [
      640,
      1080
    ],
    "aspectRatio": "3 / 4",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://www.pexels.com/"
  },
  "lobby-atrium": {
    "slug": "lobby-atrium",
    "title": "Grand Marble Reception Gallery",
    "alt": "Double-height marble reception atrium bathed in natural coastal daylight.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Interior_of_the_lobby_coffee_and_drinks_at_The_Fullerton_Bay_Hotel_Singapore.jpg"
  },
  "lobby-evening": {
    "slug": "lobby-evening",
    "title": "Evening Concierge Rotunda",
    "alt": "Polished dark marble columns and warm amber reception light after dusk.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Bob Harvey",
    "license": "CC BY-SA 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hotel_Lobby_-_geograph.org.uk_-_5583621.jpg"
  },
  "courtyard-lounge": {
    "slug": "courtyard-lounge",
    "title": "Courtyard Reading Parlor",
    "alt": "Teak daybeds, timber shutters, and arched doors opening onto tranquil greenery.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Lobby_lounge_of_Amantaka_Suite_Amantaka_luxury_Resort_%26_Hotel_Luang_Prabang_Laos.jpg"
  },
  "suite-superior-bed": {
    "slug": "suite-superior-bed",
    "title": "Superior Sanctuary Chamber",
    "alt": "Tailored modern king chamber with natural timber millwork and window lounging sofa.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Missvain",
    "license": "CC BY 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hotel_room_InterContinental_Los_Angeles_Downtown_-_February_2024_-_Sarah_Stierch_11.jpg"
  },
  "suite-deluxe-bed": {
    "slug": "suite-deluxe-bed",
    "title": "Deluxe Four-Poster Chamber",
    "alt": "Freestanding draped teak four-poster king bed set on quiet limestone floors.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Canopy_bed_of_Amantaka_Suite_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg"
  },
  "suite-executive-bed": {
    "slug": "suite-executive-bed",
    "title": "Executive Corner Suite",
    "alt": "Corner horizon suite pairing warm hardwood walls with an executive sitting zone.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Missvain",
    "license": "CC BY 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hotel_room_InterContinental_Los_Angeles_Downtown_-_February_2024_-_Sarah_Stierch_01.jpg"
  },
  "suite-junior-bed": {
    "slug": "suite-junior-bed",
    "title": "Junior Harbour Suite",
    "alt": "Sunlit harbourfront king bedroom with panoramic bay windows and upholstered window bench.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pan Pacific",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Amber_Suite_Bedroom_(5762600321).jpg"
  },
  "suite-presidential-bed": {
    "slug": "suite-presidential-bed",
    "title": "Presidential Master Bedroom",
    "alt": "Spacious presidential primary bedroom dressed in layered white organic linens.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Alan Light",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:The_Peninisula_Hotel,_Chicago_(6847939328).jpg"
  },
  "suite-presidential-living": {
    "slug": "suite-presidential-living",
    "title": "Presidential Vaulted Salon",
    "alt": "Arched drawing salon with timber beams and generous boucl\u00e9 seating.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://images.pexels.com/photos/38127108/pexels-photo-38127108.jpeg?auto=compress&cs=tinysrgb&w=1920"
  },
  "suite-living-study": {
    "slug": "suite-living-study",
    "title": "Executive Study Lounge",
    "alt": "Warm panelled suite living study and bespoke desk overlooking distant hills.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Matt @ PEK from Taipei, Taiwan",
    "license": "CC BY-SA 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Deluxe_Suite_Living_Room_(5547902622).jpg"
  },
  "suite-terrace-ocean": {
    "slug": "suite-terrace-ocean",
    "title": "Private Oceanfront Balcony",
    "alt": "Private seafront balcony looking out across deep sapphire ocean bays.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Spacekid",
    "license": "CC0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:HRH_Tenerife_Sea_View.jpg"
  },
  "suite-mobile-wood": {
    "slug": "suite-mobile-wood",
    "title": "Vertical Suite Timber Detail",
    "alt": "Architectural vertical composition of fluted timber headboard cove glow.",
    "orientation": "portrait",
    "widths": [
      640,
      1080
    ],
    "aspectRatio": "3 / 4",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://www.pexels.com/"
  },
  "bath-shower-only": {
    "slug": "bath-shower-only",
    "title": "Travertine Rain-Shower Bath",
    "alt": "Monolithic stone vanity with backlit halo mirror and walk-in glass rain shower (no tub).",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://www.pexels.com/"
  },
  "bath-alcove-tub": {
    "slug": "bath-alcove-tub",
    "title": "Marble Soaking Tub & Shower",
    "alt": "Marble bathroom pairing a built-in deep soaking bath with adjacent frameless glass shower.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Missvain",
    "license": "CC BY 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hotel_room_InterContinental_Los_Angeles_Downtown_-_February_2024_-_Sarah_Stierch_07.jpg"
  },
  "bath-freestanding-tub": {
    "slug": "bath-freestanding-tub",
    "title": "Freestanding Soaking Tub",
    "alt": "Freestanding oval limestone bath centered beneath natural casement windows.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bathtub_of_Khan_Pool_Suite_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg"
  },
  "bath-ocean-tub": {
    "slug": "bath-ocean-tub",
    "title": "Coastline View Bathing Suite",
    "alt": "Dual-aspect corner bath suite featuring roll-top tub overlooking coastal horizons.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "John Haxby",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bathroom_in_Burgh_Island_Hotel-17732899242.jpg"
  },
  "bath-double-vanity": {
    "slug": "bath-double-vanity",
    "title": "Double Basin Suite Vanity",
    "alt": "Symmetrical twin hardwood and sculpted basin vanity corridor leading onto veranda light.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bathroom_of_Khan_Pool_Suite_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg"
  },
  "fac-dining-solis": {
    "slug": "fac-dining-solis",
    "title": "Brasserie Solis Dining Hall",
    "alt": "Candlelit culinary dining hall with crisp table linens and ambient chandeliers.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Kleon3",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:2022_Maastricht,_Ch%C3%A2teau_Neercanne_(07).jpg"
  },
  "fac-dining-terrace": {
    "slug": "fac-dining-terrace",
    "title": "Morning Conservatory Dining",
    "alt": "Airy morning conservatory dining pavilion surrounded by garden foliage.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "P1898",
    "license": "CC BY 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Interior_2026-06-15Cabel_Filipino_Heritage_Restaurant_14.jpg"
  },
  "fac-cafe-espresso": {
    "slug": "fac-cafe-espresso",
    "title": "Caf\u00e9 Aurelia Espresso Counter",
    "alt": "Artisanal espresso counter with glass pastry cloches in warm evening light.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://www.pexels.com/"
  },
  "fac-cafe-wood": {
    "slug": "fac-cafe-wood",
    "title": "Patisserie Tea Bar",
    "alt": "Calm minimalist timber coffee bar and patisserie tea alcove.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://www.pexels.com/"
  },
  "fac-salon-prive": {
    "slug": "fac-salon-prive",
    "title": "Salon Priv\u00e9 Dining Room",
    "alt": "Intimate walnut-library 12-seat private dining room for curated tastings.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "jean-louis Zimmermann",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hostellerie_des_Fines_Roches_Salle_de_restaurant.jpg"
  },
  "fac-boardroom": {
    "slug": "fac-boardroom",
    "title": "The Aurelia Boardroom",
    "alt": "Waterfront glass executive boardroom seating fourteen around a bespoke timber table.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Vbccevents",
    "license": "CC BY 3.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Boardroom_Two_small.jpg"
  },
  "fac-infinity-pool": {
    "slug": "fac-infinity-pool",
    "title": "Infinity Pool & Loggia",
    "alt": "Architectural stone loggia opening directly onto a horizon-edge infinity swimming pool.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Michael E. Arth",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Casa_de_Lila_loggia_and_infinity_pool_by_Michael_E._Arth_1994.jpg"
  },
  "fac-pool-coast": {
    "slug": "fac-pool-coast",
    "title": "Coastal Sun Terrace Pool",
    "alt": "Oceanfront cliffside stone infinity pool flanked by teak sun loungers.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Thierry Caro",
    "license": "CC BY-SA 3.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Diana-Dea-Lodge-1.JPG"
  },
  "fac-spa-thermal": {
    "slug": "fac-spa-thermal",
    "title": "Thermal Hydrotherapy Sanctuary",
    "alt": "Vaulted travertine thermal hydrotherapy chamber with serene plunge basin and dual rain showers.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Indoor_pool_and_shower_of_spa_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos_front_view.jpg"
  },
  "fac-spa-plunge": {
    "slug": "fac-spa-plunge",
    "title": "Limestone Vitality Pool",
    "alt": "Candlelit stone relaxation spa pavilion opening to serene thermal waters.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Indoor_pool_and_showers_of_the_spa_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg"
  },
  "fac-gym-skyline": {
    "slug": "fac-gym-skyline",
    "title": "Skyline Performance Studio",
    "alt": "Double-height panoramic skyline movement studio with bespoke fitness equipment.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Pexels Photographer",
    "license": "Pexels Free License",
    "sourceUrl": "https://www.pexels.com/"
  },
  "fac-sunset-terrace": {
    "slug": "fac-sunset-terrace",
    "title": "Sunset Horizon Terrace",
    "alt": "Elevated sunset cocktail terrace lounge overlooking dramatic horizon lights.",
    "orientation": "landscape",
    "widths": [
      640,
      1280,
      1920
    ],
    "aspectRatio": "16 / 9",
    "sourceType": "stock_reference",
    "isVerifiedPropertyAsset": false,
    "credit": "Prayitno / Thank you for (12 millions +) view from Los Angeles, USA",
    "license": "CC BY 2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:SPIRE_73_-_Rooftop_Bar_%26_Lounge_(37388744062).jpg"
  }
};

export function getPhotoMeta(slug: string): PhotoVariantMeta {
  return PHOTO_MANIFEST[slug] || PHOTO_MANIFEST['hero-dusk'];
}
