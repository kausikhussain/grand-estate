'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/format';
import type { PropertySnapshot } from '@/types/hotel';

type AdminTab = 'property' | 'rooms' | 'facilities' | 'blocks' | 'reservations';

export default function AdminDashboardPage() {
  const [user, setUser] = useState<{ email: string; fullName: string; role: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('rooms');
  const [snapshot, setSnapshot] = useState<PropertySnapshot | null>(null);
  const [blocks, setBlocks] = useState<Array<Record<string, unknown>>>([]);
  const [reservations, setReservations] = useState<Array<Record<string, unknown>>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Availability Block draft state
  const [blockRoomId, setBlockRoomId] = useState('rm-101');
  const [blockStart, setBlockStart] = useState('');
  const [blockEnd, setBlockEnd] = useState('');
  const [blockReason, setBlockReason] = useState('Annual Marble Resealing & Inspection');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = useCallback(async () => {
    const [propRes, blkRes, resRes] = await Promise.all([
      fetch('/api/property', { cache: 'no-store' }),
      fetch('/api/admin/blocks', { cache: 'no-store' }),
      fetch('/api/admin/reservations', { cache: 'no-store' }),
    ]);
    if (propRes.ok) setSnapshot((await propRes.json()) as PropertySnapshot);
    if (blkRes.ok) {
      const b = (await blkRes.json()) as { blocks?: Array<Record<string, unknown>> };
      setBlocks(b.blocks || []);
    }
    if (resRes.ok) {
      const r = (await resRes.json()) as {
        reservations?: Array<Record<string, unknown>>;
        auditLogs?: Array<Record<string, unknown>>;
      };
      setReservations(r.reservations || []);
      setAuditLogs(r.auditLogs || []);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/me', { cache: 'no-store' })
      .then(async (res) => {
        if (res.ok) {
          const data = (await res.json()) as {
            authenticated?: boolean;
            user: { email: string; fullName: string; role: string } | null;
          };
          if (data.authenticated && data.user) {
            setUser(data.user);
            await loadAll();
          }
        }
      })
      .finally(() => setAuthChecked(true));
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as {
      user?: { email: string; fullName: string; role: string };
      error?: string;
    };
    if (!res.ok || !data.user) {
      setLoginError(data.error || 'Authentication denied.');
      return;
    }
    setUser(data.user);
    await loadAll();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setUser(null);
    setPassword('');
  };

  const patchRoom = async (payload: Record<string, unknown>, label: string) => {
    const res = await fetch('/api/admin/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await loadAll();
      notify(label);
    } else {
      const d = (await res.json()) as { error?: string };
      notify(d.error || 'Update failed');
    }
  };

  const patchHotel = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!snapshot) return;
    const fd = new FormData(e.currentTarget);
    const res = await fetch('/api/admin/hotel', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(fd.get('name')),
        subtitle: String(fd.get('subtitle')),
        tagline: String(fd.get('tagline')),
        taxBps: Number(fd.get('taxBps')),
        serviceFeePaise: Number(fd.get('serviceFeePaise')),
      }),
    });
    if (res.ok) {
      await loadAll();
      notify('Property configuration updated in database.');
    }
  };

  const patchFacility = async (id: string, reservationRequired: boolean, usageRestrictions: string) => {
    const res = await fetch('/api/admin/facilities', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, reservationRequired, usageRestrictions }),
    });
    if (res.ok) {
      await loadAll();
      notify('Facility policies updated.');
    }
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomId: blockRoomId,
        startDate: blockStart,
        endDate: blockEnd,
        reason: blockReason,
      }),
    });
    const d = (await res.json()) as { blocks?: Array<Record<string, unknown>>; error?: string };
    if (res.ok) {
      setBlocks(d.blocks || []);
      notify('Room maintenance block recorded.');
    } else {
      notify(d.error || 'Could not create block');
    }
  };

  const handleDeleteBlock = async (id: string) => {
    const res = await fetch(`/api/admin/blocks?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      const d = (await res.json()) as { blocks?: Array<Record<string, unknown>> };
      setBlocks(d.blocks || []);
      notify('Availability block removed.');
    }
  };

  const handleReservationAction = async (reservationId: string, action: 'cancel' | 'refund') => {
    const res = await fetch('/api/admin/reservations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reservationId, action }),
    });
    if (res.ok) {
      await loadAll();
      notify(action === 'refund' ? 'Reservation cancelled & sandbox refund issued.' : 'Reservation cancelled.');
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0d1016] text-sm text-[#e6d5b8]">
        Verifying concierge admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0d1016] px-4 text-[#f5ecd9]">
        <div className="w-full max-w-md rounded-2xl border border-[#d6b26e]/35 bg-[#15120f] p-7 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-[0.26em] text-[#d6b26e] uppercase">
              Operations & Concierge CMS
            </span>
            <Link href="/" className="text-xs text-[#bcae96] hover:text-white">
              ← Return to Hotel Website
            </Link>
          </div>
          <h1 className="mt-2 font-serif text-2xl text-[#fff7e8]">THE GRAND HOTEL Admin</h1>
          <p className="mt-1 text-xs text-[#cfc2ad]">
            Authorized hotel management access for floors, room specs, bathroom toggles, pricing, and reservations.
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs text-[#cfc2ad]" htmlFor="adm-email">
                Admin Email
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="concierge.admin@thegrandhotel.example"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm text-[#fff7e8]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cfc2ad]" htmlFor="adm-pass">
                Password
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter concierge password"
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm text-[#fff7e8]"
              />
            </div>
            {loginError && (
              <p className="rounded-lg border border-red-400/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-[#d6b26e] py-2.5 text-xs font-semibold tracking-wider text-[#17120c] uppercase hover:bg-[#e8c682]"
            >
              Sign In to Admin Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0d0b] text-[#f5ecd9]">
      {/* Top Admin Navigation */}
      <header className="border-b border-[#d6b26e]/25 bg-[#15120f] px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[0.24em] text-[#d6b26e] uppercase">
              {user.role} · {user.email}
            </p>
            <h1 className="font-serif text-2xl text-[#fff8ec]">THE GRAND HOTEL — Operations & Content CMS</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-full border border-[#d6b26e]/50 px-4 py-1.5 text-xs text-[#f4e6ce] hover:border-[#f2cf88]"
            >
              View Live Hotel Website →
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/20 px-4 py-1.5 text-xs text-[#cfc2ad] hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        {toast && (
          <div className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-200">
            {toast}
          </div>
        )}

        {/* Section Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              ['rooms', 'Rooms, Bathrooms & Rates'],
              ['property', 'Property Metadata & Taxes'],
              ['facilities', 'Facilities & Policies'],
              ['blocks', 'Availability Blocks'],
              ['reservations', 'Reservations & Audit Logs'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                tab === key
                  ? 'border-[#e8c37b] bg-[#d6b26e] text-[#17120c] font-semibold'
                  : 'border-white/15 bg-[#191511] text-[#dfd2bc] hover:border-[#d6b26e]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: ROOMS, BATHROOMS & CATEGORY RATES */}
        {tab === 'rooms' && snapshot && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-5">
              <h2 className="font-serif text-lg text-[#fff7e8]">Category Nightly Tariffs</h2>
              <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {snapshot.categories.map((cat) => (
                  <div key={cat.id} className="rounded-xl border border-white/10 bg-[#1e1813] p-4 text-xs space-y-2">
                    <div className="font-semibold text-[#e8c37b]">{cat.name}</div>
                    <div>Current Nightly Rate: {formatMoney(cat.nightlyRatePaise, snapshot.hotel.currency)}</div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          patchRoom(
                            { categoryId: cat.id, nightlyRatePaise: cat.nightlyRatePaise + 100000 },
                            `Increased ${cat.name} rate by ₹1,000.`
                          )
                        }
                        className="rounded border border-white/20 px-2.5 py-1 hover:border-[#d6b26e]"
                      >
                        + ₹1,000
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          patchRoom(
                            {
                              categoryId: cat.id,
                              nightlyRatePaise: Math.max(500000, cat.nightlyRatePaise - 100000),
                            },
                            `Decreased ${cat.name} rate by ₹1,000.`
                          )
                        }
                        className="rounded border border-white/20 px-2.5 py-1 hover:border-[#d6b26e]"
                      >
                        - ₹1,000
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-5">
              <h2 className="font-serif text-lg text-[#fff7e8]">
                Room Units &amp; Bathroom Fixtures
              </h2>
              <p className="mt-0.5 text-xs text-[#bcae96]">
                Updating bathtub or vanity configuration here persists in SQLite and updates room detail displays on the main hotel showcase immediately.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-[#bcae96]">
                    <tr>
                      <th className="py-2 pr-3">Room</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Bathroom Finish</th>
                      <th className="py-2 pr-3">Bathtub</th>
                      <th className="py-2 pr-3">Double Vanity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {snapshot.rooms.map((rm) => (
                      <tr key={rm.id}>
                        <td className="py-2.5 pr-3 font-medium text-[#fff7e8]">
                          {rm.roomNumber} · L0{rm.floorNumber}
                        </td>
                        <td className="py-2.5 pr-3">
                          <select
                            aria-label={`Status for room ${rm.roomNumber}`}
                            value={rm.status}
                            onChange={(e) =>
                              patchRoom(
                                { roomId: rm.id, status: e.target.value },
                                `Updated Room ${rm.roomNumber} status to ${e.target.value}`
                              )
                            }
                            className="rounded border border-white/15 bg-[#100d0b] px-2 py-1 text-xs"
                          >
                            <option value="AVAILABLE">AVAILABLE</option>
                            <option value="MAINTENANCE">MAINTENANCE</option>
                            <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                          </select>
                        </td>
                        <td className="py-2.5 pr-3 text-[#d7cbb7]">{rm.bathroom.stoneFinish}</td>
                        <td className="py-2.5 pr-3">
                          <button
                            type="button"
                            onClick={() =>
                              patchRoom(
                                { roomId: rm.id, hasBathtub: !rm.bathroom.hasBathtub },
                                `Room ${rm.roomNumber} bathtub ${!rm.bathroom.hasBathtub ? 'enabled' : 'disabled'}`
                              )
                            }
                            className={`rounded-full border px-3 py-0.5 text-[11px] ${
                              rm.bathroom.hasBathtub
                                ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-200'
                                : 'border-white/20 bg-[#231d17] text-[#cfc2ad]'
                            }`}
                          >
                            {rm.bathroom.hasBathtub ? 'Bathtub Installed' : 'Shower Only'}
                          </button>
                        </td>
                        <td className="py-2.5 pr-3">
                          <button
                            type="button"
                            onClick={() =>
                              patchRoom(
                                { roomId: rm.id, hasDoubleVanity: !rm.bathroom.hasDoubleVanity },
                                `Room ${rm.roomNumber} double vanity toggled.`
                              )
                            }
                            className="rounded-full border border-white/20 px-2.5 py-0.5 text-[11px]"
                          >
                            {rm.bathroom.hasDoubleVanity ? 'Double Basin' : 'Single Basin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: PROPERTY METADATA */}
        {tab === 'property' && snapshot && (
          <form
            onSubmit={patchHotel}
            className="max-w-2xl space-y-4 rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-6 text-xs"
          >
            <h2 className="font-serif text-lg text-[#fff7e8]">Hotel Brand & Financial Rules</h2>
            <div>
              <label className="block text-[#cbb99e]">Property Title</label>
              <input
                name="name"
                defaultValue={snapshot.hotel.name}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[#cbb99e]">Subtitle / Demo Disclosure Banner</label>
              <input
                name="subtitle"
                defaultValue={snapshot.hotel.subtitle}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[#cbb99e]">Architectural Tagline</label>
              <input
                name="tagline"
                defaultValue={snapshot.hotel.tagline}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[#cbb99e]">Tax Rate (Basis Points, 1800 = 18%)</label>
                <input
                  name="taxBps"
                  type="number"
                  defaultValue={snapshot.hotel.taxBps}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[#cbb99e]">Concierge Service Fee (Paise)</label>
                <input
                  name="serviceFeePaise"
                  type="number"
                  defaultValue={snapshot.hotel.serviceFeePaise}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#d6b26e] px-5 py-2 text-xs font-semibold text-[#17120c]"
            >
              Save Hotel Settings
            </button>
          </form>
        )}

        {/* TAB 3: FACILITIES */}
        {tab === 'facilities' && snapshot && (
          <div className="grid gap-4 md:grid-cols-2">
            {snapshot.facilities.map((fac) => (
              <div key={fac.id} className="rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <h3 className="font-serif text-base text-[#fff7e8]">{fac.name}</h3>
                  <span className="text-[#d6b26e]">Level 0{fac.floorNumber}</span>
                </div>
                <p className="text-[#cbb99e]">{fac.usageRestrictions}</p>
                <button
                  type="button"
                  onClick={() => patchFacility(fac.id, !fac.reservationRequired, fac.usageRestrictions)}
                  className="rounded-full border border-white/20 px-3 py-1 hover:border-[#d6b26e]"
                >
                  Reservation Required: {fac.reservationRequired ? 'Yes (Toggle)' : 'No (Toggle)'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: AVAILABILITY BLOCKS */}
        {tab === 'blocks' && snapshot && (
          <div className="grid gap-6 md:grid-cols-2">
            <form
              onSubmit={handleCreateBlock}
              className="space-y-3 rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-5 text-xs"
            >
              <h2 className="font-serif text-lg text-[#fff7e8]">Block Dates for Room Maintenance</h2>
              <div>
                <label className="block text-[#cbb99e]">Target Room</label>
                <select
                  value={blockRoomId}
                  onChange={(e) => setBlockRoomId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2 text-sm"
                >
                  {snapshot.rooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.roomNumber} · {rm.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#cbb99e]">Start Date</label>
                  <input
                    type="date"
                    required
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[#cbb99e]">End Date</label>
                  <input
                    type="date"
                    required
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#cbb99e]">Operational Reason</label>
                <input
                  required
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0c0a] px-3 py-2"
                />
              </div>
              <button type="submit" className="rounded-full bg-[#d6b26e] px-5 py-2 font-semibold text-[#17120c]">
                Create Availability Block
              </button>
            </form>

            <div className="rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-5 text-xs">
              <h2 className="font-serif text-lg text-[#fff7e8]">Active Operational Date Blocks</h2>
              <div className="mt-3 space-y-2">
                {blocks.length === 0 && <p className="text-[#a89a84]">No blocked dates currently configured.</p>}
                {blocks.map((b) => (
                  <div
                    key={String(b.id)}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1e1813] p-3"
                  >
                    <div>
                      <div className="font-semibold text-[#e8c37b]">
                        Room {String(b.room_number)} · {String(b.start_date)} → {String(b.end_date)}
                      </div>
                      <div className="text-[#cbb99e]">{String(b.reason)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBlock(String(b.id))}
                      className="rounded-full border border-red-400/40 px-3 py-1 text-red-200 hover:bg-red-950/40"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: RESERVATIONS & AUDIT LOGS */}
        {tab === 'reservations' && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-5 text-xs">
              <h2 className="font-serif text-lg text-[#fff7e8]">Live Guest Reservations ({reservations.length})</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-white/10 text-[#bcae96]">
                    <tr>
                      <th className="py-2 pr-3">Reference</th>
                      <th className="py-2 pr-3">Guest</th>
                      <th className="py-2 pr-3">Room</th>
                      <th className="py-2 pr-3">Stay</th>
                      <th className="py-2 pr-3">Total</th>
                      <th className="py-2 pr-3">Status / Payment</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {reservations.map((r) => (
                      <tr key={String(r.id)}>
                        <td className="py-2 pr-3 font-mono text-[#e8c37b]">{String(r.booking_reference)}</td>
                        <td className="py-2 pr-3">
                          <div>{String(r.guest_name)}</div>
                          <div className="text-[10px] text-[#a89a84]">{String(r.guest_email)}</div>
                        </td>
                        <td className="py-2 pr-3">Room {String(r.room_number)}</td>
                        <td className="py-2 pr-3">
                          {String(r.check_in)} → {String(r.check_out)}
                        </td>
                        <td className="py-2 pr-3">
                          {formatMoney(Number(r.total_paise), String(r.currency))}
                        </td>
                        <td className="py-2 pr-3">
                          <span className="rounded bg-white/10 px-2 py-0.5">{String(r.status)}</span>{' '}
                          <span className="text-[10px] text-[#cbb99e]">({String(r.payment_status || 'N/A')})</span>
                        </td>
                        <td className="py-2 flex gap-1.5">
                          {String(r.status) !== 'CANCELLED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleReservationAction(String(r.id), 'cancel')}
                                className="rounded border border-white/20 px-2 py-0.5 hover:border-amber-400"
                              >
                                Cancel
                              </button>
                              {String(r.payment_status) === 'CAPTURED' && (
                                <button
                                  type="button"
                                  onClick={() => handleReservationAction(String(r.id), 'refund')}
                                  className="rounded border border-red-400/40 px-2 py-0.5 text-red-200"
                                >
                                  Sandbox Refund
                                </button>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl border border-[#d6b26e]/25 bg-[#16120f] p-5 text-xs">
              <h2 className="font-serif text-lg text-[#fff7e8]">Recent Admin Audit Trail</h2>
              <div className="mt-3 space-y-1.5 font-mono text-[11px] text-[#cfc2ad]">
                {auditLogs.map((a) => (
                  <div key={String(a.id)} className="border-b border-white/5 pb-1">
                    <span className="text-[#d6b26e]">[{String(a.created_at)}]</span> {String(a.actor_email)} →{' '}
                    <strong>{String(a.action)}</strong> ({String(a.entity_type)} #{String(a.entity_id).slice(0, 8)})
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
