'use client';

import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertTriangle, ShieldCheck, Printer, ArrowLeft } from 'lucide-react';
import { addDays, formatMoney } from '@/lib/format';
import { useHotel } from '@/store/HotelContext';

interface AvailableCategory {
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

interface HoldResponse {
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
}

export function BookingModal() {
  const { snapshot, bookingModalOpen, closeBookingModal, bookingPrefill } = useHotel();

  const tomorrow = addDays(new Date().toISOString().slice(0, 10), 2);
  const defaultOut = addDays(tomorrow, 2);

  const [step, setStep] = useState<'search' | 'guest' | 'payment' | 'receipt'>('search');
  const [checkIn, setCheckIn] = useState(tomorrow);
  const [checkOut, setCheckOut] = useState(defaultOut);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [floorFilter, setFloorFilter] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<AvailableCategory[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<AvailableCategory | null>(null);

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [hold, setHold] = useState<HoldResponse | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<{
    paymentId: string;
    providerOrderId: string;
    amountPaise: number;
    currency: string;
  } | null>(null);
  const [receipt, setReceipt] = useState<Record<string, unknown> | null>(null);

  const runSearch = async (inDate = checkIn, outDate = checkOut, guestAdults = adults) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkIn: inDate,
          checkOut: outDate,
          adults: guestAdults,
          children,
          floorNumber: floorFilter ? Number(floorFilter) : null,
          categorySlug: bookingPrefill.categorySlug || null,
        }),
      });
      const data = (await res.json()) as { categories?: AvailableCategory[]; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not query availability.');
        setResults([]);
      } else {
        setResults(data.categories || []);
        if (bookingPrefill.roomId && data.categories) {
          for (const cat of data.categories) {
            const match = cat.availableRooms.find((r) => r.roomId === bookingPrefill.roomId);
            if (match) {
              setSelectedCategory(cat);
              setSelectedRoomId(match.roomId);
              break;
            }
          }
        }
      }
    } catch {
      setErrorMsg('Network error contacting availability engine.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bookingModalOpen) {
      const nextIn = bookingPrefill.checkIn || tomorrow;
      const nextOut = bookingPrefill.checkOut || defaultOut;
      const nextAdults = bookingPrefill.adults || 2;
      setCheckIn(nextIn);
      setCheckOut(nextOut);
      setAdults(nextAdults);
      setStep('search');
      setErrorMsg(null);
      runSearch(nextIn, nextOut, nextAdults);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingModalOpen]);

  if (!bookingModalOpen) return null;

  const handleChooseRoom = (cat: AvailableCategory, roomId: string) => {
    setSelectedCategory(cat);
    setSelectedRoomId(roomId);
    setStep('guest');
    setErrorMsg(null);
  };

  const handleHoldAndPayInit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const holdRes = await fetch('/api/bookings/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: selectedRoomId,
          checkIn,
          checkOut,
          adults,
          children,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
        }),
      });
      const holdData = (await holdRes.json()) as HoldResponse & { error?: string };
      if (!holdRes.ok) {
        setErrorMsg(holdData.error || 'Unable to reserve this room.');
        return;
      }
      setHold(holdData);

      const idemKey = `idem_${holdData.bookingReference}_${Date.now()}`;
      const payRes = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: holdData.bookingReference,
          accessToken: holdData.accessToken,
          idempotencyKey: idemKey,
        }),
      });
      const payData = (await payRes.json()) as {
        paymentId: string;
        providerOrderId: string;
        amountPaise: number;
        currency: string;
        error?: string;
      };
      if (!payRes.ok) {
        setErrorMsg(payData.error || 'Could not initiate sandbox payment.');
        return;
      }
      setPaymentOrder(payData);
      setStep('payment');
    } catch {
      setErrorMsg('Reservation hold failed due to network error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxOutcome = async (outcome: 'success' | 'fail') => {
    if (!hold || !paymentOrder) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const simRes = await fetch('/api/payments/sandbox-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: hold.bookingReference,
          accessToken: hold.accessToken,
          providerOrderId: paymentOrder.providerOrderId,
          outcome,
        }),
      });
      const simData = (await simRes.json()) as { status?: string; error?: string };
      if (!simRes.ok) {
        setErrorMsg(simData.error || 'Sandbox webhook error');
        return;
      }

      const recRes = await fetch(
        `/api/reservations/${encodeURIComponent(hold.bookingReference)}?token=${encodeURIComponent(hold.accessToken)}`,
        { cache: 'no-store' }
      );
      const recData = (await recRes.json()) as Record<string, unknown>;
      if (recRes.ok) {
        setReceipt(recData);
        setStep('receipt');
      } else {
        setErrorMsg(String(recData.error || 'Unable to load updated reservation status.'));
      }
    } catch {
      setErrorMsg('Payment webhook verification error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090807]/85 p-3 sm:p-6 backdrop-blur-md"
      role="dialog"
      aria-label="Suite Availability and Transactional Reservation"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#d6b26e]/40 bg-[#15120f] text-[#f5ecd9] shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-[#d6b26e]/20 px-5 py-3.5">
          <div>
            <p className="text-[10px] tracking-[0.24em] text-[#d6b26e] uppercase">
              Direct Concierge Reservation Engine · Sandbox Payments
            </p>
            <h2 className="font-serif text-xl text-[#fff8ed]">{snapshot.hotel.name} — Reserve Your Stay</h2>
          </div>
          <button
            type="button"
            onClick={closeBookingModal}
            aria-label="Close booking modal"
            className="rounded-full border border-white/15 p-1.5 text-[#ded2be] hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {errorMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-950/45 px-4 py-2.5 text-xs text-red-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 'search' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runSearch();
                }}
                className="grid gap-3 rounded-xl border border-white/10 bg-[#1c1712] p-4 sm:grid-cols-5"
              >
                <div>
                  <label className="block text-[11px] text-[#baa98f]" htmlFor="bk-in">
                    Check-In
                  </label>
                  <input
                    id="bk-in"
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#110e0c] px-2.5 py-1.5 text-xs text-[#fff7e8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#baa98f]" htmlFor="bk-out">
                    Check-Out
                  </label>
                  <input
                    id="bk-out"
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#110e0c] px-2.5 py-1.5 text-xs text-[#fff7e8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#baa98f]" htmlFor="bk-adults">
                    Adults
                  </label>
                  <select
                    id="bk-adults"
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#110e0c] px-2.5 py-1.5 text-xs text-[#fff7e8]"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} Adults
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#baa98f]" htmlFor="bk-floor">
                    Floor Preference
                  </label>
                  <select
                    id="bk-floor"
                    value={floorFilter}
                    onChange={(e) => setFloorFilter(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#110e0c] px-2.5 py-1.5 text-xs text-[#fff7e8]"
                  >
                    <option value="">All Guest Floors</option>
                    {[1, 2, 3, 4].map((fl) => (
                      <option key={fl} value={fl}>
                        Level 0{fl}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-[#d6b26e] py-2 text-xs font-semibold text-[#17120c] hover:bg-[#e6c37b]"
                  >
                    {loading ? 'Checking...' : 'Check Availability'}
                  </button>
                </div>
              </form>

              {results.length === 0 && !loading && (
                <p className="rounded-xl border border-white/10 bg-[#1c1712] p-5 text-center text-sm text-[#cfc2ae]">
                  No rooms match these criteria or dates. Please adjust check-in/out dates or guest count.
                </p>
              )}

              <div className="space-y-3">
                {results.map((cat) => (
                  <div
                    key={cat.categoryId}
                    className="rounded-xl border border-[#d6b26e]/25 bg-[#1b1612] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg text-[#fff7e8]">{cat.categoryName}</h3>
                        <p className="text-xs text-[#cbb99e]">
                          {cat.areaSqm} m² · {cat.bedConfig} · {cat.viewType}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-semibold text-[#e8c37b]">
                          {formatMoney(cat.totalPaise, snapshot.hotel.currency)}
                        </p>
                        <p className="text-[11px] text-[#a89a84]">
                          {cat.nights} nights incl. 18% tax & concierge fee
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                      {cat.availableRooms.map((rm) => (
                        <button
                          key={rm.roomId}
                          type="button"
                          onClick={() => handleChooseRoom(cat, rm.roomId)}
                          className="rounded-lg border border-[#d6b26e]/45 bg-[#251e18] px-3 py-1.5 text-left text-xs text-[#f5e7cf] transition hover:border-[#f2cf88] hover:bg-[#31271e]"
                        >
                          <span className="font-semibold text-[#e8c37b]">Select Room {rm.roomNumber}</span>
                          <span className="ml-2 text-[11px] text-[#cbb99e]">
                            L0{rm.floorNumber} · {rm.hasBathtub ? 'Shower + Tub' : 'Rain Shower'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'guest' && selectedCategory && (
            <form onSubmit={handleHoldAndPayInit} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep('search')}
                className="inline-flex items-center gap-1 text-xs text-[#d6b26e] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Change Room or Dates
              </button>

              <div className="rounded-xl border border-[#d6b26e]/30 bg-[#1c1712] p-4 text-xs">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-serif text-base text-[#fff7e8]">{selectedCategory.categoryName}</p>
                    <p className="text-[#cbb99e]">
                      {checkIn} → {checkOut} ({selectedCategory.nights} nights · {adults} Adults)
                    </p>
                  </div>
                  <div className="text-right space-y-0.5">
                    <div>
                      Stay Subtotal: {formatMoney(selectedCategory.subtotalPaise, snapshot.hotel.currency)}
                    </div>
                    <div className="text-[#a89a84]">
                      GST (18%): {formatMoney(selectedCategory.taxPaise, snapshot.hotel.currency)} · Fee:{' '}
                      {formatMoney(selectedCategory.serviceFeePaise, snapshot.hotel.currency)}
                    </div>
                    <div className="text-sm font-semibold text-[#e8c37b]">
                      Total Due: {formatMoney(selectedCategory.totalPaise, snapshot.hotel.currency)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#cbb99e]" htmlFor="bk-gname">
                    Guest Full Name *
                  </label>
                  <input
                    id="bk-gname"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#100d0b] px-3 py-2 text-sm text-[#fff7e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#cbb99e]" htmlFor="bk-gemail">
                    Email Address *
                  </label>
                  <input
                    id="bk-gemail"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="aarav@example.com"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#100d0b] px-3 py-2 text-sm text-[#fff7e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#cbb99e]" htmlFor="bk-gphone">
                    Mobile Phone *
                  </label>
                  <input
                    id="bk-gphone"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98200 11223"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#100d0b] px-3 py-2 text-sm text-[#fff7e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#cbb99e]" htmlFor="bk-req">
                    Special Requests (Optional)
                  </label>
                  <input
                    id="bk-req"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Late arrival concierge, feather-free pillows"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#100d0b] px-3 py-2 text-sm text-[#fff7e8]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#d6b26e] py-2.5 text-sm font-semibold text-[#17120c] hover:bg-[#e7c580]"
              >
                {loading ? 'Placing Transactional Room Hold...' : 'Lock Room & Continue to Sandbox Payment'}
              </button>
            </form>
          )}

          {step === 'payment' && hold && paymentOrder && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#d6b26e]/40 bg-[#1c1712] p-4">
                <div className="flex items-center gap-2 text-[#e8c37b]">
                  <ShieldCheck className="h-5 w-5" />
                  <h3 className="font-serif text-lg">
                    15-Minute Hold Active · Reference {hold.bookingReference}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#cfc2ad]">
                  Room {hold.roomNumber} ({hold.categoryName}) is locked in our SQLite inventory while awaiting
                  signed payment authorization. No real card charges are made in Sandbox Mode.
                </p>
                <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                  <span>Sandbox Order ID: <code className="text-[#e8c37b]">{paymentOrder.providerOrderId}</code></span>
                  <span className="font-semibold text-sm text-[#fff7e8]">
                    Amount: {formatMoney(paymentOrder.amountPaise, paymentOrder.currency)}
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSandboxOutcome('success')}
                  className="rounded-xl bg-[#d6b26e] px-4 py-3 text-xs font-semibold text-[#17120c] hover:bg-[#e6c37b]"
                >
                  {loading ? 'Verifying Webhook...' : 'Complete Test Payment (Sandbox Success)'}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSandboxOutcome('fail')}
                  className="rounded-xl border border-red-400/50 bg-red-950/35 px-4 py-3 text-xs font-semibold text-red-200 hover:bg-red-950/60"
                >
                  Simulate Declined Card (Sandbox Failure)
                </button>
              </div>
            </div>
          )}

          {step === 'receipt' && receipt && (
            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 ${
                  receipt.status === 'CONFIRMED'
                    ? 'border-emerald-400/40 bg-emerald-950/30'
                    : 'border-red-400/40 bg-red-950/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-5 w-5 ${receipt.status === 'CONFIRMED' ? 'text-emerald-400' : 'text-red-400'}`}
                    />
                    <div>
                      <p className="text-xs tracking-wider uppercase opacity-80">Reservation Status</p>
                      <h3 className="font-serif text-xl text-[#fff8ec]">
                        {String(receipt.bookingReference)} — {String(receipt.status)}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Receipt
                  </button>
                </div>
              </div>

              <div className="grid gap-4 rounded-xl border border-white/10 bg-[#1b1612] p-4 text-xs sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="text-[10px] tracking-widest text-[#d6b26e] uppercase">Stay Summary</p>
                  <p className="font-semibold text-[#fff7e8]">{String(receipt.roomName)}</p>
                  <p>
                    Check-In: {String(receipt.checkIn)} ({snapshot.hotel.checkInTime})
                  </p>
                  <p>
                    Check-Out: {String(receipt.checkOut)} ({snapshot.hotel.checkOutTime})
                  </p>
                  <p>
                    Guest: {String(receipt.guestName)} ({String(receipt.guestEmail)})
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10px] tracking-widest text-[#d6b26e] uppercase">Verification & Billing</p>
                  <p>
                    Private Token:{' '}
                    <code className="break-all rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-[#e8c37b]">
                      {hold?.accessToken}
                    </code>
                  </p>
                  <p>
                    Total Paid: <strong>{formatMoney(Number(receipt.totalPaise), String(receipt.currency))}</strong>
                  </p>
                  <p className="text-[#a89a84]">Save your Reference & Token to view or cancel this stay later.</p>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                {receipt.status === 'PAYMENT_FAILED' && (
                  <button
                    type="button"
                    onClick={() => setStep('search')}
                    className="rounded-full border border-[#d6b26e]/60 px-4 py-2 text-xs text-[#f5e7cf]"
                  >
                    Retry Another Date or Room
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeBookingModal}
                  className="rounded-full bg-[#d6b26e] px-5 py-2 text-xs font-semibold text-[#17120c]"
                >
                  Return to Sanctuary Showcase
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
