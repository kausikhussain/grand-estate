-- THE GRAND HOTEL — Complete Relational Database Schema (SQLite / Postgres-compatible DDL)
-- Covers all 25 hospitality, 3D scene mapping, transactional booking, payment, and admin audit entities.

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS hotels (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  is_demo_property INTEGER NOT NULL DEFAULT 1,
  demo_disclosure TEXT NOT NULL,
  address_line TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  tax_bps INTEGER NOT NULL DEFAULT 1800,
  service_fee_paise INTEGER NOT NULL DEFAULT 150000,
  check_in_time TEXT NOT NULL DEFAULT '15:00',
  check_out_time TEXT NOT NULL DEFAULT '12:00',
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS hotel_floors (
  id TEXT PRIMARY KEY,
  hotel_id TEXT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  floor_number INTEGER NOT NULL UNIQUE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  elevation_y REAL NOT NULL,
  slab_height REAL NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 1,
  corridor_length REAL NOT NULL DEFAULT 32,
  corridor_width REAL NOT NULL DEFAULT 3.2,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS floor_plans (
  id TEXT PRIMARY KEY,
  floor_id TEXT NOT NULL UNIQUE REFERENCES hotel_floors(id) ON DELETE CASCADE,
  view_box TEXT NOT NULL DEFAULT '0 0 1000 420',
  corridor_bounds_json TEXT NOT NULL,
  elevators_json TEXT NOT NULL,
  staircases_json TEXT NOT NULL,
  exits_json TEXT NOT NULL,
  zones_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS room_categories (
  id TEXT PRIMARY KEY,
  hotel_id TEXT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tier_rank INTEGER NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  area_sqm INTEGER NOT NULL,
  max_adults INTEGER NOT NULL,
  max_children INTEGER NOT NULL,
  max_occupancy INTEGER NOT NULL,
  bed_config TEXT NOT NULL,
  view_type TEXT NOT NULL,
  has_balcony INTEGER NOT NULL DEFAULT 1,
  has_living_area INTEGER NOT NULL DEFAULT 0,
  has_dining_area INTEGER NOT NULL DEFAULT 0,
  has_workspace INTEGER NOT NULL DEFAULT 1,
  cancellation_policy TEXT NOT NULL,
  layout_archetype TEXT NOT NULL -- 'superior' | 'deluxe' | 'executive' | 'junior_suite' | 'presidential_suite'
);

CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  hotel_id TEXT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  floor_id TEXT NOT NULL REFERENCES hotel_floors(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES room_categories(id) ON DELETE RESTRICT,
  room_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  wing TEXT NOT NULL,
  corridor_side TEXT NOT NULL, -- 'north' | 'south'
  door_x REAL NOT NULL,
  door_z REAL NOT NULL,
  plan_rect_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'AVAILABLE', -- 'AVAILABLE' | 'MAINTENANCE' | 'OUT_OF_SERVICE'
  view_orientation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bathrooms (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL UNIQUE REFERENCES rooms(id) ON DELETE CASCADE,
  stone_finish TEXT NOT NULL,
  has_walk_in_shower INTEGER NOT NULL DEFAULT 1,
  has_bathtub INTEGER NOT NULL DEFAULT 0,
  has_double_vanity INTEGER NOT NULL DEFAULT 0,
  vanity_description TEXT NOT NULL,
  shower_description TEXT NOT NULL,
  bathtub_description TEXT,
  fixtures_finish TEXT NOT NULL DEFAULT 'Brushed Champagne Bronze'
);

CREATE TABLE IF NOT EXISTS room_amenities (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES room_categories(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  label TEXT NOT NULL,
  detail TEXT NOT NULL,
  zone TEXT NOT NULL, -- 'bedroom' | 'bathroom' | 'living' | 'balcony' | 'wardrobe'
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS room_media (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES room_categories(id) ON DELETE CASCADE,
  zone TEXT NOT NULL, -- 'overview' | 'bedroom' | 'bathroom' | 'shower' | 'balcony' | 'living'
  title TEXT NOT NULL,
  caption TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_illustrative_render INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS room_3d_assets (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL UNIQUE REFERENCES room_categories(id) ON DELETE CASCADE,
  glb_url TEXT,
  environment_preset TEXT NOT NULL DEFAULT 'sunset',
  camera_presets_json TEXT NOT NULL,
  interactive_objects_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hotel_facilities (
  id TEXT PRIMARY KEY,
  hotel_id TEXT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  floor_id TEXT NOT NULL REFERENCES hotel_floors(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Arrival' | 'Dining' | 'Wellness' | 'Business' | 'Outdoor'
  description TEXT NOT NULL,
  services_json TEXT NOT NULL,
  reservation_required INTEGER NOT NULL DEFAULT 0,
  usage_restrictions TEXT NOT NULL,
  position_3d_json TEXT NOT NULL,
  camera_target_json TEXT NOT NULL,
  plan_rect_json TEXT NOT NULL,
  glb_url TEXT
);

CREATE TABLE IF NOT EXISTS facility_hours (
  id TEXT PRIMARY KEY,
  facility_id TEXT NOT NULL REFERENCES hotel_facilities(id) ON DELETE CASCADE,
  day_range TEXT NOT NULL,
  open_time TEXT NOT NULL,
  close_time TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS facility_media (
  id TEXT PRIMARY KEY,
  facility_id TEXT NOT NULL REFERENCES hotel_facilities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_illustrative_render INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rate_plans (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES room_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  nightly_rate_paise INTEGER NOT NULL,
  breakfast_included INTEGER NOT NULL DEFAULT 1,
  refundable INTEGER NOT NULL DEFAULT 1,
  is_default INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS room_inventory (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  stay_date TEXT NOT NULL, -- YYYY-MM-DD
  status TEXT NOT NULL DEFAULT 'OPEN', -- 'OPEN' | 'HELD' | 'BOOKED' | 'MAINTENANCE'
  price_override_paise INTEGER,
  UNIQUE(room_id, stay_date)
);

CREATE TABLE IF NOT EXISTS availability_blocks (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guests (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  booking_reference TEXT UNIQUE NOT NULL,
  hotel_id TEXT NOT NULL REFERENCES hotels(id),
  guest_id TEXT NOT NULL REFERENCES guests(id),
  check_in TEXT NOT NULL,
  check_out TEXT NOT NULL,
  nights INTEGER NOT NULL,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL DEFAULT 0,
  special_requests TEXT NOT NULL DEFAULT '',
  subtotal_paise INTEGER NOT NULL,
  tax_paise INTEGER NOT NULL,
  service_fee_paise INTEGER NOT NULL,
  total_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL, -- 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED' | 'PAYMENT_FAILED' | 'EXPIRED'
  access_token TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reservation_rooms (
  id TEXT PRIMARY KEY,
  reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL REFERENCES rooms(id),
  category_id TEXT NOT NULL REFERENCES room_categories(id),
  rate_plan_id TEXT NOT NULL REFERENCES rate_plans(id),
  nightly_rate_paise INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reservation_holds (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  check_in TEXT NOT NULL,
  check_out TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  released_at TEXT
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'sandbox_razorpay',
  provider_order_id TEXT UNIQUE NOT NULL,
  provider_payment_id TEXT,
  idempotency_key TEXT UNIQUE NOT NULL,
  amount_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL, -- 'INITIATED' | 'CAPTURED' | 'FAILED' | 'REFUNDED'
  refund_amount_paise INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id TEXT PRIMARY KEY,
  event_id TEXT UNIQUE NOT NULL,
  payment_id TEXT REFERENCES payments(id),
  event_type TEXT NOT NULL,
  signature_verified INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS booking_status_history (
  id TEXT PRIMARY KEY,
  reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT NOT NULL,
  changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_roles (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  permissions_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  role_id TEXT NOT NULL REFERENCES admin_roles(id),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_rooms_floor ON rooms(floor_id);
CREATE INDEX IF NOT EXISTS idx_rooms_cat ON rooms(category_id);
CREATE INDEX IF NOT EXISTS idx_res_dates ON reservations(check_in, check_out, status);
CREATE INDEX IF NOT EXISTS idx_holds_room_dates ON reservation_holds(room_id, check_in, check_out, expires_at);
CREATE INDEX IF NOT EXISTS idx_blocks_room_dates ON availability_blocks(room_id, start_date, end_date);
