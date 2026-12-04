import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Four Years. Forever.",
  description: "SRKR CSE — A, Batch 2023–2027",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Chewy&family=Fredoka:wght@400;500;600;700&family=Caveat&family=Kalam&family=Reenie+Beanie&family=Covered+By+Your+Grace&family=Shadows+Into+Light&family=Nanum+Pen+Script&family=Just+Another+Hand&family=Gloria+Hallelujah&family=Patrick+Hand&family=Handlee&family=Schoolbell&family=Nothing+You+Could+Do&family=Waiting+for+the+Sunrise&family=Annie+Use+Your+Telescope&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem('cse-theme');if(t==='day'||t==='night'||t==='sunset')document.documentElement.dataset.theme=t}catch(e){}`}
        </Script>
      </body>
    </html>
  );
}
