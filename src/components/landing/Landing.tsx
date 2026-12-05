"use client";

import { useEffect, useState } from "react";
import { useSection } from "@/components/SectionProvider";
import type { Student } from "@/types/student";
import { StudentReveal } from "@/components/StudentReveal";
import { Classroom } from "@/components/landing/Classroom";
import { IntroLayers } from "@/components/landing/IntroScene";
import { TitleFly } from "@/components/landing/TitleFly";
import { useIntroTimeline } from "@/hooks/useIntroTimeline";
import { useTitleFlight } from "@/hooks/useTitleFlight";

/** The home screen: the opening scene first, then the classroom (and the profile card on top of it). */
export function Landing({ intro, onIntroDone, onRollAudio }: { intro: boolean; onIntroDone: () => void; onRollAudio: (active: boolean) => void }) {
  const { students, seatOrder, title } = useSection();
  const [selected, setSelected] = useState<Student | null>(null);
  const [layers, setLayers] = useState(true);
  const { swell, lift, skipIntro } = useIntroTimeline({ intro, onIntroDone });
  const flight = useTitleFlight({ intro, lift });

  // Warm the cache with every portrait so the benches never show empty heads.
  useEffect(() => {
    students.forEach((student) => {
      const image = new Image();
      image.src = student.image;
      void image.decode?.().catch(() => {});
    });
  }, []);

  // The sky and coin stay mounted just long enough to cross-fade into the classroom.
  useEffect(() => {
    if (intro) { setLayers(true); return; }
    const timer = window.setTimeout(() => setLayers(false), 1500);
    return () => window.clearTimeout(timer);
  }, [intro]);

  const step = (direction: 1 | -1) =>
    setSelected((current) => {
      if (!current) return null;
      const index = seatOrder.findIndex((item) => item.id === current.id);
      return seatOrder[(index + direction + seatOrder.length) % seatOrder.length];
    });

  const flightActive = lift && !flight.titleLanded;
  const stage = intro ? (swell ? "is-swelling" : "") : `is-landed ${swell ? "is-settling" : ""}`;

  return (
    <main className={`float-home ${stage} ${flightActive ? "is-lifting" : ""}`} aria-label={`SRKR ${title}, batch 2023 to 2027 — our classroom`}>
      {layers && <IntroLayers intro={intro} swell={swell} />}
      {intro && <button type="button" className="intro-skip" onClick={skipIntro}>Skip intro</button>}
      {!intro && <Classroom onOpen={setSelected} paused={selected !== null} onRollAudio={onRollAudio} titleMode={flightActive ? "hidden" : flight.titleLanded ? "show" : "drop"} />}
      {flightActive && <TitleFly flyRef={flight.flyRef} style={flight.flyStyle} flying={flight.flying} coinSpot={flight.coinSpot} />}
      {selected && <StudentReveal student={selected} onClose={() => setSelected(null)} onPrevious={() => step(-1)} onNext={() => step(1)} onPick={setSelected} />}
    </main>
  );
}
