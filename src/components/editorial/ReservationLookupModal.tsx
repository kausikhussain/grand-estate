'use client';

import React, { useState } from 'react';
import { X, Search } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { useHotel } from '@/store/HotelContext';

export function ReservationLookupModal() {
  const { lookupModalOpen, setLookupModalOpen } = useHotel();
  const [refInput, setRefInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  if (!lookupModalOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/reservations/${encodeURIComponent(refInput.trim())}?token=${encodeURIComponent(tokenInput.trim())}`,
        { cache: 'no-store' }
      );
      const data = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        setError(String(data.error || 'Reservation lookup denied.'));
      } else {
        setResult(data);
      }
    } catch {
      setError('Unable to reach concierge reservation service.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!result) return;
    setLoading(true);
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: refInput.trim(),
          accessToken: tokenInput.trim(),
          reason: 'Guest self-service cancellation via My Stay lookup.',
        }),
      });
      if (res.ok) {
        setResult((prev) => (prev ? { ...prev, status: 'CANCELLED' } : prev));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141210]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Retrieve Guest Reservation"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#DFD6C7] bg-[#F7F4EE] p-6 text-[#1E1A16] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E3DCCE] pb-4">
          <div>
            <p className="text-[10px] font-medium tracking-[0.26em] text-[#6B4E23] uppercase">
              Private Itinerary Access
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#1E1A16]">Retrieve My Reservation</h2>
          </div>
          <button
            type="button"
            onClick={() => setLookupModalOpen(false)}
            aria-label="Close reservation lookup"
            className="rounded-full border border-[#D8CFC0] p-2 text-[#524A42] hover:border-[#6B4E23] hover:text-[#1E1A16]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#524A42]">
          Guest itineraries require both the unique Booking Reference and the private verification token issued upon
          confirmation.
        </p>

        <form onSubmit={handleLookup} className="mt-5 space-y-4">
          <div>
            <label htmlFor="res-lookup-ref" className="block text-xs font-medium text-[#474038]">
              Booking Reference
            </label>
            <input
              id="res-lookup-ref"
              required
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="GH-26-XXXXXX"
              className="mt-1 w-full rounded-lg border border-[#D5CCBC] bg-white px-3.5 py-2.5 text-sm text-[#1E1A16]"
            />
          </div>
          <div>
            <label htmlFor="res-lookup-token" className="block text-xs font-medium text-[#474038]">
              Private Access Token
            </label>
            <input
              id="res-lookup-token"
              required
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="48-character token from receipt"
              className="mt-1 w-full rounded-lg border border-[#D5CCBC] bg-white px-3.5 py-2.5 font-mono text-xs text-[#1E1A16]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E1A16] py-3 text-xs font-medium tracking-[0.2em] text-[#F7F4EE] uppercase transition hover:bg-[#3A322A]"
          >
            <Search className="h-3.5 w-3.5" />
            {loading ? 'Verifying...' : 'Locate Reservation'}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-5 space-y-2.5 rounded-xl border border-[#DFD6C7] bg-white p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#685F55]">Status</span>
              <span className="font-semibold text-[#1E1A16]">
                {String(result.bookingReference)} · {String(result.status)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#685F55]">Accommodation</span>
              <span className="font-medium text-[#1E1A16]">{String(result.roomName)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#685F55]">Stay Dates</span>
              <span>
                {String(result.checkIn)} to {String(result.checkOut)} ({String(result.nights)} nights)
              </span>
            </div>
            <div className="flex justify-between border-t border-[#EEE8DC] pt-2">
              <span className="text-[#685F55]">Total Due / Paid</span>
              <span className="font-semibold text-[#1E1A16]">
                {formatMoney(Number(result.totalPaise), String(result.currency))}
              </span>
            </div>
            {String(result.status) !== 'CANCELLED' && (
              <button
                type="button"
                onClick={handleCancel}
                className="mt-2 w-full rounded-full border border-red-300 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
              >
                Cancel Reservation
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
