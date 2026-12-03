import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ensureSeeded } from '@/db/seed';
import type {
  CameraPreset,
  FacilityRecord,
  FloorRecord,
  HotelConfig,
  InteractiveRoomObject,
  LayoutArchetype,
  PropertySnapshot,
  RoomCategoryRecord,
  RoomRecord,
} from '@/types/hotel';

declare global {
  var __grandHotelDb: DatabaseSync | undefined;
  var __grandHotelSeeded: boolean | undefined;
}

function resolveDbPath(): string {
  const configured = process.env.GRAND_HOTEL_DB_PATH;
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  if (process.env.VERCEL === '1') {
    return '/tmp/grand-hotel.db';
  }
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), './data/grand-hotel.db');
}

function resolveSchemaPath(): string {
  return path.join(/*turbopackIgnore: true*/ process.cwd(), 'src', 'db', 'schema.sql');
}

export function getDb(): DatabaseSync {
  if (!globalThis.__grandHotelDb) {
    const dbPath = resolveDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    db.exec('PRAGMA busy_timeout = 5000;');
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA journal_mode = WAL;');

    const schemaSql = fs.readFileSync(/*turbopackIgnore: true*/ resolveSchemaPath(), 'utf8');
    db.exec(schemaSql);

    globalThis.__grandHotelDb = db;
  }

  if (!globalThis.__grandHotelSeeded) {
    ensureSeeded(globalThis.__grandHotelDb);
    globalThis.__grandHotelSeeded = true;
  }

  return globalThis.__grandHotelDb;
}

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getPropertySnapshot(): PropertySnapshot {
  const db = getDb();

  const hotelRow = db.prepare('SELECT * FROM hotels LIMIT 1').get() as Record<string, unknown> | undefined;
  if (!hotelRow) {
    throw new Error('Hotel configuration row missing from database');
  }

  const hotel: HotelConfig = {
    id: String(hotelRow.id),
    slug: String(hotelRow.slug),
    name: String(hotelRow.name),
    subtitle: String(hotelRow.subtitle),
    tagline: String(hotelRow.tagline),
    description: String(hotelRow.description),
    isDemoProperty: Boolean(hotelRow.is_demo_property),
    demoDisclosure: String(hotelRow.demo_disclosure),
    addressLine: String(hotelRow.address_line),
    city: String(hotelRow.city),
    country: String(hotelRow.country),
    currency: String(hotelRow.currency),
    taxBps: Number(hotelRow.tax_bps),
    serviceFeePaise: Number(hotelRow.service_fee_paise),
    checkInTime: String(hotelRow.check_in_time),
    checkOutTime: String(hotelRow.check_out_time),
    contactEmail: String(hotelRow.contact_email),
    contactPhone: String(hotelRow.contact_phone),
  };

  const floorRows = db
    .prepare(
      `SELECT f.*, fp.view_box, fp.corridor_bounds_json, fp.elevators_json, fp.staircases_json, fp.exits_json, fp.zones_json
       FROM hotel_floors f
       LEFT JOIN floor_plans fp ON fp.floor_id = f.id
       WHERE f.hotel_id = ?
       ORDER BY f.sort_order ASC`
    )
    .all(hotel.id) as Array<Record<string, unknown>>;

  const floors: FloorRecord[] = floorRows.map((row) => ({
    id: String(row.id),
    floorNumber: Number(row.floor_number),
    code: String(row.code),
    name: String(row.name),
    category: String(row.category),
    description: String(row.description),
    elevationY: Number(row.elevation_y),
    slabHeight: Number(row.slab_height),
    isPublic: Boolean(row.is_public),
    corridorLength: Number(row.corridor_length),
    corridorWidth: Number(row.corridor_width),
    plan: row.view_box
      ? {
          viewBox: String(row.view_box),
          corridorBounds: parseJson(String(row.corridor_bounds_json), { x: 80, y: 170, w: 840, h: 80 }),
          elevators: parseJson(String(row.elevators_json), []),
          staircases: parseJson(String(row.staircases_json), []),
          exits: parseJson(String(row.exits_json), []),
          zones: parseJson(String(row.zones_json), []),
        }
      : null,
  }));

  const categoryRows = db
    .prepare(
      `SELECT c.*, rp.id AS rate_plan_id, rp.name AS rate_plan_name, rp.nightly_rate_paise, rp.breakfast_included,
              a.glb_url, a.camera_presets_json, a.interactive_objects_json
       FROM room_categories c
       LEFT JOIN rate_plans rp ON rp.category_id = c.id AND rp.is_default = 1
       LEFT JOIN room_3d_assets a ON a.category_id = c.id
       WHERE c.hotel_id = ?
       ORDER BY c.tier_rank ASC`
    )
    .all(hotel.id) as Array<Record<string, unknown>>;

  const amenityRows = db
    .prepare('SELECT * FROM room_amenities ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;

  const mediaRows = db
    .prepare('SELECT * FROM room_media ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;

  const categories: RoomCategoryRecord[] = categoryRows.map((row) => {
    const categoryId = String(row.id);
    return {
      id: categoryId,
      slug: String(row.slug),
      name: String(row.name),
      tierRank: Number(row.tier_rank),
      tagline: String(row.tagline),
      description: String(row.description),
      areaSqm: Number(row.area_sqm),
      maxAdults: Number(row.max_adults),
      maxChildren: Number(row.max_children),
      maxOccupancy: Number(row.max_occupancy),
      bedConfig: String(row.bed_config),
      viewType: String(row.view_type),
      hasBalcony: Boolean(row.has_balcony),
      hasLivingArea: Boolean(row.has_living_area),
      hasDiningArea: Boolean(row.has_dining_area),
      hasWorkspace: Boolean(row.has_workspace),
      cancellationPolicy: String(row.cancellation_policy),
      layoutArchetype: String(row.layout_archetype) as LayoutArchetype,
      nightlyRatePaise: Number(row.nightly_rate_paise ?? 1800000),
      ratePlanId: String(row.rate_plan_id ?? ''),
      ratePlanName: String(row.rate_plan_name ?? 'Signature Stay with Breakfast'),
      breakfastIncluded: Boolean(row.breakfast_included ?? 1),
      glbUrl: row.glb_url ? String(row.glb_url) : null,
      cameraPresets: parseJson<CameraPreset[]>(row.camera_presets_json as string | null, []),
      interactiveObjects: parseJson<InteractiveRoomObject[]>(
        row.interactive_objects_json as string | null,
        []
      ),
      amenities: amenityRows
        .filter((a) => String(a.category_id) === categoryId)
        .map((a) => ({
          id: String(a.id),
          code: String(a.code),
          label: String(a.label),
          detail: String(a.detail),
          zone: String(a.zone),
        })),
      media: mediaRows
        .filter((m) => String(m.category_id) === categoryId)
        .map((m) => ({
          id: String(m.id),
          zone: String(m.zone),
          title: String(m.title),
          caption: String(m.caption),
          imageUrl: String(m.image_url),
          isIllustrativeRender: Boolean(m.is_illustrative_render),
        })),
    };
  });

  const roomRows = db
    .prepare(
      `SELECT r.*, f.floor_number,
              b.id AS bath_id, b.stone_finish, b.has_walk_in_shower, b.has_bathtub, b.has_double_vanity,
              b.vanity_description, b.shower_description, b.bathtub_description, b.fixtures_finish
       FROM rooms r
       JOIN hotel_floors f ON f.id = r.floor_id
       JOIN bathrooms b ON b.room_id = r.id
       WHERE r.hotel_id = ?
       ORDER BY r.room_number ASC`
    )
    .all(hotel.id) as Array<Record<string, unknown>>;

  const rooms: RoomRecord[] = roomRows.map((row) => ({
    id: String(row.id),
    floorId: String(row.floor_id),
    floorNumber: Number(row.floor_number),
    categoryId: String(row.category_id),
    roomNumber: String(row.room_number),
    name: String(row.name),
    wing: String(row.wing),
    corridorSide: String(row.corridor_side) === 'north' ? 'north' : 'south',
    doorX: Number(row.door_x),
    doorZ: Number(row.door_z),
    planRect: parseJson(String(row.plan_rect_json), {
      x: 100,
      y: 40,
      w: 160,
      h: 120,
      bathX: 190,
      bathY: 90,
      bathW: 65,
      bathH: 65,
    }),
    status: String(row.status) as RoomRecord['status'],
    viewOrientation: String(row.view_orientation),
    bathroom: {
      id: String(row.bath_id),
      stoneFinish: String(row.stone_finish),
      hasWalkInShower: Boolean(row.has_walk_in_shower),
      hasBathtub: Boolean(row.has_bathtub),
      hasDoubleVanity: Boolean(row.has_double_vanity),
      vanityDescription: String(row.vanity_description),
      showerDescription: String(row.shower_description),
      bathtubDescription: row.bathtub_description ? String(row.bathtub_description) : null,
      fixturesFinish: String(row.fixtures_finish),
    },
  }));

  const facilityRows = db
    .prepare(
      `SELECT hf.*, f.floor_number
       FROM hotel_facilities hf
       JOIN hotel_floors f ON f.id = hf.floor_id
       WHERE hf.hotel_id = ?
       ORDER BY f.sort_order ASC, hf.name ASC`
    )
    .all(hotel.id) as Array<Record<string, unknown>>;

  const hourRows = db
    .prepare('SELECT * FROM facility_hours')
    .all() as Array<Record<string, unknown>>;

  const facMediaRows = db
    .prepare('SELECT * FROM facility_media ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;

  const facilities: FacilityRecord[] = facilityRows.map((row) => {
    const facilityId = String(row.id);
    return {
      id: facilityId,
      floorId: String(row.floor_id),
      floorNumber: Number(row.floor_number),
      slug: String(row.slug),
      name: String(row.name),
      category: String(row.category),
      description: String(row.description),
      services: parseJson<string[]>(String(row.services_json), []),
      reservationRequired: Boolean(row.reservation_required),
      usageRestrictions: String(row.usage_restrictions),
      position3d: parseJson<[number, number, number]>(String(row.position_3d_json), [0, 0, 0]),
      cameraTarget: parseJson<[number, number, number]>(String(row.camera_target_json), [0, 2, 0]),
      planRect: parseJson(String(row.plan_rect_json), { x: 100, y: 100, w: 180, h: 120 }),
      glbUrl: row.glb_url ? String(row.glb_url) : null,
      hours: hourRows
        .filter((h) => String(h.facility_id) === facilityId)
        .map((h) => ({
          dayRange: String(h.day_range),
          openTime: String(h.open_time),
          closeTime: String(h.close_time),
          notes: String(h.notes ?? ''),
        })),
      media: facMediaRows
        .filter((m) => String(m.facility_id) === facilityId)
        .map((m) => ({
          id: String(m.id),
          title: String(m.title),
          imageUrl: String(m.image_url),
          isIllustrativeRender: Boolean(m.is_illustrative_render),
        })),
    };
  });

  return {
    hotel,
    floors,
    categories,
    rooms,
    facilities,
  };
}
