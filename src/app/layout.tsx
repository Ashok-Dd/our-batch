import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { PwaClient } from "@/components/PwaClient";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Best Chapter of Our Lives",
  description: "SRKR CSE, Batch 2023–2027",
  applicationName: "Our Best Chapter",
  appleWebApp: { capable: true, title: "Our Best Chapter", statusBarStyle: "default" },
  // (naming `icons` here replaces the automatic icon from app/icon.svg, so the tab icon is listed again)
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#2c1470",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* The two fonts the first screen needs are fetched early; every font is bundled in /public/fonts (no Google Fonts request). */}
        <link rel="preload" href="/fonts/chewy.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/fredoka.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        {/* Chrome announces "this site can be installed" early; catch it here so the Install App button can use it later. */}
        <Script id="install-prompt" strategy="beforeInteractive">{`window.__installPrompt=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__installPrompt=e;window.dispatchEvent(new Event('install-ready'));});`}</Script>
        {children}
        <PwaClient />
      </body>
    </html>
  );
}
