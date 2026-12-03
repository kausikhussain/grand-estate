export type LightingMode = 'day' | 'sunset' | 'night';

export type ExplorationMode =
  | 'guided'
  | 'free'
  | 'floors'
  | 'room'
  | 'floorplan';

export type LayoutArchetype =
  | 'superior'
  | 'deluxe'
  | 'executive'
  | 'junior_suite'
  | 'presidential_suite';

export interface CameraPreset {
  id: string;
  label: string;
  zone: 'entrance' | 'bedroom' | 'living' | 'bathroom' | 'vanity' | 'shower' | 'bathtub' | 'balcony' | 'window';
  position: [number, number, number];
  target: [number, number, number];
}

export interface InteractiveRoomObject {
  id: string;
  label: string;
  zone: string;
  material: string;
  dimensions: string;
  description: string;
  position: [number, number, number];
}

export interface HotelConfig {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  tagline: string;
  description: string;
  isDemoProperty: boolean;
  demoDisclosure: string;
  addressLine: string;
  city: string;
  country: string;
  currency: string;
  taxBps: number;
  serviceFeePaise: number;
  checkInTime: string;
  checkOutTime: string;
  contactEmail: string;
  contactPhone: string;
}

export interface FloorRecord {
  id: string;
  floorNumber: number;
  code: string;
  name: string;
  category: string;
  description: string;
  elevationY: number;
  slabHeight: number;
  isPublic: boolean;
  corridorLength: number;
  corridorWidth: number;
  plan: {
    viewBox: string;
    corridorBounds: { x: number; y: number; w: number; h: number };
    elevators: Array<{ id: string; label: string; x: number; y: number; w: number; h: number }>;
    staircases: Array<{ id: string; label: string; x: number; y: number; w: number; h: number }>;
    exits: Array<{ id: string; label: string; x: number; y: number }>;
    zones: Array<{ id: string; label: string; type: string; x: number; y: number; w: number; h: number }>;
  } | null;
}

export interface BathroomSpec {
  id: string;
  stoneFinish: string;
  hasWalkInShower: boolean;
  hasBathtub: boolean;
  hasDoubleVanity: boolean;
  vanityDescription: string;
  showerDescription: string;
  bathtubDescription: string | null;
  fixturesFinish: string;
}

export interface RoomCategoryRecord {
  id: string;
  slug: string;
  name: string;
  tierRank: number;
  tagline: string;
  description: string;
  areaSqm: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedConfig: string;
  viewType: string;
  hasBalcony: boolean;
  hasLivingArea: boolean;
  hasDiningArea: boolean;
  hasWorkspace: boolean;
  cancellationPolicy: string;
  layoutArchetype: LayoutArchetype;
  nightlyRatePaise: number;
  ratePlanId: string;
  ratePlanName: string;
  breakfastIncluded: boolean;
  glbUrl: string | null;
  cameraPresets: CameraPreset[];
  interactiveObjects: InteractiveRoomObject[];
  amenities: Array<{ id: string; code: string; label: string; detail: string; zone: string }>;
  media: Array<{ id: string; zone: string; title: string; caption: string; imageUrl: string; isIllustrativeRender: boolean }>;
}

export interface RoomRecord {
  id: string;
  floorId: string;
  floorNumber: number;
  categoryId: string;
  roomNumber: string;
  name: string;
  wing: string;
  corridorSide: 'north' | 'south';
  doorX: number;
  doorZ: number;
  planRect: { x: number; y: number; w: number; h: number; bathX: number; bathY: number; bathW: number; bathH: number };
  status: 'AVAILABLE' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
  viewOrientation: string;
  bathroom: BathroomSpec;
}

export interface FacilityRecord {
  id: string;
  floorId: string;
  floorNumber: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  services: string[];
  reservationRequired: boolean;
  usageRestrictions: string;
  position3d: [number, number, number];
  cameraTarget: [number, number, number];
  planRect: { x: number; y: number; w: number; h: number };
  glbUrl: string | null;
  hours: Array<{ dayRange: string; openTime: string; closeTime: string; notes: string }>;
  media: Array<{ id: string; title: string; imageUrl: string; isIllustrativeRender: boolean }>;
}

export interface PropertySnapshot {
  hotel: HotelConfig;
  floors: FloorRecord[];
  categories: RoomCategoryRecord[];
  rooms: RoomRecord[];
  facilities: FacilityRecord[];
}
