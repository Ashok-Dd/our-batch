"use client";

import { useEffect, useRef, useState } from "react";
import type { Student } from "@/types/student";
import { Icon } from "@/components/Icon";
import { useSection } from "@/components/SectionProvider";
import { StudentReveal } from "@/components/StudentReveal";
import { Doodle } from "@/components/signature/Doodle";
import { flourishes } from "@/data/sections/signatureStyles";
import { playSfx } from "@/lib/sfx";

export function SignatureWall() {
  const { signatures, doodles, title } = useSection();
  const [selected, setSelected] = useState<Student | null>(null);
  const [round, setRound] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const noteTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(noteTimer.current), []);

  const open = (sig: (typeof signatures)[number]) => {
    if (sig.student) {
      playSfx("pop");
      setSelected(sig.student);
      return;
    }
    setNote(`${sig.name} — photo coming soon`);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), 2200);
  };

  return (
    <section className="experience signature-experience" aria-label="Signature Wall">
      <div className="signature-board">
        <div className="signature-head">
          <div className="signature-title">★ Signed by all {signatures.length} · {title} · 2023 — 2027 ★</div>
          <button type="button" className="signature-replay" onClick={() => { playSfx("flip"); setRound((value) => value + 1); }} aria-label="Write all the signatures again"><Icon name="shuffle" />Rewrite</button>
        </div>
        <div className="signature-wall" aria-label="Signatures of the whole class. Tap one to meet that person.">
          <div className="sig-doodles" aria-hidden="true">
            {doodles.map((doodle, i) => (
              <span key={i} className={`doodle doodle-${doodle.kind}`} style={{ left: `${doodle.left}%`, top: `${doodle.top}%`, rotate: `${doodle.rotate}deg`, width: doodle.kind === "text" ? "auto" : doodle.size * 1.6, animationDelay: `${1.2 + i * 0.25}s` }}>
                <Doodle kind={doodle.kind} color={doodle.color} word={doodle.word} />
              </span>
            ))}
          </div>
          {signatures.map((sig, index) => (
            <div
              className={`sig ${index < 5 ? "tip-below" : ""}`}
              key={`${index}-${sig.name}-${round}`}
              style={{
                "--len": sig.name.length,
                "--k": sig.font.k,
                "--ink": sig.ink,
                "--delay": `${index * 42}ms`,
                "--rot": `${sig.rotate}deg`,
                "--dx": `${sig.shiftX}%`,
                "--dy": `${sig.shiftY}%`,
                "--s": sig.scale,
                "--mark": sig.mark ?? "transparent",
              } as React.CSSProperties}
            >
              {sig.mark && <span className="sig-mark" aria-hidden="true" />}
              <span className="sig-name" style={{ fontFamily: `"${sig.font.family}", cursive` }}>{sig.name}</span>
              {sig.flourish >= 0 && (
                <svg className="sig-flourish" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d={flourishes[sig.flourish]} />
                </svg>
              )}
              <button type="button" className="sig-hit" onClick={() => open(sig)} aria-label={`${sig.name}'s signature${sig.student ? ". Open profile" : ""}`} />
              <span className="sig-tip" aria-hidden="true">
                {sig.student ? <img src={sig.student.image} alt="" draggable={false} /> : <i>?</i>}
                <b>{sig.name}</b>
              </span>
            </div>
          ))}
        </div>
        {note && <div className="sig-toast" role="status">{note}</div>}
      </div>
      {selected && <StudentReveal student={selected} onClose={() => setSelected(null)} onPick={setSelected} />}
    </section>
  );
}
