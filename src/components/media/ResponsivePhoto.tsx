'use client';

import React from 'react';
import { getPhotoMeta } from '@/lib/photoManifest';

export function slugFromMediaUrl(url: string): string {
  const file = url.split('/').pop() || '';
  return file.replace(/-(640|1080|1280|1920)\.(avif|webp|jpg|jpeg)$/i, '') || 'hero-dusk';
}

function buildSrcSet(slug: string, widths: number[], ext: 'avif' | 'webp'): string {
  return widths.map((w) => `/images/hotel/${slug}-${w}.${ext} ${w}w`).join(', ');
}

export function ResponsivePhoto({
  slug,
  mobileSlug,
  alt,
  sizes = '(max-width: 768px) 100vw, (max-width: 1440px) 80vw, 1440px',
  priority = false,
  className = 'h-full w-full object-cover',
}: {
  slug: string;
  mobileSlug?: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const meta = getPhotoMeta(slug);
  const mobileMeta = mobileSlug ? getPhotoMeta(mobileSlug) : null;
  const fallbackWidth = meta.widths.includes(1280) ? 1280 : meta.widths[meta.widths.length - 1];

  return (
    <picture className="block h-full w-full">
      {mobileMeta && (
        <>
          <source
            media="(max-width: 767px)"
            type="image/avif"
            srcSet={buildSrcSet(mobileMeta.slug, mobileMeta.widths, 'avif')}
            sizes="100vw"
          />
          <source
            media="(max-width: 767px)"
            type="image/webp"
            srcSet={buildSrcSet(mobileMeta.slug, mobileMeta.widths, 'webp')}
            sizes="100vw"
          />
        </>
      )}
      <source type="image/avif" srcSet={buildSrcSet(meta.slug, meta.widths, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={buildSrcSet(meta.slug, meta.widths, 'webp')} sizes={sizes} />
      <img
        src={`/images/hotel/${meta.slug}-${fallbackWidth}.webp`}
        alt={alt || meta.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'sync' : 'async'}
        className={className}
      />
    </picture>
  );
}
