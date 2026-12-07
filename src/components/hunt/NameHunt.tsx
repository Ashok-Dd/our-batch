"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useSection } from "@/components/SectionProvider";
import { buildHuntBoard } from "@/lib/huntBoard";
import type { FoundLine, HuntBoard, HuntLine } from "@/lib/huntBoard";
import { playSfx } from "@/lib/sfx";
import { toonColors } from "@/lib/theme";
import { clamp, formatTime } from "@/lib/utils";

const HuntLetters = memo(function HuntLetters({ grid }: { grid: string[][] }) {
  return (
    <div className="hunt-letters" aria-hidden="true">
      {grid.map((row, r) => row.map((letter, c) => <span key={`${r}-${c}`}>{letter}</span>))}
    </div>
  );
});

function lineGeometry(line: HuntLine, size: number): React.CSSProperties {
  const cell = 100 / size;
  const unit = Math.hypot(line.dr, line.dc) || 1;
  const pad = cell * 0.44;
  const height = cell * 0.88;
  const length = line.k * unit * cell + pad * 2;
  return {
    left: `${(line.c + 0.5) * cell - pad}%`,
    top: `${(line.r + 0.5) * cell - height / 2}%`,
    width: `${length}%`,
    height: `${height}%`,
    transformOrigin: `${(pad / length) * 100}% 50%`,
    transform: `rotate(${(Math.atan2(line.dr, line.dc) * 180) / Math.PI}deg)`,
  };
}

export function NameHunt() {
  const { huntWords } = useSection();
  const [board, setBoard] = useState<HuntBoard>(() => buildHuntBoard(huntWords));
  const [foundLines, setFoundLines] = useState<FoundLine[]>([]);
  const [selection, setSelection] = useState<HuntLine | null>(null);
  const [hint, setHint] = useState<{ r: number; c: number } | null>(null);
  const [showNames, setShowNames] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const origin = useRef<{ r: number; c: number } | null>(null);
  const selectionRef = useRef<HuntLine | null>(null);
  const toastTimer = useRef(0);
  const hintTimer = useRef(0);
  const anchor = useRef<{ r: number; c: number } | null>(null);
  const [anchorCell, setAnchorCell] = useState<{ r: number; c: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [streak, setStreak] = useState(0);
  const elapsedRef = useRef(0);
  const lastFoundAt = useRef(-100);

  const foundLabels = useMemo(() => new Set(foundLines.map((line) => line.label)), [foundLines]);
  const total = huntWords.length;
  const complete = foundLines.length === total;

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("cse-hunt-best"));
    if (saved > 0) setBest(saved);
  }, []);
  useEffect(() => {
    if (!running || complete) return;
    const timer = window.setInterval(() => setElapsed((value) => { elapsedRef.current = value + 1; return value + 1; }), 1000);
    return () => window.clearInterval(timer);
  }, [running, complete]);
  useEffect(() => {
    if (!complete) return;
    playSfx("win");
    const saved = Number(window.localStorage.getItem("cse-hunt-best")) || Infinity;
    if (elapsed < saved) {
      window.localStorage.setItem("cse-hunt-best", String(elapsed));
      setBest(elapsed);
      setNewBest(true);
    }
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => {
    window.clearTimeout(toastTimer.current);
    window.clearTimeout(hintTimer.current);
  }, []);

  const say = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1900);
  };

  const cellAt = (event: React.PointerEvent) => {
    const rect = boardRef.current!.getBoundingClientRect();
    const cell = rect.width / board.size;
    return {
      cell,
      rect,
      r: clamp((event.clientY - rect.top) / cell, 0, board.size - 0.001) | 0,
      c: clamp((event.clientX - rect.left) / cell, 0, board.size - 0.001) | 0,
    };
  };

  const measure = (event: React.PointerEvent): HuntLine | null => {
    const start = origin.current;
    if (!start || !boardRef.current) return null;
    const { cell, rect } = cellAt(event);
    const vx = event.clientX - (rect.left + (start.c + 0.5) * cell);
    const vy = event.clientY - (rect.top + (start.r + 0.5) * cell);
    if (Math.hypot(vx, vy) < cell * 0.5) return { ...start, dr: 0, dc: 0, k: 0 };
    const step = Math.round(Math.atan2(vy, vx) / (Math.PI / 4));
    const dc = Math.round(Math.cos(step * Math.PI / 4));
    const dr = Math.round(Math.sin(step * Math.PI / 4));
    const unit = Math.hypot(dr, dc);
    let k = Math.max(0, Math.round((vx * dc + vy * dr) / unit / (cell * unit)));
    while (k > 0 && (start.r + dr * k < 0 || start.r + dr * k >= board.size || start.c + dc * k < 0 || start.c + dc * k >= board.size)) k--;
    return { ...start, dr, dc, k };
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 || complete) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setRunning(true);
    const { r, c } = cellAt(event);
    origin.current = { r, c };
    const line = { r, c, dr: 0, dc: 0, k: 0 };
    selectionRef.current = line;
    setSelection(line);
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (!origin.current) return;
    const line = measure(event);
    if (!line) return;
    const previous = selectionRef.current;
    if (previous && previous.dr === line.dr && previous.dc === line.dc && previous.k === line.k) return;
    selectionRef.current = line;
    setSelection(line);
  };
  const evaluate = (line: HuntLine) => {
    let text = "";
    for (let i = 0; i <= line.k; i++) text += board.grid[line.r + line.dr * i][line.c + line.dc * i];
    const reversed = [...text].reverse().join("");
    const match = huntWords.find((entry) => !foundLabels.has(entry.label) && (entry.word === text || entry.word === reversed));
    if (!match) return;
    const quick = elapsedRef.current - lastFoundAt.current <= 25;
    lastFoundAt.current = elapsedRef.current;
    const nextStreak = quick ? streak + 1 : 1;
    setStreak(nextStreak);
    setFoundLines((lines) => [...lines, { ...line, label: match.label, color: toonColors[lines.length % toonColors.length] }]);
    setHint(null);
    playSfx("found");
    say(nextStreak >= 3 ? `Found ${match.label}! Streak ×${nextStreak}` : `Found ${match.label}!`);
  };
  const finish = (event: React.PointerEvent) => {
    const line = origin.current ? measure(event) ?? selectionRef.current : null;
    origin.current = null;
    selectionRef.current = null;
    setSelection(null);
    if (!line) return;
    if (line.k < 1) {
      // a plain tap: tap the first letter, then tap the last letter (easier than dragging on a phone)
      const from = anchor.current;
      if (from && (from.r !== line.r || from.c !== line.c)) {
        const dr = line.r - from.r;
        const dc = line.c - from.c;
        if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
          anchor.current = null;
          setAnchorCell(null);
          evaluate({ r: from.r, c: from.c, dr: Math.sign(dr), dc: Math.sign(dc), k: Math.max(Math.abs(dr), Math.abs(dc)) });
          return;
        }
      }
      anchor.current = { r: line.r, c: line.c };
      setAnchorCell({ r: line.r, c: line.c });
      return;
    }
    anchor.current = null;
    setAnchorCell(null);
    evaluate(line);
  };

  const showHint = () => {
    const remaining = huntWords.filter((entry) => !foundLabels.has(entry.label));
    if (!remaining.length) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHint(board.starts[pick.label]);
    say("Look for a name starting here…");
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 3200);
  };
  const newBoard = () => {
    setBoard(buildHuntBoard(huntWords));
    setElapsed(0);
    elapsedRef.current = 0;
    lastFoundAt.current = -100;
    setRunning(false);
    setNewBest(false);
    setStreak(0);
    anchor.current = null;
    setAnchorCell(null);
    setFoundLines([]);
    setSelection(null);
    setHint(null);
    setShowNames(false);
  };

  const cell = 100 / board.size;

  return (
    <section className="experience hunt-experience" aria-label="Name Hunt">
      <header className="experience-header people-header">
        <div><span className="eyebrow">02 / NAME HUNT</span><h1>Find the familiar.</h1></div>
        <div className="people-tools">
          <strong className="score">{foundLines.length} / {total}</strong>
          <span className="hunt-clock" title={best ? `Best time ${formatTime(best)}` : "Your time"}><Icon name="clock" />{formatTime(elapsed)}{best ? <small>best {formatTime(best)}</small> : null}</span>
          <button type="button" className="deck-btn" onClick={() => setShowNames(true)} aria-label="Show the names to find"><Icon name="list" /><span className="btn-label">Names</span></button>
          <button type="button" className="deck-btn hint" onClick={showHint} disabled={complete} aria-label="Hint"><Icon name="bulb" /><span className="btn-label">Hint</span></button>
          <button type="button" className="deck-btn shuffle" onClick={newBoard} aria-label="New board"><Icon name="shuffle" /><span className="btn-label">New</span></button>
        </div>
      </header>

      <div className="hunt-stage">
        <div
          ref={boardRef}
          className="hunt-board"
          style={{ "--n": board.size } as React.CSSProperties}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finish}
          onPointerCancel={() => { origin.current = null; selectionRef.current = null; setSelection(null); }}
          role="application"
          aria-label={`Word search board with ${total} names. Drag across letters to select a name, or tap its first letter and then its last.`}
        >
          <div className="hunt-lines" aria-hidden="true">
            {foundLines.map((line) => <span key={line.label} className="hunt-line found" style={{ ...lineGeometry(line, board.size), background: line.color }} />)}
            {selection && <span className="hunt-line live" style={lineGeometry(selection, board.size)} />}
            {anchorCell && <span className="hunt-hint hunt-anchor" style={{ left: `${anchorCell.c * cell}%`, top: `${anchorCell.r * cell}%`, width: `${cell}%`, height: `${cell}%` }} />}
            {hint && <span className="hunt-hint" style={{ left: `${hint.c * cell}%`, top: `${hint.r * cell}%`, width: `${cell}%`, height: `${cell}%` }} />}
          </div>
          <HuntLetters grid={board.grid} />
        </div>
        {toast && <div className="hunt-toast" role="status">{toast}</div>}
      </div>

      {showNames && (
        <div className="hunt-names-veil" onClick={() => setShowNames(false)}>
          <div className="hunt-names" role="dialog" aria-modal="true" aria-label="Names to find" onClick={(event) => event.stopPropagation()}>
            <header><h2>Names to find</h2><span className="score">{foundLines.length} / {total}</span><button type="button" className="person-close" onClick={() => setShowNames(false)} aria-label="Close names list">×</button></header>
            <ul>
              {huntWords.map((entry) => <li key={entry.label} className={foundLabels.has(entry.label) ? "done" : ""}>{entry.label}</li>)}
            </ul>
          </div>
        </div>
      )}

      {complete && (
        <div className="hunt-win" role="status">
          <strong>You found everyone!</strong>
          <span>All {total} names found in {formatTime(elapsed)}.{newBest ? " That's your best time!" : ""}</span>
          <button type="button" className="deck-btn" onClick={newBoard}><Icon name="shuffle" />Play again</button>
        </div>
      )}
    </section>
  );
}
