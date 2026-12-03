import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'THE GRAND HOTEL | Architectural Coastal Sanctuary & Suite Reservations',
  description:
    'A seven-level coastal hospitality sanctuary overlooking the Arabian Sea — tranquil limestone residences, signature culinary pavilions, infinity pool, thermal spa, and direct reservations.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <head>
        <link
          rel="preload"
          as="image"
          imageSrcSet="/images/hotel/hero-dusk-640.avif 640w, /images/hotel/hero-dusk-1280.avif 1280w, /images/hotel/hero-dusk-1920.avif 1920w"
          imageSizes="100vw"
          type="image/avif"
          media="(min-width: 768px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          imageSrcSet="/images/hotel/hero-mobile-640.avif 640w, /images/hotel/hero-mobile-1080.avif 1080w"
          imageSizes="100vw"
          type="image/avif"
          media="(max-width: 767px)"
          fetchPriority="high"
        />
      </head>
      <body className="antialiased selection:bg-[#9E7B42] selection:text-[#FAF7F2]">
        {children}
      </body>
    </html>
  );
}
