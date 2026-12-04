"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon";
import { playSfx } from "@/lib/sfx";
import type { Experience, NavigationDestination } from "@/types/experience";

const destinations: { id: NavigationDestination; label: string; icon: IconName }[] = [
  { id: "opening", label: "Landing", icon: "home" },
  { id: "people", label: "Our People", icon: "people" },
  { id: "hunt", label: "Name Hunt", icon: "search" },
  { id: "puzzle", label: "Photo Puzzle", icon: "puzzle" },
  { id: "signature", label: "Signature Wall", icon: "pen" },
  { id: "goodbye", label: "Goodbye", icon: "heart" },
  { id: "sound", label: "Soundtrack", icon: "music" },
];

export function RadialNavigation({
  active,
  onChange,
  onAudioToggle,
  playing,
}: {
  active: Experience;
  onChange: (experience: Experience) => void;
  onAudioToggle: () => void;
  playing: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pitch, setPitch] = useState(60);
  const [tip, setTip] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // first visit: a little speech bubble points at the menu, once per session
  useEffect(() => {
    if (window.sessionStorage.getItem("cse-menu-tip")) return;
    const show = window.setTimeout(() => setTip(true), 1800);
    const hide = window.setTimeout(() => { setTip(false); window.sessionStorage.setItem("cse-menu-tip", "1"); }, 10500);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, []);

  useEffect(() => {
    const fit = () => setPitch(Math.max(46, Math.min(60, Math.floor((window.innerHeight - 112) / destinations.length))));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!open) return;
      if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); return; }
      const items = itemRefs.current.filter((item): item is HTMLButtonElement => item !== null);
      const current = items.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === "ArrowDown") { event.preventDefault(); items[(current + 1) % items.length]?.focus(); }
      else if (event.key === "ArrowUp") { event.preventDefault(); items[(current - 1 + items.length) % items.length]?.focus(); }
      else if (event.key === "Home") { event.preventDefault(); items[0]?.focus(); }
      else if (event.key === "End") { event.preventDefault(); items[items.length - 1]?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (open && navRef.current && !navRef.current.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  const choose = (destination: NavigationDestination) => {
    if (destination === "sound") {
      onAudioToggle();
      return;
    }
    setOpen(false);
    onChange(destination);
  };

  return (
    <div ref={navRef} className={`radial-nav ${open ? "open" : ""}`} style={{ "--item": `${Math.min(52, pitch - 8)}px` } as React.CSSProperties}>
      <div className="nav-scrim" aria-hidden="true" />
      {destinations.map((destination, index) => {
        const offsetY = (index + 1) * pitch + 10;
        const delay = open ? 70 + index * 48 : (destinations.length - 1 - index) * 26;
        return (
          <button
            key={destination.id}
            className={`radial-item ${active === destination.id ? "active" : ""} ${destination.id === "sound" && playing ? "sound-active" : ""}`}
            style={{ "--x": "0px", "--y": `${open ? offsetY : 0}px`, "--delay": `${delay}ms` } as React.CSSProperties}
            ref={(element) => { itemRefs.current[index] = element; }}
            onClick={() => choose(destination.id)}
            tabIndex={open ? 0 : -1}
            aria-label={destination.id === "sound" ? `${playing ? "Pause" : "Play"} soundtrack` : `Open ${destination.label}`}
          >
            <span className="destination-icon"><Icon name={destination.icon} /></span>
            {destination.id === "sound" && <small>{playing ? "ON" : "OFF"}</small>}
            <em>{destination.label}</em>
          </button>
        );
      })}
      {tip && !open && <div className="nav-tip" role="status">Tap Explore to look around!</div>}
      <button
        ref={triggerRef}
        className="radial-trigger"
        onClick={() => { playSfx("menu"); setTip(false); window.sessionStorage.setItem("cse-menu-tip", "1"); setOpen((value) => !value); }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={open ? "Close explore menu" : "Open explore menu"}
      >
        <span className="nav-orb-icon" aria-hidden="true"><Icon name={open ? "close" : "compass"} /></span>
        <span className="nav-orb-label" aria-hidden="true">{open ? "CLOSE" : "EXPLORE"}</span>
      </button>
    </div>
  );
}
