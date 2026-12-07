"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useInstall } from "@/hooks/useInstall";
import type { IconName } from "@/components/Icon";
import { playSfx } from "@/lib/sfx";
import type { Experience, NavigationDestination } from "@/types/experience";

interface MenuLink {
  id: NavigationDestination;
  label: string;
  /** shorter text under the little buttons of an opened group */
  short?: string;
  icon: IconName;
}
interface MenuGroup {
  group: string;
  label: string;
  icon: IconName;
  color: string;
  items: MenuLink[];
}
type MenuEntry = (MenuLink & { color: string }) | MenuGroup;

/**
 * The Explore menu has five buttons so it stays short however many screens there are:
 * single screens, plus groups that fan out sideways when tapped.
 */
const MENU: MenuEntry[] = [
  { id: "opening", label: "Home", icon: "home", color: "#ff5d8f" },
  { id: "people", label: "Our People", icon: "people", color: "#3ddc97" },
  {
    group: "games", label: "Games", icon: "gamepad", color: "#ff9f43",
    items: [
      { id: "hunt", label: "Name Hunt", short: "Name Hunt", icon: "search" },
      { id: "puzzle", label: "Photo Puzzle", short: "Puzzle", icon: "puzzle" },
    ],
  },
  {
    group: "memories", label: "Memories", icon: "heart", color: "#b388ff",
    items: [
      { id: "gallery", label: "Group Pictures", short: "Gallery", icon: "image" },
      { id: "love", label: "Love Notes", short: "Notes", icon: "star" },
      { id: "signature", label: "Signature Wall", short: "Signs", icon: "pen" },
      { id: "goodbye", label: "Goodbye", short: "Bye", icon: "bell" },
    ],
  },
  { id: "sound", label: "Music", icon: "music", color: "#4cc9f0" },
];

/** Shown only when the site can be installed as an app (and not inside the installed app). */
const INSTALL_ENTRY: MenuEntry = { id: "install", label: "Install App", icon: "download", color: "#ffd23f" };

const isGroup = (entry: MenuEntry): entry is MenuGroup => "group" in entry;
const entryKey = (entry: MenuEntry) => (isGroup(entry) ? entry.group : entry.id);

export function RadialNavigation({
  active,
  onChange,
  onAudioToggle,
  playing,
  onOpenChange,
}: {
  active: Experience;
  onChange: (experience: Experience) => void;
  onAudioToggle: () => void;
  playing: boolean;
  /** tells the page when the menu opens or closes (the section switch steps aside while it is open) */
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const install = useInstall();
  const [iosSheet, setIosSheet] = useState(false);
  const menu = install.available ? [...MENU, INSTALL_ENTRY] : MENU;
  useEffect(() => { onOpenChange?.(open); }, [open, onOpenChange]);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [pitch, setPitch] = useState(60);
  const [screenWidth, setScreenWidth] = useState(1280);
  const [tip, setTip] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusFirstSub = useRef(false);

  // first visit: a little speech bubble points at the menu, once per session
  useEffect(() => {
    if (window.sessionStorage.getItem("cse-menu-tip")) return;
    const show = window.setTimeout(() => setTip(true), 1800);
    const hide = window.setTimeout(() => { setTip(false); window.sessionStorage.setItem("cse-menu-tip", "1"); }, 10500);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, []);

  useEffect(() => {
    const fit = () => {
      setPitch(Math.max(46, Math.min(62, Math.floor((window.innerHeight - 112) / menu.length))));
      setScreenWidth(window.innerWidth);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [menu.length]);

  const closeMenu = () => { setOpen(false); setOpenGroup(null); };

  const buttons = (selector: string) => Array.from(navRef.current?.querySelectorAll<HTMLButtonElement>(selector) ?? []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!open) return;
      const focused = document.activeElement as HTMLButtonElement | null;
      const subs = buttons(".radial-item.sub.shown");
      const mains = buttons(".radial-item:not(.sub)");

      if (event.key === "Escape") {
        if (openGroup) {
          const group = navRef.current?.querySelector<HTMLButtonElement>(".radial-item.is-expanded");
          setOpenGroup(null);
          group?.focus();
        } else {
          closeMenu();
          triggerRef.current?.focus();
        }
        return;
      }
      // inside an opened group: left / right move between its buttons
      if (focused && subs.includes(focused)) {
        const at = subs.indexOf(focused);
        if (event.key === "ArrowLeft") { event.preventDefault(); subs[(at + 1) % subs.length].focus(); }
        else if (event.key === "ArrowRight") {
          event.preventDefault();
          if (at === 0) { const group = navRef.current?.querySelector<HTMLButtonElement>(".radial-item.is-expanded"); setOpenGroup(null); group?.focus(); }
          else subs[at - 1].focus();
        }
        return;
      }
      const at = focused ? mains.indexOf(focused) : -1;
      if (event.key === "ArrowDown") { event.preventDefault(); mains[(at + 1) % mains.length]?.focus(); }
      else if (event.key === "ArrowUp") { event.preventDefault(); mains[(at - 1 + mains.length) % mains.length]?.focus(); }
      else if (event.key === "Home") { event.preventDefault(); mains[0]?.focus(); }
      else if (event.key === "End") { event.preventDefault(); mains[mains.length - 1]?.focus(); }
      else if (event.key === "ArrowLeft" && focused?.classList.contains("group") && !focused.classList.contains("is-expanded")) {
        event.preventDefault();
        focusFirstSub.current = true;
        focused.click();
      }
    };
    const outside = (event: PointerEvent) => {
      if (open && navRef.current && !navRef.current.contains(event.target as Node)) closeMenu();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
    };
  });

  // after a group opens from the keyboard, move focus onto its first button
  useEffect(() => {
    if (!openGroup || !focusFirstSub.current) return;
    focusFirstSub.current = false;
    const timer = window.setTimeout(() => buttons(".radial-item.sub.shown")[0]?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [openGroup]);

  const choose = (destination: NavigationDestination) => {
    if (destination === "sound") {
      onAudioToggle();
      return;
    }
    if (destination === "install") {
      closeMenu();
      if (install.canPrompt) void install.install().then((result) => { if (result === "failed") setIosSheet(true); });
      else setIosSheet(true);
      return;
    }
    closeMenu();
    onChange(destination);
  };

  // the buttons of an opened group fan out to the left, so on a narrow screen they sit closer together to stay on screen
  const mostSubs = Math.max(...menu.map((entry) => (isGroup(entry) ? entry.items.length : 0)));
  const room = screenWidth - (screenWidth <= 560 ? 44 : 54) - 36;
  const subPitch = Math.max(56, Math.min(Math.min(52, pitch - 8) + 30, Math.floor(room / mostSubs)));

  return (
    <div ref={navRef} className={`radial-nav ${open ? "open" : ""} ${openGroup ? "has-group" : ""}`} style={{ "--item": `${Math.min(52, pitch - 8)}px` } as React.CSSProperties}>
      <div className="nav-scrim" aria-hidden="true" />
      {menu.map((entry, index) => {
        const y = (index + 1) * pitch + 10;
        const delay = open ? 70 + index * 48 : (menu.length - 1 - index) * 26;
        const key = entryKey(entry);

        if (isGroup(entry)) {
          const expanded = openGroup === entry.group;
          const holdsActive = entry.items.some((item) => item.id === active);
          return (
            <Fragment key={key}>
              <button
                type="button"
                className={`radial-item group ${expanded ? "is-expanded" : ""} ${holdsActive ? "active" : ""}`}
                style={{ "--c": entry.color, "--x": "0px", "--y": `${open ? y : 0}px`, "--delay": `${delay}ms` } as React.CSSProperties}
                tabIndex={open ? 0 : -1}
                aria-haspopup="menu"
                aria-expanded={expanded}
                aria-label={`${entry.label}: ${entry.items.map((item) => item.label).join(", ")}`}
                onClick={() => { playSfx("pop"); setOpenGroup(expanded ? null : entry.group); }}
              >
                <span className="destination-icon"><Icon name={entry.icon} /></span>
                <small className="chev" aria-hidden="true">‹</small>
                <em>{entry.label}</em>
              </button>
              {entry.items.map((item, i) => {
                const shown = open && expanded;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`radial-item sub ${shown ? "shown" : ""} ${active === item.id ? "active" : ""}`}
                    style={{ "--c": entry.color, "--x": shown ? `${-(i + 1) * subPitch}px` : "0px", "--y": `${open ? y : 0}px`, "--delay": `${shown ? i * 45 : 0}ms` } as React.CSSProperties}
                    tabIndex={shown ? 0 : -1}
                    aria-label={`Open ${item.label}`}
                    onClick={() => choose(item.id)}
                  >
                    <span className="destination-icon"><Icon name={item.icon} /></span>
                    <em>{item.short ?? item.label}</em>
                  </button>
                );
              })}
            </Fragment>
          );
        }

        return (
          <button
            key={key}
            type="button"
            className={`radial-item ${active === entry.id ? "active" : ""} ${entry.id === "sound" && playing ? "sound-active" : ""}`}
            style={{ "--c": entry.color, "--x": "0px", "--y": `${open ? y : 0}px`, "--delay": `${delay}ms` } as React.CSSProperties}
            tabIndex={open ? 0 : -1}
            aria-label={entry.id === "sound" ? `${playing ? "Pause" : "Play"} soundtrack` : entry.id === "install" ? "Install this app" : `Open ${entry.label}`}
            onClick={() => choose(entry.id)}
          >
            <span className="destination-icon"><Icon name={entry.icon} /></span>
            {entry.id === "sound" && <small>{playing ? "ON" : "OFF"}</small>}
            <em>{entry.label}</em>
          </button>
        );
      })}
      {tip && !open && <div className="nav-tip" role="status">Tap Explore to look around!</div>}
      {iosSheet && (
        <div className="install-sheet" role="dialog" aria-modal="true" aria-label="How to install this app" onClick={() => setIosSheet(false)}>
          <div className="install-card" onClick={(event) => event.stopPropagation()}>
            <strong>{install.ios ? "Install on your iPhone" : "Install this app"}</strong>
            {install.ios ? (
              <ol>
                <li>Tap the <b>Share</b> button (the square with an arrow pointing up) at the bottom of Safari</li>
                <li>Scroll down and tap <b>Add to Home Screen</b></li>
                <li>Tap <b>Add</b>. Open it once with internet, and it works offline after that.</li>
              </ol>
            ) : (
              <ol>
                <li>Open your browser menu (the three dots <b>⋮</b>)</li>
                <li>Tap <b>Install app</b> (or <b>Add to Home screen</b>)</li>
                <li>Confirm. Open it once with internet, and it works offline after that.</li>
              </ol>
            )}
            <button type="button" className="deck-btn" onClick={() => setIosSheet(false)}>Got it</button>
          </div>
        </div>
      )}
      <button
        ref={triggerRef}
        className="radial-trigger"
        onClick={() => { playSfx("menu"); setTip(false); window.sessionStorage.setItem("cse-menu-tip", "1"); if (open) closeMenu(); else setOpen(true); }}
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
