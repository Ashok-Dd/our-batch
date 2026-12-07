"use client";

import { useEffect } from "react";

/** True inside the Android app (Capacitor), where every file is already inside the app and no service worker is needed. */
export const isNativeApp = () => typeof window !== "undefined" && Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());

/**
 * Makes the website work offline once it has been opened with internet:
 * it registers the service worker (public/sw.js, made at build time) and, when the page is idle,
 * asks it to keep a copy of everything the page uses (code, photos, videos, song).
 */
export function PwaClient() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || isNativeApp() || !("serviceWorker" in navigator)) return;
    let cancelled = false;

    const warm = async () => {
      const registration = await navigator.serviceWorker.ready;
      if (cancelled || !registration.active) return;
      // the hashed code and style files of this build are only known to the page, so it tells the worker which they are
      const own = performance.getEntriesByType("resource").map((entry) => entry.name).filter((url) => url.startsWith(window.location.origin) && url.includes("/_next/"));
      const tags = Array.from(document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>("script[src], link[rel=stylesheet][href]")).map((node) => ("src" in node && node.src) || (node as HTMLLinkElement).href);
      registration.active.postMessage({ type: "warm", urls: Array.from(new Set([...own, ...tags])) });
    };

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(() => {
      const start = () => { void warm(); };
      if (document.readyState === "complete") window.setTimeout(start, 2500);
      else window.addEventListener("load", () => window.setTimeout(start, 2500), { once: true });
    }).catch(() => { /* offline mode is a bonus: the site works without it */ });

    return () => { cancelled = true; };
  }, []);

  return null;
}
