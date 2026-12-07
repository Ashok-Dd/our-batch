"use client";

import { useCallback, useEffect, useState } from "react";
import { isNativeApp } from "@/components/PwaClient";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
type InstallWindow = Window & { __installPrompt?: InstallPromptEvent | null };

/**
 * Can this visitor install the site as an app, and how?
 *  - "prompt": the browser announced it (Android / desktop Chrome and Edge); we can open its real install dialog.
 *    The announcement comes early, so a tiny script in the page head (see layout.tsx) catches it and keeps it in window.__installPrompt.
 *  - "ios": iPhones have no dialog, so we show the "Share, then Add to Home Screen" steps.
 *  - "menu": a Chromium browser that has not announced yet (or was asked before): we point to its own menu.
 * Nothing is offered inside the installed app or inside the Android app file.
 */
export function useInstall() {
  const [kind, setKind] = useState<"prompt" | "ios" | "menu" | null>(null);

  useEffect(() => {
    const w = window as InstallWindow;
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone || isNativeApp()) { setKind(null); return; }
    const agent = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(agent);
    const chromium = /Chrome|CriOS|EdgA|Edg\/|SamsungBrowser/.test(agent);
    const decide = () => setKind(w.__installPrompt ? "prompt" : ios ? "ios" : chromium ? "menu" : null);
    decide();
    const onInstalled = () => { w.__installPrompt = null; setKind(null); };
    window.addEventListener("install-ready", decide);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("install-ready", decide); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  /** Opens the browser's own install dialog (only for "prompt"). Says what happened; "failed" means the dialog could not open. */
  const install = useCallback(async (): Promise<"accepted" | "dismissed" | "failed"> => {
    const w = window as InstallWindow;
    const event = w.__installPrompt;
    if (!event) return "failed";
    try {
      await event.prompt();
      const choice = await event.userChoice;
      w.__installPrompt = null;
      setKind(null);
      return choice.outcome;
    } catch {
      return "failed";
    }
  }, []);

  return { available: kind !== null, kind, canPrompt: kind === "prompt", ios: kind === "ios", install };
}
