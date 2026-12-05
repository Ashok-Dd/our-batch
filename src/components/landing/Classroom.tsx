"use client";

import { useCallback, useEffect, useState } from "react";
import type { Student } from "@/types/student";
import { RollCallHud } from "@/components/landing/RollCallHud";
import { useSection } from "@/components/SectionProvider";
import { BENCH_H, BENCH_PITCH, BENCH_W, COLS_TOP, COL_LEFTS, WORLD_W } from "@/data/sections/build";
import type { SectionData } from "@/data/sections/build";
import { useCameraPan } from "@/hooks/useCameraPan";
import { useRollCall } from "@/hooks/useRollCall";
import { playSfx } from "@/lib/sfx";
import { ringColors } from "@/lib/theme";

interface ClassColumnProps {
  col: SectionData["classCols"][number];
  colIndex: number;
  /** the student Sir is calling right now (if any) and whether they are answering */
  calledId: string | undefined;
  replying: boolean;
  present: Set<string>;
  onSeatClick: (student: Student) => void;
}

/** One column of benches: three students (or a backpack) on each. */
function ClassColumn({ col, colIndex, calledId, replying, present, onSeatClick }: ClassColumnProps) {
  const { deskName, seatOrder } = useSection();
  return (
    <div className="class-col" style={{ left: COL_LEFTS[colIndex], top: COLS_TOP, width: BENCH_W }}>
      {col.benches.map((bench, benchIndex) => (
        <div
          key={benchIndex}
          className="bench"
          style={{ top: benchIndex * BENCH_PITCH, width: BENCH_W, height: BENCH_H, "--n": colIndex * 2 + benchIndex } as React.CSSProperties}
        >
          <div className="bench-desk" aria-hidden="true">
            <span className="desk-tags">
              {[0, 1, 2].map((seat) => <b key={seat}>{bench[seat] ? deskName(bench[seat]) : ""}</b>)}
            </span>
          </div>
          <div className="bench-legs" aria-hidden="true"><i /><i /></div>
          <div className="bench-seats">
            {[0, 1, 2].map((seat) => {
              const student = bench[seat];
              if (!student) return <span key={seat} className="seat empty" aria-hidden="true"><i className="backpack" /></span>;
              const global = seatOrder.indexOf(student);
              const called = calledId === student.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  className={`seat ${called ? (replying ? "replying" : "asked") : ""} ${present.has(student.id) ? "present" : ""}`}
                  style={{ "--ring": ringColors[global % ringColors.length], "--bob": `${3 + (global % 5) * 0.6}s`, "--bob-delay": `${-(global % 7) * 0.5}s` } as React.CSSProperties}
                  onClick={() => onSeatClick(student)}
                  aria-label={`${student.name}, ${col.sub}. Open profile`}
                >
                  <span className="seat-head"><img src={student.image} alt="" draggable={false} /></span>
                  {called && replying && <span className="present-bubble">Present sir!</span>}
                  {present.has(student.id) && <span className="present-tick" aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const COLUMN_SIGNS = [
  { key: "girls", title: "Beauties", tone: "#ff5d8f", from: 0, to: 1 },
  { key: "boys", title: "Heroes", tone: "#4cc9f0", from: 2, to: 3 },
];

interface ClassroomProps {
  onOpen: (student: Student) => void;
  paused: boolean;
  onRollAudio: (active: boolean) => void;
  titleMode: "drop" | "hidden" | "show";
}

/** The classroom: a draggable canvas with four columns of benches (girls, girls, boys, boys). */
export function Classroom({ onOpen, paused, onRollAudio, titleMode }: ClassroomProps) {
  const [hint, setHint] = useState(true);
  const hideHint = useCallback(() => setHint(false), []);
  useEffect(() => {
    const timer = window.setTimeout(hideHint, 12000);
    return () => window.clearTimeout(timer);
  }, [hideHint]);

  const camera = useCameraPan({ paused, onInteract: hideHint });
  const rollCall = useRollCall({ paused, onRollAudio, followTo: camera.followTo, enableFollow: camera.enableFollow, cancelFollow: camera.cancelFollow, onStart: hideHint });
  const { roll } = rollCall;

  const { classCols, rollList, title, worldHeight } = useSection();
  const calling = roll.phase === "calling";
  const calledId = calling ? rollList[roll.index]?.student?.id : undefined;

  return (
    <div className="classroom" role="region" aria-label="Our classroom: four columns of benches, three students on each">
      <div ref={camera.viewRef} className="class-view" {...camera.handlers}>
        <div ref={camera.worldRef} className="class-world" style={{ width: WORLD_W, height: worldHeight }}>
          <div className={`class-title ${titleMode === "hidden" ? "is-hidden" : titleMode === "show" ? "is-show" : ""}`} style={{ left: WORLD_W / 2 }}>
            <strong>{title}</strong>
            <span>SRKR Engineering College · Batch 2023 — 2027</span>
          </div>
          {COLUMN_SIGNS.map((sign) => (
            <div key={sign.key} className="col-sign" style={{ "--tone": sign.tone, left: (COL_LEFTS[sign.from] + COL_LEFTS[sign.to] + BENCH_W) / 2, top: COLS_TOP - 138 } as React.CSSProperties}>
              <strong>{sign.title}</strong>
            </div>
          ))}
          {classCols.map((col, colIndex) => (
            <ClassColumn
              key={col.key}
              col={col}
              colIndex={colIndex}
              calledId={calledId}
              replying={calling && roll.step === "reply"}
              present={rollCall.present}
              onSeatClick={(student) => {
                if (camera.suppressClick.current) return;
                playSfx("pop");
                onOpen(student);
              }}
            />
          ))}
        </div>
      </div>

      <RollCallHud
        roll={roll}
        voiceOn={rollCall.voiceOn}
        fast={rollCall.fast}
        paused={paused}
        onToggleFast={rollCall.toggleFast}
        onToggleVoice={rollCall.toggleVoice}
        onStop={rollCall.stopRoll}
        onReplay={() => rollCall.startRoll(false)}
      />
      {hint && roll.phase === "off" && <div className="class-hint" aria-hidden="true"><span className="hand">☝</span> Drag, scroll or use the arrow keys to look around · tap a student</div>}
    </div>
  );
}
