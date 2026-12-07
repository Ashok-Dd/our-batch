"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useSection } from "@/components/SectionProvider";
import { loveNoteFor, nicknameFor } from "@/data/loveNotes";
import { playSfx } from "@/lib/sfx";
import { toonColors } from "@/lib/theme";
import { byRoll } from "@/lib/utils";

/**
 * Love Notes: one person per screen. The photo and a warm line switch sides each time (a zigzag).
 * Move with the wheel, a swipe, the arrow keys or the buttons; or search for a name. Nothing scrolls.
 */
export function LoveNotes() {
  const { id, students, deskName } = useSection();
  const people = useMemo(() => [...students].sort(byRoll), [students]);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const lastMove = useRef(0);
  const swipe = useRef<{ y: number; id: number } | null>(null);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return people
      .map((person, position) => ({ person, position }))
      .filter(({ person }) => `${person.name} ${deskName(person)} ${person.rollNumber}`.toLowerCase().includes(needle))
      .slice(0, 6);
  }, [people, query, deskName]);

  const goTo = (position: number) => {
    const next = Math.max(0, Math.min(people.length - 1, position));
    if (next === index) return;
    setDirection(next > index ? 1 : -1);
    setIndex(next);
    playSfx("tick");
  };
  const move = (delta: number) => goTo(index + delta);

  // the wheel, the arrow keys and "/" for search (kept in a ref so the listeners always see the current person)
  const moveRef = useRef(move);
  moveRef.current = move;
  const goToRef = useRef(goTo);
  goToRef.current = goTo;
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const now = Date.now();
      if (now - lastMove.current < 600 || Math.abs(event.deltaY) + Math.abs(event.deltaX) < 12) return;
      lastMove.current = now;
      moveRef.current(event.deltaY + event.deltaX > 0 ? 1 : -1);
    };
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement;
      if (event.key === "/" && !typing) { event.preventDefault(); inputRef.current?.focus(); return; }
      if (typing) return;
      if (event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); moveRef.current(1); }
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); moveRef.current(-1); }
      else if (event.key === "Home") { event.preventDefault(); goToRef.current(0); }
      else if (event.key === "End") { event.preventDefault(); goToRef.current(Number.MAX_SAFE_INTEGER); }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("wheel", onWheel); window.removeEventListener("keydown", onKey); };
  }, []);

  const person = people[index];
  const color = toonColors[index % toonColors.length];
  const note = loveNoteFor(person, index, deskName(person), id === "b" ? 41 : 0);
  const photoLeft = index % 2 === 0;

  const pick = (position: number) => { goTo(position); setQuery(""); inputRef.current?.blur(); };

  return (
    <section
      className="experience love-experience"
      aria-label="Love notes"
      style={{ "--c": color } as React.CSSProperties}
      onPointerDown={(event) => { if ((event.target as HTMLElement).closest("input, button, .love-results")) return; swipe.current = { y: event.clientY, id: event.pointerId }; }}
      onPointerUp={(event) => {
        const start = swipe.current;
        swipe.current = null;
        if (!start || start.id !== event.pointerId) return;
        const dy = event.clientY - start.y;
        if (Math.abs(dy) > 50) move(dy < 0 ? 1 : -1);
      }}
      onPointerCancel={() => { swipe.current = null; }}
    >
      <span className="love-glow" aria-hidden="true" />
      {["♥", "✦", "♥", "✿", "♥", "✧"].map((glyph, i) => <span key={i} className="love-float" aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>{glyph}</span>)}

      <header className="experience-header people-header love-header">
        <div><span className="eyebrow">06 / FROM THE HEART</span><h1>Said with love.</h1></div>
        <div className="people-tools">
          <div className="love-search-wrap">
            <label className="search love-search">
              <span className="sr-only">Search by name or roll number</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && matches[0]) pick(matches[0].position);
                  else if (event.key === "Escape") { setQuery(""); inputRef.current?.blur(); }
                }}
                placeholder="Find a name…  ( / )"
                autoComplete="off"
              />
            </label>
            {query.trim() && (
              <ul className="love-results" role="listbox">
                {matches.length ? matches.map(({ person: match, position }) => (
                  <li key={match.id}>
                    <button type="button" role="option" aria-selected={position === index} onClick={() => pick(position)}>
                      <strong>{match.name}</strong><small>{match.rollNumber.slice(-4)}</small>
                    </button>
                  </li>
                )) : <li className="love-none">No one by that name</li>}
              </ul>
            )}
          </div>
        </div>
      </header>

      <div className="love-stage">
        <article key={person.id} className={`love-slide ${photoLeft ? "photo-left" : "photo-right"} ${direction > 0 ? "from-below" : "from-above"}`}>
          <figure className="love-photo">
            <span className="love-tape" aria-hidden="true" />
            <img src={person.image} alt={person.name} draggable={false} />
          </figure>
          <div className="love-text">
            <span className="love-quote" aria-hidden="true">“</span>
            <p>{note}</p>
            <div className="love-cite">
              <strong>{person.name}</strong>
              {nicknameFor(person) && <em className="love-nick">“{nicknameFor(person)}”</em>}
              <span>{person.rollNumber}</span>
            </div>
          </div>
        </article>
      </div>

      <nav className="love-nav" aria-label="Move between people">
        <button type="button" className="love-step" onClick={() => move(-1)} disabled={index === 0} aria-label="Previous person"><Icon name="left" /></button>
        <span className="love-count"><strong>{index + 1}</strong> / {people.length}</span>
        <button type="button" className="love-step" onClick={() => move(1)} disabled={index === people.length - 1} aria-label="Next person"><Icon name="right" /></button>
      </nav>
    </section>
  );
}
