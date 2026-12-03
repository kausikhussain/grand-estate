'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { ResponsivePhoto } from '@/components/media/ResponsivePhoto';
import { getPhotoMeta } from '@/lib/photoManifest';
import { useHotel } from '@/store/HotelContext';

export function RoomGalleryLightbox() {
  const { lightbox, closeLightbox, setLightboxIndex } = useHotel();
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [lightbox?.index, lightbox?.open]);

  useEffect(() => {
    if (!lightbox?.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') setLightboxIndex(lightbox.index + 1);
      if (e.key === 'ArrowLeft') setLightboxIndex(lightbox.index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, closeLightbox, setLightboxIndex]);

  if (!lightbox || !lightbox.open) return null;

  const slide = lightbox.slides[lightbox.index] || lightbox.slides[0];
  const meta = getPhotoMeta(slide.slug);

  const toggleZoom = () => {
    if (zoom > 1) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else {
      setZoom(1.85);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0f0d0b]/96 text-[#f5efe6] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`${lightbox.heading} Fullscreen Photograph Gallery`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-8">
        <div>
          <p className="text-[10px] tracking-[0.26em] text-[#d4b475] uppercase">
            {lightbox.heading} · {String(lightbox.index + 1).padStart(2, '0')} / {String(lightbox.slides.length).padStart(2, '0')}
          </p>
          <h2 className="font-serif text-lg text-[#faf7f2] sm:text-xl">{slide.title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)))}
            disabled={zoom <= 1}
            aria-label="Zoom out photograph"
            className="rounded-full border border-white/15 p-2 text-[#e8dfd2] disabled:opacity-35 hover:border-[#d4b475]"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center font-mono text-xs text-[#d4b475]">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.5).toFixed(2)))}
            disabled={zoom >= 2.5}
            aria-label="Zoom in photograph"
            className="rounded-full border border-white/15 p-2 text-[#e8dfd2] disabled:opacity-35 hover:border-[#d4b475]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              aria-label="Reset zoom"
              className="rounded-full border border-white/15 p-2 text-[#e8dfd2] hover:border-[#d4b475]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close gallery"
            className="ml-2 rounded-full border border-white/20 p-2 text-[#faf7f2] hover:border-[#d4b475] hover:bg-white/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Zoom & Swipe Viewport */}
      <div
        className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-10 ${
          zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
        onDoubleClick={toggleZoom}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null || zoom > 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const delta = endX - touchStartXRef.current;
          if (delta > 45) setLightboxIndex(lightbox.index - 1);
          else if (delta < -45) setLightboxIndex(lightbox.index + 1);
          touchStartXRef.current = null;
        }}
        onPointerDown={(e) => {
          if (zoom <= 1) return;
          draggingRef.current = true;
          dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current || zoom <= 1) return;
          setPan({ x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y });
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerLeave={() => {
          draggingRef.current = false;
        }}
      >
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          className="max-h-full max-w-6xl w-full overflow-hidden rounded-lg shadow-2xl transition-transform duration-150"
        >
          <div className="aspect-[16/9] w-full bg-[#1a1714]">
            <ResponsivePhoto
              slug={slide.slug}
              alt={meta.alt}
              sizes="100vw"
              priority
              className="h-full w-full object-cover select-none"
            />
          </div>
        </div>

        {/* Desktop Left/Right Controls */}
        {lightbox.slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setLightboxIndex(lightbox.index - 1)}
              aria-label="Previous photograph"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#141210]/80 p-3 text-[#faf7f2] backdrop-blur-sm transition hover:border-[#d4b475] sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setLightboxIndex(lightbox.index + 1)}
              aria-label="Next photograph"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#141210]/80 p-3 text-[#faf7f2] backdrop-blur-sm transition hover:border-[#d4b475] sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Caption & Thumbnail Strip */}
      <div className="border-t border-white/10 bg-[#141210] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#cdc2b2]">
            <p>{slide.caption}</p>
            <p className="mt-0.5 text-[11px] text-[#9b8f80]">
              {meta.isVerifiedPropertyAsset ? 'Verified Property Photograph' : 'Reference Stock Photography'} · Credit:{' '}
              {meta.credit} ({meta.license})
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {lightbox.slides.map((s, idx) => (
              <button
                key={`${s.slug}-${idx}`}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`View slide ${idx + 1}: ${s.title}`}
                className={`relative h-12 w-20 shrink-0 overflow-hidden rounded border transition ${
                  idx === lightbox.index ? 'border-[#d4b475] opacity-100' : 'border-white/15 opacity-55 hover:opacity-90'
                }`}
              >
                <ResponsivePhoto slug={s.slug} sizes="120px" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
