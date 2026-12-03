import crypto from 'node:crypto';
import { getDb, getPropertySnapshot } from '@/lib/db';
import { daysBetween } from '@/lib/format';

export interface AvailabilitySearchInput {
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
  floorNumber?: number | null;
  categorySlug?: string | null;
}

export interface AvailableCategorySummary {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  tagline: string;
  areaSqm: number;
  bedConfig: string;
  viewType: string;
  nightlyRatePaise: number;
  nights: number;
  subtotalPaise: number;
  taxPaise: number;
  serviceFeePaise: number;
  totalPaise: number;
  availableRooms: Array<{
    roomId: string;
    roomNumber: string;
    roomName: string;
    floorNumber: number;
    hasBathtub: boolean;
    hasWalkInShower: boolean;
    stoneFinish: string;
  }>;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateStayDates(checkIn: string, checkOut: string): { valid: boolean; error?: string; nights: number } {
  if (!DATE_RE.test(checkIn) || !DATE_RE.test(checkOut)) {
    return { valid: false, error: 'Dates must be in YYYY-MM-DD format.', nights: 0 };
  }
  const todayIso = new Date().toISOString().slice(0, 10);
  if (checkIn < todayIso) {
    return { valid: false, error: 'Check-in date cannot be in the past.', nights: 0 };
  }
  const nights = daysBetween(checkIn, checkOut);
  if (nights < 1 || nights > 30) {
    return { valid: false, error: 'Stay length must be between 1 and 30 nights.', nights: 0 };
  }
  return { valid: true, nights };
}

export function expireStaleHolds(): void {
  const db = getDb();
  const nowIso = new Date().toISOString();

  db.prepare(
    `UPDATE reservation_holds
     SET released_at = ?
     WHERE released_at IS NULL AND expires_at <= ?`
  ).run(nowIso, nowIso);

  db.prepare(
    `UPDATE reservations
     SET status = 'EXPIRED', updated_at = ?
     WHERE status = 'PENDING_PAYMENT'
       AND id IN (
         SELECT reservation_id FROM reservation_holds WHERE released_at IS NOT NULL
       )
       AND id NOT IN (
         SELECT reservation_id FROM reservation_holds WHERE released_at IS NULL
       )`
  ).run(nowIso);
}

export function getUnavailableRoomIds(checkIn: string, checkOut: string): Set<string> {
  const db = getDb();
  expireStaleHolds();
  const nowIso = new Date().toISOString();

  const unavailable = new Set<string>();

  const statusRows = db
    .prepare(`SELECT id FROM rooms WHERE status != 'AVAILABLE'`)
    .all() as Array<{ id: string }>;
  statusRows.forEach((r) => unavailable.add(r.id));

  const blockRows = db
    .prepare(
      `SELECT room_id FROM availability_blocks
       WHERE start_date < ? AND end_date > ?`
    )
    .all(checkOut, checkIn) as Array<{ room_id: string }>;
  blockRows.forEach((r) => unavailable.add(r.room_id));

  const resRows = db
    .prepare(
      `SELECT rr.room_id
       FROM reservation_rooms rr
       JOIN reservations r ON r.id = rr.reservation_id
       WHERE r.status = 'CONFIRMED'
         AND r.check_in < ? AND r.check_out > ?`
    )
    .all(checkOut, checkIn) as Array<{ room_id: string }>;
  resRows.forEach((r) => unavailable.add(r.room_id));

  const holdRows = db
    .prepare(
      `SELECT room_id
       FROM reservation_holds
       WHERE released_at IS NULL AND expires_at > ?
         AND check_in < ? AND check_out > ?`
    )
    .all(nowIso, checkOut, checkIn) as Array<{ room_id: string }>;
  holdRows.forEach((r) => unavailable.add(r.room_id));

  return unavailable;
}

export function computeStayPricing(
  nightlyRatePaise: number,
  nights: number,
  taxBps: number,
  serviceFeePaise: number
): { subtotalPaise: number; taxPaise: number; serviceFeePaise: number; totalPaise: number } {
  const subtotalPaise = nightlyRatePaise * nights;
  const taxPaise = Math.round((subtotalPaise * taxBps) / 10000);
  const totalPaise = subtotalPaise + taxPaise + serviceFeePaise;
  return { subtotalPaise, taxPaise, serviceFeePaise, totalPaise };
}

export function searchAvailability(input: AvailabilitySearchInput): {
  nights: number;
  currency: string;
  categories: AvailableCategorySummary[];
} {
  const check = validateStayDates(input.checkIn, input.checkOut);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid dates');
  }

  const snapshot = getPropertySnapshot();
  const blockedIds = getUnavailableRoomIds(input.checkIn, input.checkOut);
  const children = input.children ?? 0;
  const totalGuests = input.adults + children;

  const categories: AvailableCategorySummary[] = [];

  for (const cat of snapshot.categories) {
    if (input.categorySlug && cat.slug !== input.categorySlug) continue;
    if (input.adults > cat.maxAdults || children > cat.maxChildren || totalGuests > cat.maxOccupancy) {
      continue;
    }

    const availableRooms = snapshot.rooms
      .filter((r) => {
        if (r.categoryId !== cat.id) return false;
        if (input.floorNumber !== undefined && input.floorNumber !== null && r.floorNumber !== input.floorNumber) {
          return false;
        }
        return !blockedIds.has(r.id);
      })
      .map((r) => ({
        roomId: r.id,
        roomNumber: r.roomNumber,
        roomName: r.name,
        floorNumber: r.floorNumber,
        hasBathtub: r.bathroom.hasBathtub,
        hasWalkInShower: r.bathroom.hasWalkInShower,
        stoneFinish: r.bathroom.stoneFinish,
      }));

    if (availableRooms.length === 0) continue;

    const pricing = computeStayPricing(
      cat.nightlyRatePaise,
      check.nights,
      snapshot.hotel.taxBps,
      snapshot.hotel.serviceFeePaise
    );

    categories.push({
      categoryId: cat.id,
      categorySlug: cat.slug,
      categoryName: cat.name,
      tagline: cat.tagline,
      areaSqm: cat.areaSqm,
      bedConfig: cat.bedConfig,
      viewType: cat.viewType,
      nightlyRatePaise: cat.nightlyRatePaise,
      nights: check.nights,
      ...pricing,
      availableRooms,
    });
  }

  return {
    nights: check.nights,
    currency: snapshot.hotel.currency,
    categories,
  };
}

export interface CreateHoldInput {
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
}

export class BookingConflictError extends Error {
  status = 409;
}

export function createReservationHold(input: CreateHoldInput): {
  reservationId: string;
  bookingReference: string;
  accessToken: string;
  roomNumber: string;
  categoryName: string;
  nights: number;
  subtotalPaise: number;
  taxPaise: number;
  serviceFeePaise: number;
  totalPaise: number;
  currency: string;
  expiresAt: string;
} {
  const dateCheck = validateStayDates(input.checkIn, input.checkOut);
  if (!dateCheck.valid) {
    throw new Error(dateCheck.error);
  }
  if (!input.guestName.trim() || !input.guestEmail.includes('@') || !input.guestPhone.trim()) {
    throw new Error('Valid guest full name, email, and phone number are required.');
  }

  const db = getDb();
  const snapshot = getPropertySnapshot();
  const room = snapshot.rooms.find((r) => r.id === input.roomId || r.roomNumber === input.roomId);
  if (!room) {
    throw new Error('Selected room was not found.');
  }
  const category = snapshot.categories.find((c) => c.id === room.categoryId);
  if (!category) {
    throw new Error('Room category configuration missing.');
  }
  if (
    input.adults < 1 ||
    input.adults > category.maxAdults ||
    input.children > category.maxChildren ||
    input.adults + input.children > category.maxOccupancy
  ) {
    throw new Error(`Guest count exceeds ${category.name} maximum occupancy (${category.maxOccupancy}).`);
  }

  const nowIso = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  // Atomic transactional lock in SQLite prevents race-condition double booking
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `UPDATE reservation_holds SET released_at = ? WHERE released_at IS NULL AND expires_at <= ?`
    ).run(nowIso, nowIso);

    const statusRow = db
      .prepare(`SELECT status FROM rooms WHERE id = ?`)
      .get(room.id) as { status: string } | undefined;
    if (!statusRow || statusRow.status !== 'AVAILABLE') {
      throw new BookingConflictError(`Room ${room.roomNumber} is currently unavailable (${statusRow?.status ?? 'missing'}).`);
    }

    const blockConflict = db
      .prepare(`SELECT id FROM availability_blocks WHERE room_id = ? AND start_date < ? AND end_date > ? LIMIT 1`)
      .get(room.id, input.checkOut, input.checkIn);
    if (blockConflict) {
      throw new BookingConflictError(`Room ${room.roomNumber} is blocked by hotel operations for these dates.`);
    }

    const bookedConflict = db
      .prepare(
        `SELECT r.booking_reference
         FROM reservation_rooms rr
         JOIN reservations r ON r.id = rr.reservation_id
         WHERE rr.room_id = ? AND r.status = 'CONFIRMED'
           AND r.check_in < ? AND r.check_out > ?
         LIMIT 1`
      )
      .get(room.id, input.checkOut, input.checkIn);
    if (bookedConflict) {
      throw new BookingConflictError(`Room ${room.roomNumber} is already reserved for overlapping dates.`);
    }

    const holdConflict = db
      .prepare(
        `SELECT id FROM reservation_holds
         WHERE room_id = ? AND released_at IS NULL AND expires_at > ?
           AND check_in < ? AND check_out > ?
         LIMIT 1`
      )
      .get(room.id, nowIso, input.checkOut, input.checkIn);
    if (holdConflict) {
      throw new BookingConflictError(`Room ${room.roomNumber} is temporarily held by another guest checkout.`);
    }

    const pricing = computeStayPricing(
      category.nightlyRatePaise,
      dateCheck.nights,
      snapshot.hotel.taxBps,
      snapshot.hotel.serviceFeePaise
    );

    const guestId = crypto.randomUUID();
    db.prepare(`INSERT INTO guests (id, full_name, email, phone) VALUES (?, ?, ?, ?)`).run(
      guestId,
      input.guestName.trim(),
      input.guestEmail.trim().toLowerCase(),
      input.guestPhone.trim()
    );

    const reservationId = crypto.randomUUID();
    const bookingReference = `GH-${new Date().getFullYear().toString().slice(-2)}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;
    const accessToken = crypto.randomBytes(24).toString('hex');

    db.prepare(
      `INSERT INTO reservations (
        id, booking_reference, hotel_id, guest_id, check_in, check_out, nights, adults, children,
        special_requests, subtotal_paise, tax_paise, service_fee_paise, total_paise, currency, status, access_token
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_PAYMENT', ?)`
    ).run(
      reservationId,
      bookingReference,
      snapshot.hotel.id,
      guestId,
      input.checkIn,
      input.checkOut,
      dateCheck.nights,
      input.adults,
      input.children,
      (input.specialRequests || '').trim().slice(0, 500),
      pricing.subtotalPaise,
      pricing.taxPaise,
      pricing.serviceFeePaise,
      pricing.totalPaise,
      snapshot.hotel.currency,
      accessToken
    );

    db.prepare(
      `INSERT INTO reservation_rooms (id, reservation_id, room_id, category_id, rate_plan_id, nightly_rate_paise)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      reservationId,
      room.id,
      category.id,
      category.ratePlanId,
      category.nightlyRatePaise
    );

    db.prepare(
      `INSERT INTO reservation_holds (id, room_id, reservation_id, check_in, check_out, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(crypto.randomUUID(), room.id, reservationId, input.checkIn, input.checkOut, expiresAt);

    db.prepare(
      `INSERT INTO booking_status_history (id, reservation_id, from_status, to_status, note)
       VALUES (?, ?, NULL, 'PENDING_PAYMENT', ?)`
    ).run(crypto.randomUUID(), reservationId, `15-minute checkout hold created for Room ${room.roomNumber}.`);

    db.exec('COMMIT');

    return {
      reservationId,
      bookingReference,
      accessToken,
      roomNumber: room.roomNumber,
      categoryName: category.name,
      nights: dateCheck.nights,
      ...pricing,
      currency: snapshot.hotel.currency,
      expiresAt,
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getReservationByRefAndToken(bookingReference: string, accessToken: string) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT res.*, g.full_name AS guest_name, g.email AS guest_email, g.phone AS guest_phone,
              rm.room_number, rm.name AS room_name, f.floor_number,
              c.name AS category_name, c.bed_config, c.area_sqm, rr.nightly_rate_paise,
              b.has_bathtub, b.stone_finish
       FROM reservations res
       JOIN guests g ON g.id = res.guest_id
       JOIN reservation_rooms rr ON rr.reservation_id = res.id
       JOIN rooms rm ON rm.id = rr.room_id
       JOIN hotel_floors f ON f.id = rm.floor_id
       JOIN room_categories c ON c.id = rr.category_id
       JOIN bathrooms b ON b.room_id = rm.id
       WHERE res.booking_reference = ?
       LIMIT 1`
    )
    .get(bookingReference) as Record<string, unknown> | undefined;

  if (!row) return null;

  const expected = Buffer.from(String(row.access_token));
  const provided = Buffer.from(accessToken || '');
  if (expected.length === 0 || expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    return 'UNAUTHORIZED' as const;
  }

  const payment = db
    .prepare(`SELECT provider, provider_order_id, provider_payment_id, status, amount_paise, refund_amount_paise, updated_at FROM payments WHERE reservation_id = ? ORDER BY created_at DESC LIMIT 1`)
    .get(String(row.id)) as Record<string, unknown> | undefined;

  const history = db
    .prepare(`SELECT from_status, to_status, note, changed_at FROM booking_status_history WHERE reservation_id = ? ORDER BY changed_at ASC`)
    .all(String(row.id)) as Array<Record<string, unknown>>;

  return {
    id: String(row.id),
    bookingReference: String(row.booking_reference),
    status: String(row.status),
    checkIn: String(row.check_in),
    checkOut: String(row.check_out),
    nights: Number(row.nights),
    adults: Number(row.adults),
    children: Number(row.children),
    specialRequests: String(row.special_requests),
    subtotalPaise: Number(row.subtotal_paise),
    taxPaise: Number(row.tax_paise),
    serviceFeePaise: Number(row.service_fee_paise),
    totalPaise: Number(row.total_paise),
    currency: String(row.currency),
    guestName: String(row.guest_name),
    guestEmail: String(row.guest_email),
    guestPhone: String(row.guest_phone),
    roomNumber: String(row.room_number),
    roomName: String(row.room_name),
    floorNumber: Number(row.floor_number),
    categoryName: String(row.category_name),
    bedConfig: String(row.bed_config),
    areaSqm: Number(row.area_sqm),
    nightlyRatePaise: Number(row.nightly_rate_paise),
    hasBathtub: Boolean(row.has_bathtub),
    stoneFinish: String(row.stone_finish),
    createdAt: String(row.created_at),
    payment: payment
      ? {
          provider: String(payment.provider),
          orderId: String(payment.provider_order_id),
          paymentId: payment.provider_payment_id ? String(payment.provider_payment_id) : null,
          status: String(payment.status),
          amountPaise: Number(payment.amount_paise),
          refundAmountPaise: Number(payment.refund_amount_paise),
        }
      : null,
    history: history.map((h) => ({
      fromStatus: h.from_status ? String(h.from_status) : null,
      toStatus: String(h.to_status),
      note: String(h.note),
      changedAt: String(h.changed_at),
    })),
  };
}
