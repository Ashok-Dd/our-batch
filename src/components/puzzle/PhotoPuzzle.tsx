"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSection } from "@/components/SectionProvider";
import { Confetti } from "@/components/Confetti";
import { Icon } from "@/components/Icon";
import { PUZZLE_SIZES, shuffledTiles, slideTiles } from "@/lib/puzzle";
import { playSfx } from "@/lib/sfx";
import { formatTime } from "@/lib/utils";

export function PhotoPuzzle() {
  const { students: everyone } = useSection();
  // real photos make the best puzzles; until some are added, the cartoon portraits are used
  const students = useMemo(() => { const real = everyone.filter((item) => item.hasPhoto !== false); return real.length ? real : everyone; }, [everyone]);
  const bag = useRef<number[]>([]);
  const tileRefs = useRef(new Map<number, HTMLDivElement>());
  const previousRects = useRef(new Map<number, DOMRect>());
  const boardRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ pos: number; x: number; y: number; moved: boolean; pointerId: number } | null>(null);
  const peekTimer = useRef(0);

  const nextStudentIndex = () => {
    if (!bag.current.length) {
      bag.current = students.map((_, index) => index);
      for (let i = bag.current.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag.current[i], bag.current[j]] = [bag.current[j], bag.current[i]];
      }
    }
    return bag.current.pop()!;
  };

  const [size, setSize] = useState<number>(3);
  const [studentIndex, setStudentIndex] = useState(nextStudentIndex);
  const [tiles, setTiles] = useState<number[]>(() => shuffledTiles(3));
  const [serial, setSerial] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ pos: number; dx: number; dy: number } | null>(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [peek, setPeek] = useState(false);
  const [mode, setMode] = useState<"swap" | "slide">("swap");
  const [bests, setBests] = useState<Record<string, { time: number; moves: number }>>({});
  const [newBest, setNewBest] = useState(false);

  const student = students[studentIndex];
  const solved = tiles.every((tile, index) => tile === index);

  useEffect(() => () => window.clearTimeout(peekTimer.current), []);
  useEffect(() => {
    try { setBests(JSON.parse(window.localStorage.getItem("cse-puzzle-best") ?? "{}")); } catch { /* ignore */ }
  }, []);
  const bestKey = `${mode}-${size}`;
  const best = bests[bestKey];
  const blankId = size * size - 1;
  const blankPos = mode === "slide" ? tiles.indexOf(blankId) : -1;

  useEffect(() => {
    if (solved) return;
    const interval = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [solved, serial]);

  // FLIP: slide tiles from where they were to where they are now.
  useLayoutEffect(() => {
    tileRefs.current.forEach((element, id) => {
      const now = element.getBoundingClientRect();
      const before = previousRects.current.get(id);
      if (before) {
        const dx = before.left - now.left;
        const dy = before.top - now.top;
        if (dx || dy) element.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.34, 1.4, .5, 1)" });
      }
      previousRects.current.set(id, now);
    });
  }, [tiles]);

  // when a puzzle is finished: sound, and remember a personal best for this mode + size
  useEffect(() => {
    if (!solved || moves === 0) return;
    playSfx("win");
    setBests((current) => {
      const previous = current[bestKey];
      if (previous && previous.time <= seconds) return current;
      const next = { ...current, [bestKey]: { time: seconds, moves } };
      window.localStorage.setItem("cse-puzzle-best", JSON.stringify(next));
      if (previous) setNewBest(true);
      return next;
    });
  }, [solved]); // eslint-disable-line react-hooks/exhaustive-deps

  const startPuzzle = (nextSize = size, newPicture = true, nextMode = mode) => {
    previousRects.current = new Map();
    if (newPicture) setStudentIndex(nextStudentIndex());
    setSize(nextSize);
    setMode(nextMode);
    setNewBest(false);
    setTiles(nextMode === "slide" ? slideTiles(nextSize) : shuffledTiles(nextSize));
    setSerial((value) => value + 1);
    setPicked(null);
    setDrag(null);
    setMoves(0);
    setSeconds(0);
    setPeek(false);
  };

  const swap = (a: number, b: number) => {
    if (a === b) return;
    const next = [...tiles];
    [next[a], next[b]] = [next[b], next[a]];
    setTiles(next);
    setMoves((value) => value + 1);
    playSfx("tick");
    if (next.every((tile, index) => tile === index)) setSolvedCount((value) => value + 1);
  };
  const adjacentToBlank = (pos: number) => {
    const dr = Math.abs(Math.floor(pos / size) - Math.floor(blankPos / size));
    const dc = Math.abs((pos % size) - (blankPos % size));
    return dr + dc === 1;
  };

  // sliding mode: arrow keys slide the neighbouring tile into the gap
  useEffect(() => {
    if (mode !== "slide" || solved) return;
    const onKey = (event: KeyboardEvent) => {
      const row = Math.floor(blankPos / size);
      const col = blankPos % size;
      let from = -1;
      if (event.key === "ArrowUp" && row < size - 1) from = blankPos + size;
      else if (event.key === "ArrowDown" && row > 0) from = blankPos - size;
      else if (event.key === "ArrowLeft" && col < size - 1) from = blankPos + 1;
      else if (event.key === "ArrowRight" && col > 0) from = blankPos - 1;
      if (from < 0) return;
      event.preventDefault();
      swap(from, blankPos);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const positionOf = (event: React.PointerEvent) =>
    Number((event.target as HTMLElement).closest<HTMLElement>("[data-pos]")?.dataset.pos ?? NaN);

  const onPointerDown = (event: React.PointerEvent) => {
    if (solved || event.button !== 0) return;
    const pos = positionOf(event);
    if (Number.isNaN(pos)) return;
    if (mode === "slide" && tiles[pos] === blankId) return;
    boardRef.current?.setPointerCapture(event.pointerId);
    gesture.current = { pos, x: event.clientX, y: event.clientY, moved: false, pointerId: event.pointerId };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved && Math.hypot(dx, dy) < 8) return;
    current.moved = true;
    if (mode === "swap") setDrag({ pos: current.pos, dx, dy });
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const current = gesture.current;
    gesture.current = null;
    if (!current) return;
    if (boardRef.current?.hasPointerCapture(event.pointerId)) boardRef.current.releasePointerCapture(event.pointerId);
    setDrag(null);
    if (mode === "slide") {
      if (adjacentToBlank(current.pos)) swap(current.pos, blankPos);
      return;
    }
    if (current.moved) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-pos]");
      const targetPos = Number(target?.dataset.pos ?? NaN);
      if (!Number.isNaN(targetPos)) swap(current.pos, targetPos);
      setPicked(null);
      return;
    }
    if (picked === null) setPicked(current.pos);
    else if (picked === current.pos) setPicked(null);
    else {
      swap(picked, current.pos);
      setPicked(null);
    }
  };

  const showPeek = () => {
    setPeek(true);
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => setPeek(false), 1800);
  };

  return (
    <section className="experience puzzle-experience hunt-experience" aria-label="Photo Puzzle">
      <header className="experience-header people-header">
        <div><span className="eyebrow">03 / PUZZLE</span><h1>Piece it together.</h1></div>
        <div className="people-tools">
          <strong className="score">{formatTime(seconds)} · {moves}<span className="score-unit"> moves</span></strong>
          {best && <span className="hunt-clock" title="Your best for this mode and size"><Icon name="star" />{formatTime(best.time)}<small>best</small></span>}
          <button type="button" className="deck-btn hint" onClick={showPeek} disabled={solved} aria-label="Peek at the picture"><Icon name="bulb" /><span className="btn-label">Peek</span></button>
          <button type="button" className="deck-btn shuffle" onClick={() => startPuzzle(size, true)} aria-label="Skip to another picture"><Icon name="shuffle" /><span className="btn-label">Skip</span></button>
        </div>
      </header>

      <div className="deck-filters" role="group" aria-label="Mode and difficulty">
        {(["swap", "slide"] as const).map((option) => (
          <button key={option} type="button" className={`deck-chip chip-boy ${mode === option ? "on" : ""}`} aria-pressed={mode === option} onClick={() => option !== mode && startPuzzle(size, false, option)}>
            <Icon name={option === "swap" ? "shuffle" : "right"} /><span>{option === "swap" ? "Swap" : "Slide"}</span>
          </button>
        ))}
        {PUZZLE_SIZES.map((option) => (
          <button key={option} type="button" className={`deck-chip chip-all ${size === option ? "on" : ""}`} aria-pressed={size === option} onClick={() => option !== size && startPuzzle(option, false)}>
            <Icon name="puzzle" /><span>{option}×{option}</span>
          </button>
        ))}
        <span className="deck-chip puzzle-solved"><Icon name="star" />Solved<small>{solvedCount}</small></span>
      </div>

      <div className="hunt-stage puzzle-stage">
        <div
          key={serial}
          ref={boardRef}
          className={`puzzle-board ${solved ? "solved" : ""}`}
          style={{ "--n": size } as React.CSSProperties}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { gesture.current = null; setDrag(null); }}
          role="application"
          aria-label={mode === "slide" ? "Sliding puzzle. Tap a block next to the gap, or use the arrow keys, to slide it in." : "Jigsaw board. Tap one block, then another to swap them, or drag a block onto another."}
        >
          {tiles.map((tile, pos) => (
            <div
              key={tile}
              ref={(element) => { if (element) tileRefs.current.set(tile, element); else tileRefs.current.delete(tile); }}
              data-pos={pos}
              className={`ptile ${picked === pos ? "picked" : ""} ${tile === pos && !(mode === "slide" && tile === blankId) ? "right" : ""} ${drag?.pos === pos ? "dragging" : ""} ${mode === "slide" && tile === blankId && !solved ? "blank" : ""} ${mode === "slide" && !solved && tile !== blankId && adjacentToBlank(pos) ? "movable" : ""}`}
              style={{
                "--col": tile % size,
                "--row": Math.floor(tile / size),
                transform: drag?.pos === pos ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.07)` : undefined,
              } as React.CSSProperties}
            >
              <img src={student.image} alt="" draggable={false} />
            </div>
          ))}
          {peek && <div className="puzzle-peek"><img src={student.image} alt="" draggable={false} /></div>}
        </div>

        {solved && (
          <>
            <Confetti spread={0.5} />
            <div className="puzzle-win" role="status">
              <span className="puzzle-win-kicker">YOU DID IT!</span>
              <strong>It&apos;s {student.name}</strong>
              <small>{student.rollNumber} · {moves} moves · {formatTime(seconds)}{newBest ? " · new best!" : ""}</small>
              <button type="button" className="deck-btn" onClick={() => startPuzzle(size, true)}><Icon name="right" />Next picture</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
