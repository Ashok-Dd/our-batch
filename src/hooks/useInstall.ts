"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isNativeApp } from "@/components/PwaClient";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Can this visitor install the site as an app?
 * Android / desktop Chrome and Edge announce it with an event we can answer with a real install dialog;
 * iPhones have no such dialog, so we show the "Share, then Add to Home Screen" steps instead.
 * Nothing is offered inside the installed app, or inside the Android app file.
 */
export function useInstall() {
  const deferred = useRef<InstallPromptEvent | null>(null);
  const [canPrompt, setCanPrompt] = useState(false);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalled(standalone || isNativeApp());
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent));
    const onPrompt = (event: Event) => { event.preventDefault(); deferred.current = event as InstallPromptEvent; setCanPrompt(true); };
    const onInstalled = () => { deferred.current = null; setCanPrompt(false); setInstalled(true); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  /** Shows the browser's install dialog (when there is one). Returns true if the visitor accepted. */
  const install = useCallback(async () => {
    const event = deferred.current;
    if (!event) return false;
    await event.prompt();
    const choice = await event.userChoice;
    deferred.current = null;
    setCanPrompt(false);
    return choice.outcome === "accepted";
  }, []);

  return { available: !installed && (canPrompt || ios), canPrompt, ios, install };
}
