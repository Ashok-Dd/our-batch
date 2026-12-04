import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Best Chapter of Our Lives",
  description: "SRKR CSE — A, Batch 2023–2027",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* The two fonts the first screen needs are fetched early; every font is bundled in /public/fonts (no Google Fonts request). */}
        <link rel="preload" href="/fonts/chewy.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/fredoka.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
