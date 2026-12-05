"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useSection } from "@/components/SectionProvider";
import type { Student } from "@/types/student";
import { playSfx } from "@/lib/sfx";
import { toonColors } from "@/lib/theme";

export function StudentReveal({
  student,
  onClose,
  onPrevious,
  onNext,
  onPick,
}: {
  student: Student;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onPick?: (student: Student) => void;
}) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onPrevious?.();
      if (event.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNext, onPrevious]);

  const { students, classCols, deskName, seatMeta, title } = useSection();
  const number = students.findIndex((item) => item.id === student.id) + 1;
  const meta = seatMeta.get(student.id);
  const mates = meta ? classCols[meta.col].benches[meta.bench].filter((mate) => mate.id !== student.id) : [];
  const stop = (handler?: () => void) => (event: React.MouseEvent) => {
    event.stopPropagation();
    handler?.();
  };

  return createPortal(
    <div className="person-reveal" role="dialog" aria-modal="true" aria-label={`${student.name}'s profile`} onClick={onClose}>
      <div className="person-stars" aria-hidden="true" />
      {onPrevious && <button className="person-step previous" onClick={stop(onPrevious)} aria-label="Previous person">‹</button>}
      <article className="person-card" style={{ "--c": toonColors[number % toonColors.length] } as React.CSSProperties} onClick={(event) => event.stopPropagation()}>
        <button className="person-close" onClick={onClose} aria-label="Close profile">×</button>
        <div className="person-body" key={student.id}>
          <span className="person-overline">ONE OF OUR OWN<i>·</i>NO. {String(number).padStart(2, "0")} / {students.length}</span>
          <div className="person-portrait">
            <span className="person-halo" />
            <span className="person-orbit" />
            <span className="person-arch"><img src={student.image} alt={student.name} /></span>
          </div>
          <h2>{student.name}</h2>
          <span className="person-rule" aria-hidden="true"><i />✧<i /></span>
          <div className="person-roll">
            <span>REGISTRATION NUMBER</span>
            <strong>{student.rollNumber}</strong>
          </div>
          <span className="person-class">B.TECH <i>·</i> {title} <i>·</i> 2023—2027</span>
          {meta && (
            <div className="person-bench">
              <span className="person-seat">{classCols[meta.col].title} · Bench {meta.bench + 1}</span>
              {mates.length > 0 && <small>sits with</small>}
              {mates.map((mate) => (
                <button key={mate.id} type="button" onClick={stop(() => { playSfx("pop"); onPick?.(mate); })} aria-label={`Open ${mate.name}`}>
                  <img src={mate.image} alt="" draggable={false} /><b>{deskName(mate)}</b>
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="person-departure">THE YEARS MOVE ON. THE STORIES STAY.</span>
      </article>
      {onNext && <button className="person-step next" onClick={stop(onNext)} aria-label="Next person">›</button>}
    </div>,
    document.body,
  );
}
