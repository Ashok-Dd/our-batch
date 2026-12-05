"use client";

import { useEffect, useMemo, useState } from "react";
import { useSection } from "@/components/SectionProvider";
import { Icon } from "@/components/Icon";
import { GoodbyeArt } from "@/components/goodbye/GoodbyeArt";
import { GoodbyeScene, GoodbyeSky } from "@/components/goodbye/GoodbyeBackdrop";
import { buildGoodbyeLayout } from "@/lib/goodbyeLayout";
import { ringBell } from "@/lib/sfx";
import { byRoll, seededRandom } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Goodbye: the last bell                                             */
/* ------------------------------------------------------------------ */
const goodbyeLines = [
  "It started with strangers…",
  "a bench, a bell, and a syllabus nobody read.",
  "We learned to code… and to laugh at 2 AM.",
  "We shared notes, tiffins, and silence.",
  "Some benches were never quiet.",
  "Four years went by like one long lecture.",
  "And now… the last bell.",
];

type GoodbyePhase = "lines" | "bell" | "form" | "final";

const motes = (() => {
  const random = seededRandom(404);
  return Array.from({ length: 12 }, () => ({ left: random() * 100, size: 3 + random() * 4, duration: 14 + random() * 16, delay: -random() * 30, drift: (random() - 0.5) * 80 }));
})();

export function Goodbye({ onBack }: { onBack: () => void }) {
  const { students, title } = useSection();
  const goodbyeFaces = useMemo(() => students.filter((student) => student.hasPhoto).sort(byRoll), [students]);
  const [phase, setPhase] = useState<GoodbyePhase>("lines");
  const [line, setLine] = useState(0);
  const [round, setRound] = useState(0);
  const [layout, setLayout] = useState<ReturnType<typeof buildGoodbyeLayout> | null>(null);

  useEffect(() => {
    const fit = () => setLayout(buildGoodbyeLayout(window.innerWidth, window.innerHeight, goodbyeFaces.length));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // A slow, fixed timeline: each line fades in and out, the bell tolls three times, the photos fly in and spell MISS U, then the thank-you.
  useEffect(() => {
    const timers: number[] = [];
    const later = (delay: number, action: () => void) => { timers.push(window.setTimeout(action, delay)); };
    if (phase === "lines") {
      later(4600, () => (line + 1 < goodbyeLines.length ? setLine(line + 1) : setPhase("bell")));
    } else if (phase === "bell") {
      ringBell();
      later(1700, ringBell);
      later(3400, ringBell);
      later(5400, () => setPhase("form"));
    } else if (phase === "form") {
      later(9500, () => setPhase("final"));
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [phase, line, round]);

  const night = phase === "lines" ? (line + 1) / (goodbyeLines.length + 1) : 1;
  const formed = phase === "form" || phase === "final";

  // every photo waits just outside the screen, on a random side, until the bell has rung
  const starts = useMemo(() => {
    if (!layout) return [];
    const { width, height, size } = layout;
    return goodbyeFaces.map((_, index) => {
      const random = seededRandom(index * 977 + round * 7919 + 13);
      const side = Math.floor(random() * 4);
      const margin = size * 2;
      const x = side === 0 ? -margin - random() * width * 0.15 : side === 1 ? width + margin + random() * width * 0.15 : random() * width;
      const y = side === 2 ? -margin - random() * height * 0.15 : side === 3 ? height + margin + random() * height * 0.15 : random() * height;
      return { x, y, spin: (random() - 0.5) * 720, delay: random() * 2.4 };
    });
  }, [layout, round]);

  const skip = () => setPhase("form");
  const replay = () => { setLine(0); setPhase("lines"); setRound((value) => value + 1); };

  return (
    <section className={`experience goodbye-experience gb-phase-${phase}`} style={{ "--night": night } as React.CSSProperties} aria-label="Goodbye">
      <div className="gb-night" aria-hidden="true" />
      <div className="gb-stars" aria-hidden="true" />
      <div className="gb-motes" aria-hidden="true">
        {motes.map((mote, i) => (
          <span key={i} style={{ left: `${mote.left}%`, width: mote.size, height: mote.size, animationDuration: `${mote.duration}s`, animationDelay: `${mote.delay}s`, "--drift": `${mote.drift}px` } as React.CSSProperties} />
        ))}
      </div>

      <GoodbyeSky />
      <GoodbyeScene />
      {(phase === "lines" || phase === "bell") && (
        <div key={phase === "lines" ? `art-${line}-${round}` : "art-bell"} className={`gb-art ${phase === "bell" ? "gb-art-bell" : ""}`} aria-hidden="true">
          <GoodbyeArt index={phase === "lines" ? line : goodbyeLines.length - 1} />
        </div>
      )}

      <div className={`gb-text ${phase === "final" ? "is-final" : ""}`} aria-live="polite">
        {phase === "lines" && <p key={`line-${line}-${round}`} className="gb-line">{goodbyeLines[line]}</p>}
        {phase === "bell" && <p key="bell" className="gb-line gb-bell">The last bell is ringing.</p>}
        {phase === "final" && (
          <div className="gb-final">
            <h1>Thank you for being the best chapter of our lives.</h1>
            <p>{title} · SRKR Engineering College · 2023 — 2027</p>
            <p className="gb-small">Wherever life takes us, this classroom will always be home.</p>
            <div className="gb-actions">
              <button type="button" className="deck-btn hint" onClick={replay}><Icon name="bell" />Replay</button>
              <button type="button" className="deck-btn" onClick={onBack}><Icon name="home" />Back to the classroom</button>
            </div>
          </div>
        )}
      </div>

      {layout && starts.length > 0 && (
        <div className={`gb-class ${phase === "final" ? "settled" : ""}`} aria-hidden="true" style={{ "--face": `${layout.size}px` } as React.CSSProperties}>
          {goodbyeFaces.map((student, index) => {
            const [tx, ty] = layout.targets[index];
            const start = starts[index];
            return (
              <span
                key={`${student.id}-${round}`}
                className="gb-lantern"
                style={{ "--x": `${(formed ? tx : start.x) - layout.size / 2}px`, "--y": `${(formed ? ty : start.y) - layout.size / 2}px`, "--r": formed ? "0deg" : `${start.spin}deg`, "--d": `${start.delay}s` } as React.CSSProperties}
              >
                <img src={student.image} alt="" draggable={false} />
              </span>
            );
          })}
        </div>
      )}

      {phase !== "final" && <button type="button" className="gb-skip" onClick={skip}>Skip</button>}
    </section>
  );
}
