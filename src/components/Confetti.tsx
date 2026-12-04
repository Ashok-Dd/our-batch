"use client";

import { toonColors } from "@/lib/theme";
import { seededRandom } from "@/lib/utils";

const confettiPieces = (() => {
  const random = seededRandom(31);
  return Array.from({ length: 56 }, (_, i) => ({
    x: (random() - 0.5) * 92,
    y: -(8 + random() * 44),
    spin: (random() - 0.5) * 1080,
    delay: random() * 0.18,
    color: toonColors[i % toonColors.length],
    w: 7 + Math.floor(random() * 8),
    h: 7 + Math.floor(random() * 10),
    round: random() < 0.3,
  }));
})();

/** A burst of paper confetti from the centre of the nearest positioned parent. `spread` narrows or widens it. */
export function Confetti({ spread = 1 }: { spread?: number }) {
  return (
    <div className="confetti" aria-hidden="true">
      {confettiPieces.map((piece, i) => (
        <span
          key={i}
          style={{ "--cx": `${piece.x * spread}vw`, "--cy": `${piece.y}vh`, "--cr": `${piece.spin}deg`, "--cd": `${piece.delay}s`, background: piece.color, width: piece.w, height: piece.h, borderRadius: piece.round ? "50%" : "2px" } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
