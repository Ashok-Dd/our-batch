"use client";

import { useEffect, useState } from "react";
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

const skyDecor = (() => {
  const random = seededRandom(5);
  const glyphs = ["✦", "★", "✿", "♥", "✧"];
  return {
    clouds: Array.from({ length: 5 }, (_, i) => ({ top: 6 + i * 19 + random() * 6, scale: 0.7 + random() * 0.7, duration: 90 + random() * 70, delay: -random() * 120 })),
    sparks: Array.from({ length: 18 }, (_, i) => ({ glyph: glyphs[i % glyphs.length], left: random() * 100, top: random() * 100, size: 0.7 + random() * 1.1, delay: -random() * 6, color: toonColors[i % toonColors.length] })),
  };
})();

function YearTicker({ active }: { active: boolean }) {
  const [year, setYear] = useState(2023);
  useEffect(() => {
    if (!active) return;
    setYear(2023);
    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setYear((value) => {
          if (value >= 2027) { window.clearInterval(interval); return value; }
          return value + 1;
        });
      }, 420);
    }, 2300);
    return () => { window.clearTimeout(start); window.clearInterval(interval); };
  }, [active]);
  return <span key={year} className={`year-ticker ${year > 2023 ? "year-pop" : ""} ${year === 2027 ? "year-final" : ""}`}>{year}</span>;
}

/* ---------- Intro: the school at dusk (windows light up one by one) and bunting along the top ---------- */
const introWindows = [
  ...Array.from({ length: 10 }, (_, i) => ({ x: 1208 + (i % 5) * 46, y: i < 5 ? 172 : 214, w: 26, h: 30, at: 1.8 + i * 0.32 })),
  { x: 1146, y: 224, w: 24, h: 28, at: 5.2 },
  { x: 1470, y: 224, w: 24, h: 28, at: 5.5 },
];

function IntroScenery() {
  const ink = "#1b1035";
  return (
    <svg className="intro-scenery" viewBox="0 0 1600 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <g stroke={ink} strokeWidth="5" strokeLinejoin="round">
        <rect x="1130" y="200" width="60" height="80" fill="#ffd1a0" /><rect x="1450" y="200" width="60" height="80" fill="#ffd1a0" />
        <path d="M1124 200h72l-8-16h-56zM1444 200h72l-8-16h-56z" fill="#ff8fb8" />
        <rect x="1190" y="150" width="260" height="130" fill="#ffe3bd" />
        <path d="M1176 152 1320 104 1464 152z" fill="#ff5d8f" />
        <rect x="1290" y="84" width="60" height="68" fill="#ffe3bd" />
        <path d="M1280 86 1320 46 1360 86z" fill="#ff5d8f" />
        <circle cx="1320" cy="112" r="14" fill="#fff6e3" />
        <path d="M1320 112v-9M1320 112l7 3" fill="none" strokeLinecap="round" />
        <path d="M1298 280v-30a22 22 0 0 1 44 0v30z" fill="#7a4a1d" />
        <path d="M1286 280h68v-8h-68z" fill="#d99a52" />
      </g>
      {introWindows.map((window, i) => <rect key={i} className="intro-win" x={window.x} y={window.y} width={window.w} height={window.h} rx="4" stroke={ink} strokeWidth="4" style={{ animationDelay: `${window.at}s` }} />)}
      <path d="M1320 46V14" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <path className="intro-flag" d="M1322 14h34l-9 9 9 9h-34z" fill="#ffd23f" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
      {[{ x: 150, r: 46, c: "#3ddc97" }, { x: 290, r: 34, c: "#4cc9f0" }, { x: 1000, r: 40, c: "#3ddc97" }, { x: 900, r: 28, c: "#ff9f43" }].map((tree, i) => (
        <g key={i} className="intro-tree" style={{ transformOrigin: `${tree.x}px 280px`, animationDelay: `${-i * 1.3}s` }}>
          <rect x={tree.x - 6} y={280 - tree.r * 1.3} width="12" height={tree.r * 1.3} fill="#7a4a1d" stroke={ink} strokeWidth="4" />
          <circle cx={tree.x} cy={280 - tree.r * 1.5} r={tree.r} fill={tree.c} stroke={ink} strokeWidth="5" />
          <circle cx={tree.x - tree.r * 0.3} cy={280 - tree.r * 1.7} r={tree.r * 0.22} fill="#fff" opacity=".35" />
        </g>
      ))}
    </svg>
  );
}

const buntingFlags = (() => {
  const colors = ["#ffd23f", "#ff5d8f", "#3ddc97", "#4cc9f0", "#ff9f43", "#b388ff"];
  const flags: { x: number; y: number; angle: number; color: string; delay: number }[] = [];
  [[0, 800], [800, 1600]].forEach(([start, end], strand) => {
    const p0 = [start, 8], p1 = [(start + end) / 2, 82], p2 = [end, 8];
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.7) / 10.4;
      const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0];
      const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1];
      const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      // rounded so the server-rendered markup and the browser's agree to the last digit (no hydration mismatch)
      const round = (value: number) => Math.round(value * 100) / 100;
      flags.push({ x: round(x), y: round(y), angle: round((Math.atan2(dy, dx) * 180) / Math.PI), color: colors[(i + strand * 3) % colors.length], delay: round(-((i * 7 + strand * 3) % 10) * 0.35) });
    }
  });
  return flags;
})();

function Bunting() {
  return (
    <svg className="intro-bunting" viewBox="0 0 1600 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d="M0 8Q400 82 800 8T1600 8" fill="none" stroke="#1b1035" strokeWidth="4" strokeLinecap="round" />
      {buntingFlags.map((flag, i) => (
        <g key={i} transform={`translate(${flag.x} ${flag.y}) rotate(${flag.angle})`}>
          <g className="bunting-flag" style={{ animationDelay: `${flag.delay}s` }}>
            <path d="M-17 0h34L0 40z" fill={flag.color} stroke="#1b1035" strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Everything that makes up the opening scene: sky, school, coin, title text, cap toss and confetti. */
export function IntroLayers({ intro, swell }: { intro: boolean; swell: boolean }) {
  return (
    <>
      <div className="intro-stars" />
      <div className="toon-sky" aria-hidden="true">
        <Bunting />
        {skyDecor.clouds.map((cloud, i) => (
          <span key={`c${i}`} className="toon-cloud" style={{ top: `${cloud.top}%`, scale: cloud.scale, animationDuration: `${cloud.duration}s`, animationDelay: `${cloud.delay}s` }} />
        ))}
        <IntroScenery />
        <svg className="toon-hills" viewBox="0 0 1440 300" preserveAspectRatio="none">
          <path className="hill-back" d="M0 150 C180 70 330 70 520 130 S860 190 1040 110 S1330 60 1440 120 V300 H0Z" />
          <path className="hill-mid" d="M0 200 C200 130 360 140 560 190 S900 240 1100 170 S1360 150 1440 190 V300 H0Z" />
          <path className="hill-front" d="M0 250 C240 200 420 210 640 245 S1020 275 1220 230 S1380 215 1440 235 V300 H0Z" />
        </svg>
        {skyDecor.sparks.map((spark, i) => (
          <span key={`s${i}`} className="toon-spark" style={{ left: `${spark.left}%`, top: `${spark.top}%`, fontSize: `${spark.size}rem`, color: spark.color, animationDelay: `${spark.delay}s` }}>{spark.glyph}</span>
        ))}
      </div>
      <div className="intro-sun" />

      <div className="intro-lockup intro-top intro-part" aria-hidden={!intro}>
        <span className="intro-kicker">SRKR ENGINEERING COLLEGE · B.TECH</span>
        <h1 aria-label="SRKR" className="pop-title">
          {"SRKR".split("").map((letter, i) => (
            <span key={i} className="pop-letter" style={{ "--i": i, "--lc": ["#fff6e3", "#ffd23f", "#fff6e3", "#ffd23f"][i] } as React.CSSProperties}>{letter}</span>
          ))}
        </h1>
      </div>
      <ClassCoin />
      <svg className="intro-cap intro-part" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M18 32v10c0 4 6.5 7 14 7s14-3 14-7V32L32 38z" fill="#ff5d8f" stroke="#1b1035" strokeWidth="3" strokeLinejoin="round" />
        <path d="M32 14 6 26l26 12 26-12z" fill="#fff6e3" stroke="#1b1035" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M52 29v14" stroke="#1b1035" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="52" cy="46" r="3.5" fill="#4cc9f0" stroke="#1b1035" strokeWidth="2.5" />
      </svg>
      <div className="intro-lockup intro-bottom intro-part" aria-hidden={!intro}>
        <div className="intro-years" aria-label="2023 to 2027 batch">
          <span className="year-fixed">2023</span>
          <i>→</i>
          <YearTicker active={intro} />
          <small className="intro-batch-label">BATCH</small>
        </div>
        <span className="intro-caption">the best chapter of our lives</span>
      </div>
      <span className="intro-footnote intro-part">THE LAST BELL IS ONLY THE BEGINNING</span>
      <span className="float-caption" aria-hidden="true">2023 — 2027</span>
      {swell && <Confetti />}
    </>
  );
}
