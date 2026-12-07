"use client";

import { Confetti } from "@/components/Confetti";
import { useSection } from "@/components/SectionProvider";
import { toonColors } from "@/lib/theme";
import { seededRandom } from "@/lib/utils";

function ClassCoin() {
  const { letter } = useSection();
  return (
    <div className="rangoli-center">
      <span className="coin-pulse" aria-hidden="true" />
      <div className="coin-body">
        <svg className="coin-text" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="coin-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
          <text><textPath href="#coin-circle" textLength="484" lengthAdjust="spacing">SRKR ENGINEERING COLLEGE ✦ BATCH 2023 — 2027 ✦</textPath></text>
        </svg>
        <span className="coin-face"><strong>CSE</strong><em>— {letter} —</em></span>
        <span className="coin-sheen" />
      </div>
    </div>
  );
}

/** A few soft twinkles around the coin: the only scenery, so the opening stays light and clean. */
const twinkles = (() => {
  const random = seededRandom(5);
  const glyphs = ["✦", "★", "✿", "♥", "✧"];
  return Array.from({ length: 10 }, (_, i) => ({
    glyph: glyphs[i % glyphs.length],
    // pushed to the sides and corners so they never sit on the text
    left: Math.round((i % 2 ? 4 + random() * 22 : 74 + random() * 22) * 100) / 100,
    top: Math.round((6 + (i / 10) * 86 + random() * 6) * 100) / 100,
    size: Math.round((0.8 + random() * 0.9) * 100) / 100,
    delay: Math.round(-random() * 6 * 100) / 100,
    color: toonColors[i % toonColors.length],
  }));
})();

/** The opening: a glowing sky, the class coin dropping in, the batch years and one line. Then the coin swells and the title flies to the classroom. */
export function IntroLayers({ intro, swell }: { intro: boolean; swell: boolean }) {
  return (
    <>
      <div className="intro-stars" />
      <div className="intro-sun" />
      <div className="toon-sky" aria-hidden="true">
        {twinkles.map((spark, i) => (
          <span key={i} className="toon-spark" style={{ left: `${spark.left}%`, top: `${spark.top}%`, fontSize: `${spark.size}rem`, color: spark.color, animationDelay: `${spark.delay}s` }}>{spark.glyph}</span>
        ))}
      </div>

      <div className="intro-lockup intro-top intro-part" aria-hidden={!intro}>
        <h1 className="intro-kicker">SRKR Engineering College</h1>
      </div>
      <ClassCoin />
      <div className="intro-lockup intro-bottom intro-part" aria-hidden={!intro}>
        <div className="intro-years" aria-label="Batch 2023 to 2027">
          <span>2023</span><i aria-hidden="true">→</i><span>2027</span>
        </div>
        <span className="intro-caption">the best chapter of our lives</span>
      </div>
      <span className="float-caption" aria-hidden="true">2023 — 2027</span>
      {swell && <Confetti />}
    </>
  );
}
