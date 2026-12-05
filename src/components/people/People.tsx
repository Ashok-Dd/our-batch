"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSection } from "@/components/SectionProvider";
import type { Student } from "@/types/student";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon";
import { playSfx } from "@/lib/sfx";
import { toonColors } from "@/lib/theme";
import { byRoll } from "@/lib/utils";

const suits = [
  { glyph: "♠", color: "#1b1035" },
  { glyph: "♥", color: "#e83a78" },
  { glyph: "♣", color: "#1b1035" },
  { glyph: "♦", color: "#e83a78" },
];

type DeckPhase = "stack" | "split" | "merge" | "fan";

type DeckGroup = "all" | "girl" | "boy";

const groupDefs: { id: DeckGroup; label: string; icon: IconName }[] = [
  { id: "all", label: "Everyone", icon: "people" },
  { id: "girl", label: "Beauties", icon: "heart" },
  { id: "boy", label: "Heroes", icon: "bolt" },
];

const VISIBLE_SPREAD = 6;

export function People() {
  const { students, deskName, letter } = useSection();
  const studentById = useMemo(() => new Map(students.map((student) => [student.id, student])), [students]);
  const deckGroups = useMemo(() => groupDefs.map((entry) => ({ ...entry, count: entry.id === "all" ? students.length : students.filter((student) => student.gender === entry.id).length })), [students]);
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<string[]>(() => students.map((student) => student.id));
  const [phase, setPhase] = useState<DeckPhase>("stack");
  const [active, setActive] = useState(0);
  const [group, setGroup] = useState<DeckGroup>("all");
  const [autoplay, setAutoplay] = useState(false);
  const [sortMode, setSortMode] = useState<"roll" | "name">("roll");
  const searchRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const pointer = useRef<{ x: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const lastWheel = useRef(0);

  const deck = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return order
      .map((id) => studentById.get(id)!)
      .filter((student) => group === "all" || student.gender === group)
      .filter((student) => !needle || `${student.name} ${student.rollNumber}`.toLowerCase().includes(needle));
  }, [order, query, group, studentById]);
  const positions = useMemo(() => new Map(deck.map((student, index) => [student.id, index])), [deck]);
  const count = deck.length;
  const current = count ? Math.min(active, count - 1) : 0;
  const busy = phase !== "fan";

  const later = (delay: number, action: () => void) => {
    timers.current.push(window.setTimeout(action, delay));
  };
  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  // Deal only once every portrait is fetched and decoded, so the reveal never waits on the network or decoder mid-animation.
  useEffect(() => {
    const started = performance.now();
    const decoded = Promise.all(students.map((student) => {
      const image = new Image();
      image.src = student.image;
      return image.decode ? image.decode().catch(() => {}) : Promise.resolve();
    }));
    const giveUp = new Promise<void>((resolve) => { later(2500, resolve); });
    void Promise.race([decoded, giveUp]).then(() => {
      later(Math.max(0, 900 - (performance.now() - started)), () => setPhase("fan"));
    });
    return clearTimers;
  }, []);

  // Only promote cards to their own GPU layers while they are actually moving.
  const [settling, setSettling] = useState(true);
  useEffect(() => {
    if (phase !== "fan") { setSettling(true); return; }
    const timer = window.setTimeout(() => setSettling(false), 1700);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const runShuffle = (nextOrder: (ids: string[]) => string[]) => {
    if (busy) return;
    clearTimers();
    setPhase("stack");
    later(700, () => setPhase("split"));
    later(1250, () => setPhase("merge"));
    later(1750, () => setPhase("split"));
    later(2300, () => {
      setOrder(nextOrder);
      setActive(0);
      setPhase("merge");
    });
    later(2950, () => setPhase("fan"));
  };
  const shuffle = () => runShuffle((ids) => {
    const copy = [...ids];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  });
  // Sort flips between roll-number order and A–Z.
  const sortDeck = () => {
    const next = sortMode === "roll" ? "name" : "roll";
    setSortMode(next);
    setAutoplay(false);
    playSfx("flip");
    runShuffle(() => (next === "roll" ? [...students].sort(byRoll) : [...students].sort((a, b) => deskName(a).localeCompare(deskName(b)) || byRoll(a, b))).map((student) => student.id));
  };

  const go = useCallback((delta: number, fromUser = true) => {
    if (busy || !count) return;
    if (fromUser) setAutoplay(false);
    playSfx("tick");
    setActive((value) => (Math.min(value, count - 1) + delta + count) % count);
  }, [busy, count]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement)) { event.preventDefault(); searchRef.current?.focus(); return; }
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
      if (event.key === "Home" && !busy && count) { setAutoplay(false); setActive(0); }
      if (event.key === "End" && !busy && count) { setAutoplay(false); setActive(count - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, busy, count]);

  // slideshow: the deck turns itself every couple of seconds until the visitor touches it
  useEffect(() => {
    if (!autoplay || busy) return;
    const timer = window.setInterval(() => go(1, false), 2300);
    return () => window.clearInterval(timer);
  }, [autoplay, busy, go]);

  const cardStyle = (student: Student, index: number): React.CSSProperties => {
    const position = positions.get(student.id);
    const inDeck = position !== undefined;
    const pos = position ?? index;
    let d = inDeck ? pos - current : 0;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    const jitter = (((index * 37) % 11) - 5) * 0.8;
    let transform = "translate(-50%, -50%)";
    let opacity = 1;
    let z = pos;
    let delay = (pos % 24) * 8;

    if (!inDeck) {
      transform += " scale(.5)";
      opacity = 0;
    } else if (phase === "stack" || phase === "merge") {
      transform += ` translate(0px, ${-Math.min(pos, 30) * 0.5}px) rotate(${jitter}deg) scale(.82)`;
    } else if (phase === "split") {
      const side = pos % 2 ? 1 : -1;
      transform += ` translate(calc(var(--card-w) * ${0.62 * side}), ${-Math.min(pos, 30) * 0.5 - 14}px) rotate(${side * 9 + jitter}deg) scale(.82)`;
    } else if (Math.abs(d) > VISIBLE_SPREAD) {
      const edge = Math.sign(d) * (VISIBLE_SPREAD + 1);
      transform += ` translate(calc(${edge} * var(--gap)), ${Math.pow(VISIBLE_SPREAD + 1, 1.6) * 9}px) rotate(${edge * 5.5}deg) scale(.6)`;
      opacity = 0;
      z = 0;
    } else {
      const abs = Math.abs(d);
      transform += ` translate(calc(${d} * var(--gap)), ${Math.pow(abs, 1.6) * 9 - (d === 0 ? 14 : 0)}px) rotate(${d * 5.5}deg) scale(${d === 0 ? 1.1 : 1 - abs * 0.035})`;
      z = 200 - abs * 10;
      delay = abs * 35;
    }
    return { transform, opacity, zIndex: z, transitionDelay: `${delay}ms`, pointerEvents: opacity === 0 ? "none" : undefined };
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    pointer.current = { x: event.clientX, moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const state = pointer.current;
    if (!state) return;
    const dx = event.clientX - state.x;
    if (Math.abs(dx) > 70) {
      state.moved = true;
      state.x = event.clientX;
      go(dx < 0 ? 1 : -1);
    }
  };
  const endPointer = () => {
    if (pointer.current?.moved) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
    pointer.current = null;
  };
  const onWheel = (event: React.WheelEvent) => {
    const now = performance.now();
    if (now - lastWheel.current < 160) return;
    const amount = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(amount) < 8) return;
    lastWheel.current = now;
    go(amount > 0 ? 1 : -1);
  };

  const faceUp = phase === "fan";

  return (
    <section className="experience people-experience" aria-label="Our People">
      <header className="experience-header people-header">
        <div><span className="eyebrow">01 / PEOPLE</span><h1>The ones who made it.</h1></div>
        <div className="people-tools">
          <label className="search">
            <span className="sr-only">Search by name or roll number</span>
            <input ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); setAutoplay(false); }} placeholder="Find a card…  ( / )" />
          </label>
          <button type="button" className="deck-btn shuffle" onClick={() => { setAutoplay(false); playSfx("flip"); shuffle(); }} disabled={busy}><Icon name="shuffle" />Shuffle</button>
          <button type="button" className="deck-btn sort" onClick={sortDeck} disabled={busy}><Icon name="sort" />{sortMode === "roll" ? "A–Z" : "Roll no."}</button>
        </div>
      </header>

      <div className="deck-filters" role="group" aria-label="Show">
        {deckGroups.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`deck-chip chip-${entry.id} ${group === entry.id ? "on" : ""}`}
            onClick={() => { setGroup(entry.id); setActive(0); }}
            aria-pressed={group === entry.id}
          >
            <Icon name={entry.icon} />{entry.label}<small>{entry.count}</small>
          </button>
        ))}
      </div>

      <div className={`deck-stage ${busy || settling ? "is-busy" : ""}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endPointer} onPointerCancel={endPointer} onPointerLeave={endPointer} onWheel={onWheel}>
        <div className="deck-shadow" aria-hidden="true" />
        {students.map((student, index) => {
          const position = positions.get(student.id);
          const inDeck = position !== undefined;
          const suit = suits[index % suits.length];
          const isCenter = inDeck && position === current && faceUp;
          return (
            <button
              type="button"
              key={student.id}
              className={`pcard ${faceUp && inDeck ? "is-up" : ""} ${isCenter ? "is-center" : ""}`}
              style={{ ...cardStyle(student, index), "--c": toonColors[index % toonColors.length], "--suit": suit.color } as React.CSSProperties}
              tabIndex={isCenter ? 0 : -1}
              aria-hidden={!inDeck || undefined}
              aria-label={`${student.name}, registration number ${student.rollNumber}`}
              onClick={() => {
                if (suppressClick.current || busy || !inDeck) return;
                if (position !== current) { setAutoplay(false); playSfx("tick"); setActive(position); }
              }}
            >
              <span className="pcard-inner">
                <span className="pcard-face">
                  <span className="pc-corner"><b>{student.rollNumber.slice(-2)}</b><i>{suit.glyph}</i></span>
                  <span className="pc-corner br"><b>{student.rollNumber.slice(-2)}</b><i>{suit.glyph}</i></span>
                  <span className="pc-photo"><img src={student.image} alt="" draggable={false} /></span>
                  <span className="pc-name"><strong>{student.name}</strong><small>{student.rollNumber}</small></span>
                </span>
                <span className="pcard-back"><span className="pc-badge">CSE<br />— {letter} —</span></span>
              </span>
            </button>
          );
        })}
        {!count && <p className="deck-empty">No card matches that search.</p>}
      </div>

      <footer className="deck-footer">
        <button type="button" className="deck-arrow" onClick={() => go(-1)} disabled={busy || !count} aria-label="Previous card"><Icon name="left" /></button>
        <input
          type="range"
          className="deck-scrub"
          min={0}
          max={Math.max(0, count - 1)}
          value={current}
          disabled={busy || count < 2}
          onChange={(event) => { setAutoplay(false); setActive(Number(event.target.value)); }}
          aria-label="Jump to a card"
        />
        <button type="button" className="deck-arrow" onClick={() => go(1)} disabled={busy || !count} aria-label="Next card"><Icon name="right" /></button>
        <span className="deck-count"><strong>{count ? current + 1 : 0}</strong> / {count}</span>
        <button type="button" className={`deck-btn deck-play ${autoplay ? "on" : ""}`} onClick={() => setAutoplay((value) => !value)} disabled={busy || count < 2} aria-pressed={autoplay}><Icon name={autoplay ? "stop" : "right"} />{autoplay ? "Pause" : "Play"}</button>
        <small className="deck-hint">drag · scroll · ← → · Home / End · press / to search</small>
      </footer>
    </section>
  );
}
