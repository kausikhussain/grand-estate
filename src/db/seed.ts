import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '@/lib/auth';
import type { CameraPreset, InteractiveRoomObject, LayoutArchetype } from '@/types/hotel';

function presetsForArchetype(archetype: LayoutArchetype): CameraPreset[] {
  const presets: CameraPreset[] = [
    {
      id: 'entrance',
      label: 'Room Entrance',
      zone: 'entrance',
      position: [0, 1.65, 1.35],
      target: [0, 1.4, -3.5],
    },
    {
      id: 'bedroom',
      label: 'Primary Bedroom',
      zone: 'bedroom',
      position: [-1.8, 1.58, -1.9],
      target: [0.35, 1.05, -5.2],
    },
    {
      id: 'window',
      label: 'Panorama Window',
      zone: 'window',
      position: [-0.9, 1.6, -5.4],
      target: [0, 1.45, -10.5],
    },
    {
      id: 'bathroom',
      label: 'Spa Bathroom',
      zone: 'bathroom',
      position: [3.35, 1.64, -2.85],
      target: [5.45, 1.15, -3.75],
    },
    {
      id: 'vanity',
      label: 'Stone Vanity',
      zone: 'vanity',
      position: [4.15, 1.54, -2.05],
      target: [6.35, 1.25, -2.05],
    },
    {
      id: 'shower',
      label: 'Walk-in Rain Shower',
      zone: 'shower',
      position: [4.25, 1.62, -3.15],
      target: [5.95, 1.28, -4.7],
    },
  ];

  if (archetype !== 'superior') {
    presets.push({
      id: 'bathtub',
      label: 'Freestanding Soaking Bath',
      zone: 'bathtub',
      position: [3.25, 1.48, -2.85],
      target: [4.15, 0.68, -4.85],
    });
  }

  if (archetype === 'junior_suite' || archetype === 'presidential_suite' || archetype === 'executive') {
    presets.splice(2, 0, {
      id: 'living',
      label: archetype === 'presidential_suite' ? 'Living & Dining Salon' : 'Lounge & Study',
      zone: 'living',
      position: [-2.1, 1.62, -1.4],
      target: [-4.6, 1.0, -4.4],
    });
  }

  presets.push({
    id: 'balcony',
    label: 'Private Terrace',
    zone: 'balcony',
    position: [-0.6, 1.62, -7.85],
    target: [0.4, 1.35, -13.0],
  });

  return presets;
}

function objectsForArchetype(archetype: LayoutArchetype): InteractiveRoomObject[] {
  const base: InteractiveRoomObject[] = [
    {
      id: 'king-bed',
      label: 'Bespoke Upholstered King Bed',
      zone: 'bedroom',
      material: 'Smoked European Walnut, Bouclé Linen & Hand-Tufted Wool',
      dimensions: '215 cm × 210 cm × 118 cm',
      description:
        'Floating walnut plinth with 500-thread-count organic Giza cotton sheets and dual reading luminaires.',
      position: [0.15, 0.92, -4.95],
    },
    {
      id: 'wardrobe',
      label: 'Architectural Timber Wardrobe',
      zone: 'wardrobe',
      material: 'Fluted Smoked Oak, Smoked Bronze Glass & Suede Liners',
      dimensions: '220 cm × 62 cm × 260 cm',
      description:
        'Sensor-lit dressing wardrobe housing brass luggage bench, steamer alcove, and in-room safe.',
      position: [-2.15, 1.35, -1.45],
    },
    {
      id: 'minibar',
      label: 'Travertine Refreshment Bar',
      zone: 'bedroom',
      material: 'Honed Roman Travertine & Fluted Walnut',
      dimensions: '140 cm × 52 cm × 88 cm',
      description:
        'Curated artisanal glassware cabinet with espresso preparation station and cooled cellar drawer.',
      position: [-2.2, 1.0, -2.95],
    },
    {
      id: 'vanity',
      label: archetype === 'junior_suite' || archetype === 'presidential_suite' ? 'Double Monolith Stone Vanity' : 'Monolith Travertine Vanity',
      zone: 'bathroom',
      material: 'Honed Calacatta Viola Marble & Brushed Champagne Bronze',
      dimensions: archetype === 'junior_suite' || archetype === 'presidential_suite' ? '195 cm × 56 cm × 86 cm' : '135 cm × 54 cm × 86 cm',
      description:
        'Carved monolithic basin with warm 2700K perimeter-halo mirror and concealed linen drawers.',
      position: [5.5, 1.05, -2.15],
    },
    {
      id: 'shower',
      label: 'Thermostatic Rain Shower',
      zone: 'bathroom',
      material: 'Bookmatched Vein-Cut Travertine & Ultra-Clear Low-Iron Glass',
      dimensions: '160 cm × 135 cm × 260 cm',
      description:
        'Recessed ceiling rain canopy with handheld wand, heated stone bench, and linear drainage channel.',
      position: [5.6, 1.35, -4.45],
    },
    {
      id: 'balcony-lounge',
      label: 'Outdoor Teak Horizon Lounge',
      zone: 'balcony',
      material: 'Marine-Grade Burma Teak & Weather-Resistant Cord',
      dimensions: 'Balcony Depth 2.6 m',
      description:
        'Acoustic triple-glazed sliders open seamlessly onto your private cantilevered seafront terrace.',
      position: [0.35, 0.72, -8.35],
    },
  ];

  if (archetype !== 'superior') {
    base.push({
      id: 'bathtub',
      label: 'Sculpted Limestone Soaking Tub',
      zone: 'bathroom',
      material: 'Cast Mineral Limestone & Floor-Mounted Bronze Filler',
      dimensions: '175 cm × 82 cm × 58 cm',
      description:
        'Ergonomic deep soaking tub positioned to catch indirect cove illumination through translucent stone.',
      position: [4.25, 0.65, -4.75],
    });
  }

  if (archetype === 'junior_suite' || archetype === 'presidential_suite') {
    base.push({
      id: 'salon-sofa',
      label: archetype === 'presidential_suite' ? 'Curved Bouclé Drawing Salon' : 'L-Lounge & Private Study',
      zone: 'living',
      material: 'Italian Bouclé Wool, Travertine Plinth Table & Oak Parquet',
      dimensions: '310 cm × 105 cm × 76 cm',
      description:
        'Dedicated entertaining lounge with acoustic drapery, low travertine coffee plinth, and sunset orientation.',
      position: [-4.5, 0.78, -4.3],
    });
  }

  return base;
}

export function ensureSeeded(db: DatabaseSync): void {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM hotels').get() as { count: number };
  if (existing.count > 0) {
    return;
  }

  const hotelId = 'hotel-aurelia-01';

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `INSERT INTO hotels (
        id, slug, name, subtitle, tagline, description, is_demo_property, demo_disclosure,
        address_line, city, country, currency, tax_bps, service_fee_paise,
        check_in_time, check_out_time, contact_email, contact_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      hotelId,
      'the-grand-hotel',
      'THE GRAND HOTEL',
      'Aurelia Coastal Palace · Concept Flagship',
      'Quiet Architecture Overlooking the Arabian Sea',
      'Seven limestone and smoked walnut levels sculpted into the headland — suites with private terraces, deep stone baths, coastal gastronomy, a horizon infinity pool, and live concierge reservations.',
      1,
      'Concept Hospitality Property & Reference Photography Notice: Real availability, pricing, admin controls, and signed sandbox booking confirmation run against live SQLite; photographs displayed are curated reference stock imagery pending verified owner property assets.',
      '14 Promenade Crescent, Malabar Headland',
      'Mumbai',
      'India',
      'INR',
      1800,
      150000,
      '15:00',
      '12:00',
      'concierge@thegrandhotel.example',
      '+91 22 4090 1800'
    );

    const floorsData = [
      {
        id: 'fl-0',
        num: 0,
        code: 'G',
        name: 'Arrival Court & Grand Lobby',
        category: 'Arrival & Concierge',
        desc: 'Porte-cochère vehicular arrival apron, reflective water court, double-height travertine atrium, and private concierge reception.',
        y: 0,
        h: 5.4,
        isPublic: 1,
        sort: 0,
        zones: [
          { id: 'z-arrival', label: 'Porte-Cochere & Arrival', type: 'arrival', x: 320, y: 310, w: 360, h: 90 },
          { id: 'z-lobby', label: 'Grand Travertine Reception', type: 'facility', x: 140, y: 70, w: 720, h: 220 },
        ],
      },
      {
        id: 'fl-1',
        num: 1,
        code: '01',
        name: 'Level 01 · Superior Courtyard Wing',
        category: 'Guest Accommodations',
        desc: 'Intimate courtyard & coastal sanctuary wing featuring four 34 m² Superior Courtyard King rooms with bespoke oak millwork and monolithic travertine walk-in rain showers.',
        y: 5.4,
        h: 3.6,
        isPublic: 0,
        sort: 1,
        zones: [],
      },
      {
        id: 'fl-2',
        num: 2,
        code: '02',
        name: 'Level 02 · Deluxe Oceanfront Wing',
        category: 'Guest Accommodations',
        desc: 'Four expansive 44 m² Deluxe Oceanfront King rooms pairing private coastal terraces with sculpted freestanding limestone soaking bathtubs and glass rain showers.',
        y: 9.0,
        h: 3.6,
        isPublic: 0,
        sort: 2,
        zones: [],
      },
      {
        id: 'fl-3',
        num: 3,
        code: '03',
        name: 'Level 03 · Executive Horizon Floor',
        category: 'Guest Accommodations',
        desc: 'Elevated 56 m² Executive Horizon Corner residences with private executive workspaces, panoramic ocean glazing, and dual-fixture spa bathrooms.',
        y: 12.6,
        h: 3.8,
        isPublic: 0,
        sort: 3,
        zones: [],
      },
      {
        id: 'fl-4',
        num: 4,
        code: '04',
        name: 'Level 04 · Junior & Presidential Suites',
        category: 'Signature Suites',
        desc: 'Private suite sanctuary housing two 74 m² Junior Harbour Suites and the crowning 128 m² Presidential Sky Residence with full dining salon and double-vanity bath.',
        y: 16.4,
        h: 4.2,
        isPublic: 0,
        sort: 4,
        zones: [],
      },
      {
        id: 'fl-5',
        num: 5,
        code: '05',
        name: 'Level 05 · Culinary & Executive Pavilion',
        category: 'Dining & Business',
        desc: 'Brasserie Solis fine dining, Café Aurelia patisserie lounge, 12-seat Private Dining Salon, and acoustic travertine Executive Boardroom.',
        y: 20.6,
        h: 4.4,
        isPublic: 1,
        sort: 5,
        zones: [
          { id: 'z-rest', label: 'Brasserie Solis Restaurant', type: 'facility', x: 80, y: 40, w: 380, h: 130 },
          { id: 'z-cafe', label: 'Cafe Aurelia Patisserie', type: 'facility', x: 540, y: 40, w: 380, h: 130 },
          { id: 'z-pdr', label: 'Salon Prive Dining', type: 'facility', x: 80, y: 250, w: 380, h: 130 },
          { id: 'z-board', label: 'The Aurelia Boardroom', type: 'facility', x: 540, y: 250, w: 380, h: 130 },
        ],
      },
      {
        id: 'fl-6',
        num: 6,
        code: '06',
        name: 'Level 06 · Sky Pool, Spa & Rooftop',
        category: 'Wellness & Sky Terrace',
        desc: 'Cantilevered rooftop infinity pool heated year-round, thermal spa hydrotherapy suites, panoramic glass fitness pavilion, and sunset horizon terrace.',
        y: 25.0,
        h: 4.6,
        isPublic: 1,
        sort: 6,
        zones: [
          { id: 'z-pool', label: 'Infinity Sky Pool Deck', type: 'facility', x: 80, y: 35, w: 460, h: 145 },
          { id: 'z-spa', label: 'Thermal Spa & Hydrotherapy', type: 'facility', x: 580, y: 35, w: 340, h: 145 },
          { id: 'z-gym', label: 'Skyline Performance Gym', type: 'facility', x: 80, y: 245, w: 360, h: 135 },
          { id: 'z-terr', label: 'Sunset Champagne Terrace', type: 'facility', x: 480, y: 245, w: 440, h: 135 },
        ],
      },
    ];

    const insertFloor = db.prepare(
      `INSERT INTO hotel_floors (id, hotel_id, floor_number, code, name, category, description, elevation_y, slab_height, is_public, corridor_length, corridor_width, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertPlan = db.prepare(
      `INSERT INTO floor_plans (id, floor_id, view_box, corridor_bounds_json, elevators_json, staircases_json, exits_json, zones_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const elevators = [
      { id: 'el-1', label: 'Lift A', x: 455, y: 175, w: 40, h: 32 },
      { id: 'el-2', label: 'Lift B', x: 505, y: 175, w: 40, h: 32 },
    ];
    const staircases = [
      { id: 'st-w', label: 'West Stair', x: 40, y: 172, w: 45, h: 76 },
      { id: 'st-e', label: 'East Stair', x: 915, y: 172, w: 45, h: 76 },
    ];
    const exits = [
      { id: 'ex-w', label: 'Fire Exit W', x: 48, y: 210 },
      { id: 'ex-e', label: 'Fire Exit E', x: 952, y: 210 },
    ];

    for (const fl of floorsData) {
      insertFloor.run(fl.id, hotelId, fl.num, fl.code, fl.name, fl.category, fl.desc, fl.y, fl.h, fl.isPublic, 32, 3.2, fl.sort);
      insertPlan.run(
        `fp-${fl.num}`,
        fl.id,
        '0 0 1000 420',
        JSON.stringify({ x: 90, y: 170, w: 820, h: 80 }),
        JSON.stringify(elevators),
        JSON.stringify(staircases),
        JSON.stringify(exits),
        JSON.stringify(fl.zones)
      );
    }

    const categoriesData: Array<{
      id: string;
      slug: string;
      name: string;
      rank: number;
      tagline: string;
      desc: string;
      area: number;
      adults: number;
      children: number;
      occ: number;
      bed: string;
      view: string;
      balcony: number;
      living: number;
      dining: number;
      workspace: number;
      cancel: string;
      arch: LayoutArchetype;
      ratePaise: number;
      rateName: string;
      hasBathtubDefault: boolean;
    }> = [
      {
        id: 'cat-superior',
        slug: 'superior-courtyard-king',
        name: 'Superior Courtyard King',
        rank: 1,
        tagline: 'Tactile smoked oak calm with travertine walk-in rain bath',
        desc: 'Thoughtfully proportioned 34 m² architectural retreat overlooking the landscaped palm court or coastal breeze promenade. Connected travertine bathroom with thermostatic rain shower and sculpted monolithic vanity.',
        area: 34,
        adults: 2,
        children: 1,
        occ: 2,
        bed: '1 California King Bed (200×210 cm)',
        view: 'Palm Courtyard / Coastal Promenade',
        balcony: 1,
        living: 0,
        dining: 0,
        workspace: 1,
        cancel: 'Free cancellation up to 48 hours prior to arrival (15:00 local time).',
        arch: 'superior',
        ratePaise: 1650000,
        rateName: 'Flexible Stay with Artisanal Breakfast',
        hasBathtubDefault: false,
      },
      {
        id: 'cat-deluxe',
        slug: 'deluxe-oceanfront-king',
        name: 'Deluxe Oceanfront King',
        rank: 2,
        tagline: 'Private cantilevered horizon balcony & deep soaking limestone tub',
        desc: 'Sweeping seafront daylight across 44 m² of brushed travertine, smoked walnut panelling, private sunset loggia, walk-in rain shower, and deep freestanding limestone bath.',
        area: 44,
        adults: 2,
        children: 1,
        occ: 3,
        bed: '1 Signature King Bed + Window Daybed',
        view: 'Full Oceanfront Horizon',
        balcony: 1,
        living: 0,
        dining: 0,
        workspace: 1,
        cancel: 'Free cancellation up to 48 hours prior to arrival.',
        arch: 'deluxe',
        ratePaise: 2350000,
        rateName: 'Oceanfront Breakfast Rate',
        hasBathtubDefault: true,
      },
      {
        id: 'cat-executive',
        slug: 'executive-horizon-corner',
        name: 'Executive Horizon Corner',
        rank: 3,
        tagline: 'Dual-aspect corner glazing, dedicated writing study & dual-fixture spa bath',
        desc: 'Positioned on the building corners at 56 m², pairing uninterrupted panoramic sea glazing with a sculpted leather-inlaid executive writing desk, dressing gallery, rain shower, and limestone soaking bath.',
        area: 56,
        adults: 2,
        children: 2,
        occ: 3,
        bed: '1 King Bed + Convertible Lounge Chaise',
        view: '270° Dual-Aspect Ocean & Headland',
        balcony: 1,
        living: 1,
        dining: 0,
        workspace: 1,
        cancel: 'Free cancellation up to 72 hours prior to arrival; includes Club Lounge privileges.',
        arch: 'executive',
        ratePaise: 3200000,
        rateName: 'Executive Club Lounge Rate',
        hasBathtubDefault: true,
      },
      {
        id: 'cat-junior-suite',
        slug: 'junior-harbour-suite',
        name: 'Junior Harbour Suite',
        rank: 4,
        tagline: 'Separate bouclé lounge salon, double stone vanity & wrap balcony',
        desc: 'Generous 74 m² open-plan residence featuring a sunlit sitting parlor with bouclé sofa, walk-in dressing closet, double Calacatta marble vanity, glass rain shower, and freestanding oval bath.',
        area: 74,
        adults: 3,
        children: 2,
        occ: 4,
        bed: '1 King Bedroom + Parlor Sofa Bed',
        view: 'Panoramic Arabian Sea & Yacht Harbour',
        balcony: 1,
        living: 1,
        dining: 0,
        workspace: 1,
        cancel: 'Flexible 72-hour cancellation with chauffeur airport transfer option.',
        arch: 'junior_suite',
        ratePaise: 4600000,
        rateName: 'Suite Indulgence & Breakfast',
        hasBathtubDefault: true,
      },
      {
        id: 'cat-presidential',
        slug: 'presidential-sky-residence',
        name: 'Presidential Sky Residence',
        rank: 5,
        tagline: '128 m² crown corner suite with dining salon, butler pantry & spa bath',
        desc: 'Our pinnacle single-level architectural suite: private entry gallery, 6-guest travertine dining salon, curved bouclé living parlor, master king sanctuary, walk-in wardrobe, wrap-around ocean terrace, double vanity, rain shower, and sculpted limestone soaking bath.',
        area: 128,
        adults: 4,
        children: 2,
        occ: 4,
        bed: '1 Bespoke Master King + Private Parlor Lounge',
        view: 'Uninterrupted West Coastline Sunset Panorama',
        balcony: 1,
        living: 1,
        dining: 1,
        workspace: 1,
        cancel: 'Bespoke concierge cancellation terms up to 7 days before arrival.',
        arch: 'presidential_suite',
        ratePaise: 8800000,
        rateName: 'Presidential Butler & Aviation Rate',
        hasBathtubDefault: true,
      },
    ];

    const insertCat = db.prepare(
      `INSERT INTO room_categories (
        id, hotel_id, slug, name, tier_rank, tagline, description, area_sqm,
        max_adults, max_children, max_occupancy, bed_config, view_type,
        has_balcony, has_living_area, has_dining_area, has_workspace, cancellation_policy, layout_archetype
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertRate = db.prepare(
      `INSERT INTO rate_plans (id, category_id, name, nightly_rate_paise, breakfast_included, refundable, is_default)
       VALUES (?, ?, ?, ?, 1, 1, 1)`
    );
    const insert3d = db.prepare(
      `INSERT INTO room_3d_assets (id, category_id, glb_url, environment_preset, camera_presets_json, interactive_objects_json)
       VALUES (?, ?, NULL, ?, ?, ?)`
    );
    const insertAmenity = db.prepare(
      `INSERT INTO room_amenities (id, category_id, code, label, detail, zone, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertMedia = db.prepare(
      `INSERT INTO room_media (id, category_id, zone, title, caption, image_url, is_illustrative_render, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
    );

    for (const c of categoriesData) {
      insertCat.run(
        c.id,
        hotelId,
        c.slug,
        c.name,
        c.rank,
        c.tagline,
        c.desc,
        c.area,
        c.adults,
        c.children,
        c.occ,
        c.bed,
        c.view,
        c.balcony,
        c.living,
        c.dining,
        c.workspace,
        c.cancel,
        c.arch
      );
      insertRate.run(`rp-${c.id}`, c.id, c.rateName, c.ratePaise);
      insert3d.run(
        `r3d-${c.id}`,
        c.id,
        'sunset',
        JSON.stringify(presetsForArchetype(c.arch)),
        JSON.stringify(objectsForArchetype(c.arch))
      );

      const amenities = [
        ['bedding', '500TC Organic Linen & King Mattress', 'Giza cotton weave with feather & botanical pillow menu', 'bedroom'],
        ['climate', 'Whisper-Quiet Acoustic Glazing', 'Triple-laminated sea glass with motorized blackout drapery', 'bedroom'],
        ['shower', 'Thermostatic Rain Shower', 'Recessed ceiling canopy + handheld champagne-bronze wand', 'bathroom'],
        ['vanity', c.rank >= 4 ? 'Double Monolithic Calacatta Vanity' : 'Monolithic Honed Travertine Vanity', 'Heated de-misting backlit mirror & botanical amenities', 'bathroom'],
        ['terrace', 'Private Cantilevered Terrace', 'Marine teak lounge seating oriented for ocean daylight', 'balcony'],
        ['wardrobe', 'Sensor-Lit Smoked Oak Dressing', 'Velvet-lined jewellery drawer, brass steamer & laptop safe', 'wardrobe'],
      ];
      if (c.hasBathtubDefault) {
        amenities.push(['bath', 'Sculpted Limestone Soaking Tub', 'Deep ergonomic bath with floor-mounted bronze spout', 'bathroom']);
      }
      if (c.living) {
        amenities.push(['lounge', c.dining ? 'Dining & Living Reception Salon' : 'Separate Living & Study Lounge', 'Bespoke bouclé seating with travertine coffee table', 'living']);
      }
      amenities.forEach(([code, label, detail, zone], idx) => {
        insertAmenity.run(`am-${c.id}-${idx}`, c.id, code, label, detail, zone, idx);
      });

      const photoMap: Record<LayoutArchetype, Array<[string, string, string, string]>> = {
        superior: [
          ['bedroom', `${c.name} — Bedroom`, 'Curated stock reference: tailored oak and limestone king sanctuary.', 'suite-superior-bed'],
          ['bathroom', `${c.name} — Rain-Shower Bath`, 'Curated stock reference: monolithic stone vanity and walk-in rain shower.', 'bath-shower-only'],
          ['balcony', `${c.name} — Courtyard Colonnade`, 'Curated stock reference: serene shaded veranda lounge looking onto gardens.', 'courtyard-lounge'],
        ],
        deluxe: [
          ['bedroom', `${c.name} — Four-Poster Sanctuary`, 'Curated stock reference: draped timber canopy bed anchored on honed limestone.', 'suite-deluxe-bed'],
          ['bathroom', `${c.name} — Soaking Bath & Shower`, 'Curated stock reference: deep soaking bathtub paired with frameless glass shower.', 'bath-alcove-tub'],
          ['balcony', `${c.name} — Private Horizon Balcony`, 'Curated stock reference: seafront balcony overlooking open coastal waters.', 'suite-terrace-ocean'],
        ],
        executive: [
          ['bedroom', `${c.name} — Corner Chamber`, 'Curated stock reference: generous corner suite with timber millwork.', 'suite-executive-bed'],
          ['living', `${c.name} — Private Writing Study`, 'Curated stock reference: sunlit study salon with tailored lounge seating.', 'suite-living-study'],
          ['bathroom', `${c.name} — Coastline Bathtub`, 'Curated stock reference: corner soaking tub enjoying sweeping coastal light.', 'bath-ocean-tub'],
          ['shower', `${c.name} — Stone Rain Shower`, 'Curated stock reference: walk-in travertine shower and backlit mirror.', 'bath-shower-only'],
        ],
        junior_suite: [
          ['bedroom', `${c.name} — Harbour Bedroom`, 'Curated stock reference: sunlit harbour-facing suite chamber and window chaise.', 'suite-junior-bed'],
          ['living', `${c.name} — Suite Reception Gallery`, 'Curated stock reference: high-ceilinged suite salon with timber credenzas.', 'lobby-atrium'],
          ['bathroom', `${c.name} — Double Vanity Suite`, 'Curated stock reference: symmetrical dual-basin stone and hardwood bath.', 'bath-double-vanity'],
          ['balcony', `${c.name} — Harbour Loggia Terrace`, 'Curated stock reference: private colonnaded terrace opening onto water views.', 'fac-infinity-pool'],
        ],
        presidential_suite: [
          ['bedroom', `${c.name} — Primary Residence`, 'Curated stock reference: flagship primary king chamber wrapped in organic linens.', 'suite-presidential-bed'],
          ['living', `${c.name} — Vaulted Drawing Salon`, 'Curated stock reference: grand arched living lounge with sculptural timber ceiling.', 'suite-presidential-living'],
          ['bathroom', `${c.name} — Freestanding Soaking Bath`, 'Curated stock reference: freestanding oval limestone tub in natural light.', 'bath-freestanding-tub'],
          ['shower', `${c.name} — Dual Vanity & Dressing Bath`, 'Curated stock reference: symmetrical twin basins leading toward private terrace.', 'bath-double-vanity'],
          ['balcony', `${c.name} — Coastal Horizon Terrace`, 'Curated stock reference: sweeping coastal pool deck & sunset panoramic lookout.', 'fac-pool-coast'],
        ],
      };

      const zones = photoMap[c.arch];
      zones.forEach(([z, title, caption, photoSlug], idx) => {
        insertMedia.run(`rm-${c.id}-${idx}`, c.id, z, title, caption, `/images/hotel/${photoSlug}-1280.webp`, idx);
      });
    }

    const roomsSeed = [
      // Level 1: Superior
      { id: 'rm-101', fl: 'fl-1', cat: 'cat-superior', num: '101', name: 'Room 101 · Superior Courtyard King', wing: 'North', side: 'north', dx: -10.5, dz: -1.6, view: 'North Courtyard & Sea Glimpse', rect: { x: 95, y: 24, w: 185, h: 136, bathX: 205, bathY: 88, bathW: 70, bathH: 66 }, tub: 0, dbl: 0 },
      { id: 'rm-102', fl: 'fl-1', cat: 'cat-superior', num: '102', name: 'Room 102 · Superior Courtyard King', wing: 'North', side: 'north', dx: -3.5, dz: -1.6, view: 'North Promenade & Palms', rect: { x: 300, y: 24, w: 185, h: 136, bathX: 410, bathY: 88, bathW: 70, bathH: 66 }, tub: 0, dbl: 0 },
      { id: 'rm-103', fl: 'fl-1', cat: 'cat-superior', num: '103', name: 'Room 103 · Superior Garden King', wing: 'South', side: 'south', dx: -10.5, dz: 1.6, view: 'South Botanical Garden', rect: { x: 95, y: 260, w: 185, h: 136, bathX: 205, bathY: 266, bathW: 70, bathH: 66 }, tub: 0, dbl: 0 },
      { id: 'rm-104', fl: 'fl-1', cat: 'cat-superior', num: '104', name: 'Room 104 · Superior Garden King', wing: 'South', side: 'south', dx: 6.5, dz: 1.6, view: 'South Terrace Court', rect: { x: 640, y: 260, w: 185, h: 136, bathX: 750, bathY: 266, bathW: 70, bathH: 66 }, tub: 0, dbl: 0 },

      // Level 2: Deluxe Oceanfront (all have soaking bath)
      { id: 'rm-201', fl: 'fl-2', cat: 'cat-deluxe', num: '201', name: 'Room 201 · Deluxe Oceanfront King', wing: 'North', side: 'north', dx: -10.5, dz: -1.6, view: 'Direct North Arabian Sea', rect: { x: 95, y: 24, w: 195, h: 138, bathX: 210, bathY: 84, bathW: 75, bathH: 72 }, tub: 1, dbl: 0 },
      { id: 'rm-202', fl: 'fl-2', cat: 'cat-deluxe', num: '202', name: 'Room 202 · Deluxe Oceanfront King', wing: 'North', side: 'north', dx: 4.5, dz: -1.6, view: 'North Horizon Terrace', rect: { x: 560, y: 24, w: 195, h: 138, bathX: 675, bathY: 84, bathW: 75, bathH: 72 }, tub: 1, dbl: 0 },
      { id: 'rm-203', fl: 'fl-2', cat: 'cat-deluxe', num: '203', name: 'Room 203 · Deluxe Coastline King', wing: 'South', side: 'south', dx: -8.5, dz: 1.6, view: 'South Cove & Bay', rect: { x: 140, y: 260, w: 195, h: 138, bathX: 255, bathY: 266, bathW: 75, bathH: 72 }, tub: 1, dbl: 0 },
      { id: 'rm-204', fl: 'fl-2', cat: 'cat-deluxe', num: '204', name: 'Room 204 · Deluxe Coastline King', wing: 'South', side: 'south', dx: 6.5, dz: 1.6, view: 'South Promenade Sunset', rect: { x: 640, y: 260, w: 195, h: 138, bathX: 755, bathY: 266, bathW: 75, bathH: 72 }, tub: 1, dbl: 0 },

      // Level 3: Executive Horizon Corner
      { id: 'rm-301', fl: 'fl-3', cat: 'cat-executive', num: '301', name: 'Room 301 · Executive Horizon Corner', wing: 'West Corner', side: 'north', dx: -11.5, dz: -1.6, view: 'West Ocean Sunset Corner', rect: { x: 90, y: 22, w: 220, h: 140, bathX: 225, bathY: 82, bathW: 80, bathH: 76 }, tub: 1, dbl: 0 },
      { id: 'rm-302', fl: 'fl-3', cat: 'cat-executive', num: '302', name: 'Room 302 · Executive Horizon Corner', wing: 'East Corner', side: 'north', dx: 7.5, dz: -1.6, view: 'East Headland & Sea', rect: { x: 690, y: 22, w: 220, h: 140, bathX: 825, bathY: 82, bathW: 80, bathH: 76 }, tub: 1, dbl: 0 },
      { id: 'rm-303', fl: 'fl-3', cat: 'cat-executive', num: '303', name: 'Room 303 · Executive Horizon King', wing: 'South West', side: 'south', dx: -11.5, dz: 1.6, view: 'South West Yacht Bay', rect: { x: 90, y: 260, w: 220, h: 140, bathX: 225, bathY: 264, bathW: 80, bathH: 76 }, tub: 1, dbl: 0 },
      { id: 'rm-304', fl: 'fl-3', cat: 'cat-executive', num: '304', name: 'Room 304 · Executive Horizon King', wing: 'South East', side: 'south', dx: 7.5, dz: 1.6, view: 'South East Marina Light', rect: { x: 690, y: 260, w: 220, h: 140, bathX: 825, bathY: 264, bathW: 80, bathH: 76 }, tub: 1, dbl: 0 },

      // Level 4: Junior & Presidential Suites
      { id: 'rm-401', fl: 'fl-4', cat: 'cat-junior-suite', num: '401', name: 'Suite 401 · Junior Harbour Suite', wing: 'North West', side: 'north', dx: -9.5, dz: -1.6, view: 'North Harbour Panorama', rect: { x: 95, y: 22, w: 275, h: 142, bathX: 280, bathY: 78, bathW: 85, bathH: 80 }, tub: 1, dbl: 1 },
      { id: 'rm-402', fl: 'fl-4', cat: 'cat-junior-suite', num: '402', name: 'Suite 402 · Junior Ocean Suite', wing: 'North East', side: 'north', dx: 5.5, dz: -1.6, view: 'North Open Sea', rect: { x: 635, y: 22, w: 275, h: 142, bathX: 820, bathY: 78, bathW: 85, bathH: 80 }, tub: 1, dbl: 1 },
      { id: 'rm-403', fl: 'fl-4', cat: 'cat-presidential', num: '403', name: 'Residence 403 · Presidential Sky Suite', wing: 'Entire South Wing', side: 'south', dx: -2.0, dz: 1.6, view: '270° Unbroken Horizon Terrace', rect: { x: 110, y: 258, w: 780, h: 142, bathX: 735, bathY: 264, bathW: 145, bathH: 96 }, tub: 1, dbl: 1 },
    ];

    const insertRoom = db.prepare(
      `INSERT INTO rooms (id, hotel_id, floor_id, category_id, room_number, name, wing, corridor_side, door_x, door_z, plan_rect_json, status, view_orientation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'AVAILABLE', ?)`
    );
    const insertBath = db.prepare(
      `INSERT INTO bathrooms (id, room_id, stone_finish, has_walk_in_shower, has_bathtub, has_double_vanity, vanity_description, shower_description, bathtub_description, fixtures_finish)
       VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, 'Brushed Champagne Bronze')`
    );

    for (const r of roomsSeed) {
      insertRoom.run(
        r.id,
        hotelId,
        r.fl,
        r.cat,
        r.num,
        r.name,
        r.wing,
        r.side,
        r.dx,
        r.dz,
        JSON.stringify(r.rect),
        r.view
      );
      insertBath.run(
        `bath-${r.num}`,
        r.id,
        r.dbl ? 'Bookmatched Calacatta Viola Marble' : 'Honed Roman Vein-Cut Travertine',
        r.tub,
        r.dbl,
        r.dbl
          ? 'Dual-basin monolithic Calacatta slab with warm halo-lit mirrors and concealed drawer lighting.'
          : 'Single sculpted travertine basin with floating mirror, bronze mixer tap, and recessed toiletry niche.',
        'Walk-in low-iron glass rain shower enclosure with heated travertine bench and ceiling canopy.',
        r.tub
          ? 'Freestanding cast-limestone deep soaking bathtub with floor-mounted brushed champagne bronze spout.'
          : null
      );
    }

    const facilitiesSeed = [
      {
        id: 'fac-reception',
        fl: 'fl-0',
        slug: 'grand-reception',
        name: 'Grand Reception & Concierge Atrium',
        cat: 'Arrival',
        desc: 'Sculptural double-height travertine reception desk backed by backlit onyx flutes, private sit-down check-in desks, bell concierge, and reflective water court.',
        services: ['24-Hour Private Check-In', 'Valet & Chauffeur Concierge', 'Luggage Bell Service', 'Private Arrival Escort'],
        resReq: 0,
        restr: 'Open exclusively for registered residents, dining patrons, and invited guests.',
        pos: [0, 0, 1.5],
        cam: [0, 2.1, -2.5],
        rect: { x: 140, y: 70, w: 720, h: 220 },
        hours: [['Monday – Sunday', '00:00', '23:59', '24-hour dedicated concierge']],
      },
      {
        id: 'fac-restaurant',
        fl: 'fl-5',
        slug: 'brasserie-solis',
        name: 'Brasserie Solis Restaurant',
        cat: 'Dining',
        desc: 'Coastal wood-fired fine dining pavilion framing the horizon with fluted walnut banquettes, open marble chef pass, and curated wine vault.',
        services: ['Breakfast Tasting Buffet', 'Coastal Degustation Dinner', 'Sommelier Wine Pairing', 'In-Room Dining Kitchen'],
        resReq: 1,
        restr: 'Smart-elegant evening attire after 19:00; terrace seating priority for suite residents.',
        pos: [-7.5, 20.6, -4.5],
        cam: [-6.5, 22.4, -5.2],
        rect: { x: 80, y: 40, w: 380, h: 130 },
        hours: [
          ['Breakfast Daily', '06:30', '10:30', 'Complimentary with resident stay'],
          ['Dinner Daily', '18:30', '23:30', 'Advance table booking advised'],
        ],
      },
      {
        id: 'fac-cafe',
        fl: 'fl-5',
        slug: 'cafe-aurelia',
        name: 'Café Aurelia Patisserie & Tea Salon',
        cat: 'Dining',
        desc: 'Sunlit specialty espresso bar, French viennoiserie counter, afternoon high tea sanctuary, and curated reading tables.',
        services: ['Single-Origin Espresso', 'Artisanal Patisserie', 'Afternoon High Tea', 'Light Coastal Fare'],
        resReq: 0,
        restr: 'Walk-in seating available throughout the day.',
        pos: [7.5, 20.6, -4.5],
        cam: [6.8, 22.3, -4.8],
        rect: { x: 540, y: 40, w: 380, h: 130 },
        hours: [['Daily', '07:00', '21:00', 'Afternoon tea served 15:00 – 18:00']],
      },
      {
        id: 'fac-private-dining',
        fl: 'fl-5',
        slug: 'salon-prive',
        name: 'Salon Privé Dining Room',
        cat: 'Dining',
        desc: 'Enclosed 12-seat walnut & travertine private dining enclave with acoustic drapery, bespoke lighting scenes, and dedicated butler service.',
        services: ['12-Seat Bespoke Menu', 'Private Sommelier', 'Milestone Celebrations', 'Executive Tasting Lunch'],
        resReq: 1,
        restr: 'Private reservation required minimum 24 hours in advance.',
        pos: [-7.5, 20.6, 4.5],
        cam: [-6.6, 22.3, 4.6],
        rect: { x: 80, y: 250, w: 380, h: 130 },
        hours: [['By Reservation', '12:00', '23:30', 'Full lunch & dinner buyouts']],
      },
      {
        id: 'fac-boardroom',
        fl: 'fl-5',
        slug: 'aurelia-boardroom',
        name: 'The Aurelia Executive Boardroom',
        cat: 'Business',
        desc: 'Sound-isolated 14-seat honed stone conference table, leather task chairs, dual-4K presentation wall, and dedicated coffee pantry.',
        services: ['14-Seat Stone Table', 'Seamless 4K Conferencing', 'Dedicated Secretarial Support', 'Working Luncheon Catering'],
        resReq: 1,
        restr: 'Complimentary 2-hour block for Executive & Suite guests; advance scheduling required.',
        pos: [7.5, 20.6, 4.5],
        cam: [6.8, 22.3, 4.5],
        rect: { x: 540, y: 250, w: 380, h: 130 },
        hours: [['Monday – Sunday', '07:00', '22:00', 'Resident concierge reservation']],
      },
      {
        id: 'fac-pool',
        fl: 'fl-6',
        slug: 'infinity-sky-pool',
        name: 'Cantilevered Infinity Sky Pool',
        cat: 'Wellness',
        desc: 'Heated 24-metre saltwater infinity-edge lap & leisure pool merging visually with the Arabian Sea horizon, flanked by teak cabanas.',
        services: ['Heated 24m Saltwater Pool', 'Private Burma Teak Cabanas', 'Poolside Linen & Sunscreen', 'Sunset Refreshment Service'],
        resReq: 0,
        restr: 'Exclusively for in-house hotel guests. Under-12 accompanied until 18:00.',
        pos: [-4.0, 25.0, -4.5],
        cam: [-3.5, 27.1, -5.0],
        rect: { x: 80, y: 35, w: 460, h: 145 },
        hours: [['Daily', '06:00', '22:00', 'Heated to 29°C year-round']],
      },
      {
        id: 'fac-spa',
        fl: 'fl-6',
        slug: 'thermal-spa-hammam',
        name: 'Thermal Spa & Hydrotherapy Sanctuary',
        cat: 'Wellness',
        desc: 'Tranquil low-lit travertine wellness sanctuary housing heated marble loungers, vitality hydro-pool, cedar sauna, and private treatment suites.',
        services: ['Couples Treatment Suites', 'Heated Vitality Pool', 'Nordic Cedar Sauna & Steam', 'Ayurvedic & Botanical Rituals'],
        resReq: 1,
        restr: 'Quiet sanctuary (ages 16+). Thermal circuit complimentary for Suite bookings.',
        pos: [7.5, 25.0, -4.5],
        cam: [6.8, 26.8, -4.4],
        rect: { x: 580, y: 35, w: 340, h: 145 },
        hours: [['Daily', '09:00', '21:30', 'Last treatment appointment at 20:15']],
      },
      {
        id: 'fac-gym',
        fl: 'fl-6',
        slug: 'skyline-performance-gym',
        name: 'Skyline Performance Gym & Movement Studio',
        cat: 'Wellness',
        desc: 'Panoramic triple-glazed fitness studio outfitted with wood-trimmed endurance machines, free-weight racks, and yoga reformer alcove.',
        services: ['24/7 Keycard Resident Access', 'Wood-Trim Cardio Machines', 'Private Reformer & Yoga Deck', 'Chilled Electrolytes & Towels'],
        resReq: 0,
        restr: '24/7 resident access with suite keycard.',
        pos: [-7.0, 25.0, 4.5],
        cam: [-6.4, 26.8, 4.6],
        rect: { x: 80, y: 245, w: 360, h: 135 },
        hours: [['Daily', '00:00', '23:59', 'Certified trainer 06:30 – 20:00']],
      },
      {
        id: 'fac-terrace',
        fl: 'fl-6',
        slug: 'sunset-champagne-terrace',
        name: 'Sunset Horizon Rooftop Terrace',
        cat: 'Outdoor',
        desc: 'Open-air stone deck with sunken gas fire bowls, curved linen banquettes, acoustic chill curation, and 270° ocean sunset sightlines.',
        services: ['Craft Coastal Aperitifs', 'Sunken Fire-Bowl Lounges', 'Curated Acoustic Sunset', 'Private Stargazing Corner'],
        resReq: 0,
        restr: 'Priority evening lounge tables held for hotel residents.',
        pos: [5.5, 25.0, 4.5],
        cam: [4.8, 27.0, 4.5],
        rect: { x: 480, y: 245, w: 440, h: 135 },
        hours: [['Daily', '16:30', '00:30', 'Weather permitting for open deck']],
      },
    ];

    const insertFac = db.prepare(
      `INSERT INTO hotel_facilities (id, hotel_id, floor_id, slug, name, category, description, services_json, reservation_required, usage_restrictions, position_3d_json, camera_target_json, plan_rect_json, glb_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`
    );
    const insertHour = db.prepare(
      `INSERT INTO facility_hours (id, facility_id, day_range, open_time, close_time, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    );

    const facilityPhotoMap: Record<string, string[]> = {
      'grand-reception': ['lobby-atrium', 'lobby-evening'],
      'brasserie-solis': ['fac-dining-solis', 'fac-dining-terrace'],
      'cafe-aurelia': ['fac-cafe-espresso', 'fac-cafe-wood'],
      'salon-prive': ['fac-salon-prive'],
      'aurelia-boardroom': ['fac-boardroom'],
      'infinity-sky-pool': ['fac-infinity-pool', 'fac-pool-coast'],
      'thermal-spa-hammam': ['fac-spa-thermal', 'fac-spa-plunge'],
      'skyline-performance-gym': ['fac-gym-skyline'],
      'sunset-champagne-terrace': ['fac-sunset-terrace', 'hero-dusk'],
    };

    const insertFacMediaOrdered = db.prepare(
      `INSERT INTO facility_media (id, facility_id, title, image_url, is_illustrative_render, sort_order)
       VALUES (?, ?, ?, ?, 1, ?)`
    );

    for (const f of facilitiesSeed) {
      insertFac.run(
        f.id,
        hotelId,
        f.fl,
        f.slug,
        f.name,
        f.cat,
        f.desc,
        JSON.stringify(f.services),
        f.resReq,
        f.restr,
        JSON.stringify(f.pos),
        JSON.stringify(f.cam),
        JSON.stringify(f.rect)
      );
      f.hours.forEach(([dr, o, c, n], idx) => {
        insertHour.run(`fh-${f.id}-${idx}`, f.id, dr, o, c, n);
      });
      const photoSlugs = facilityPhotoMap[f.slug] || ['hero-dusk'];
      photoSlugs.forEach((pSlug, idx) => {
        insertFacMediaOrdered.run(`fm-${f.id}-${idx}`, f.id, f.name, `/images/hotel/${pSlug}-1280.webp`, idx);
      });
    }

    // Admin roles & user using env defaults (salted scrypt hash)
    const roleId = 'role-owner-admin';
    db.prepare(`INSERT INTO admin_roles (id, name, permissions_json) VALUES (?, ?, ?)`).run(
      roleId,
      'Hotel Owner & Revenue Manager',
      JSON.stringify(['*'])
    );

    const adminEmail = process.env.ADMIN_DEMO_EMAIL || 'concierge.admin@thegrandhotel.example';
    const adminPassword = process.env.ADMIN_DEMO_PASSWORD || 'GrandHotel!2026';

    db.prepare(
      `INSERT INTO admin_users (id, role_id, email, full_name, password_hash, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`
    ).run(
      crypto.randomUUID(),
      roleId,
      adminEmail,
      'Aurelia Managing Concierge',
      hashPassword(adminPassword)
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
