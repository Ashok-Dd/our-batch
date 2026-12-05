"use client";

import { useSection } from "@/components/SectionProvider";

/** The flying "CSE — A" title plus the sparkles around the coin while it lifts off. */
export function TitleFly({ flyRef, style, flying, coinSpot }: { flyRef: React.RefObject<HTMLDivElement | null>; style: React.CSSProperties; flying: boolean; coinSpot: { x: number; y: number } | null }) {
  const { title } = useSection();
  return (
    <>
      <div ref={flyRef} className={`title-fly ${flying ? "is-flying" : ""}`} style={style} aria-hidden="true">
        <strong>{title}</strong>
        <span>SRKR Engineering College · Batch 2023 — 2027</span>
      </div>
      {coinSpot && Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2;
        return (
          <i
            key={i}
            className="lift-spark"
            aria-hidden="true"
            style={{ "--x": `${coinSpot.x}px`, "--y": `${coinSpot.y}px`, "--dx": `${Math.cos(angle) * 110}px`, "--dy": `${Math.sin(angle) * 110}px`, animationDelay: `${(i % 3) * 0.06}s` } as React.CSSProperties}
          >
            {["✦", "★", "✧"][i % 3]}
          </i>
        );
      })}
    </>
  );
}
