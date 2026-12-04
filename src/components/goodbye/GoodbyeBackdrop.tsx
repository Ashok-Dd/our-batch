"use client";

import { seededRandom } from "@/lib/utils";

/* ---------- Goodbye: the quiet night scene at the bottom of the screen ---------- */
const sceneWindows = Array.from({ length: 24 }, (_, i) => ({ x: 580 + (i % 8) * 34, y: 270 + Math.floor(i / 8) * 34, delay: ((i * 37) % 11) * 0.7 }));

export function GoodbyeScene() {
  return (
    <div className="gb-scene" aria-hidden="true">
      <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="lampGlow"><stop offset="0" stopColor="#fff0b8" stopOpacity=".95" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        </defs>
        <path d="M0 292C200 232 420 268 620 244S1000 214 1200 254 1500 238 1600 268V420H0z" fill="#1a2060" />
        <path d="M0 338C250 298 470 330 720 308S1150 288 1350 330 1550 318 1600 338V420H0z" fill="#121748" />
        <g fill="#0b0f38">
          <rect x="520" y="248" width="360" height="132" /><rect x="450" y="296" width="72" height="84" /><rect x="878" y="296" width="72" height="84" />
          <rect x="672" y="200" width="56" height="52" /><path d="M664 202L700 160 736 202z" /><rect x="698" y="120" width="3" height="42" />
        </g>
        <path className="scene-flag" d="M701 122h32l-8 8 8 8h-32z" fill="#ff5d8f" />
        <circle cx="700" cy="226" r="15" fill="#ffe9b0" /><path d="M700 226v-9M700 226l7 3" stroke="#0b0f38" strokeWidth="3" strokeLinecap="round" />
        {sceneWindows.map((window, i) => <rect key={i} className="scene-window" x={window.x} y={window.y} width="20" height="22" rx="3" fill="#ffd98a" style={{ animationDelay: `${window.delay}s` }} />)}
        <path d="M682 380v-30a18 18 0 0 1 36 0v30z" fill="#ffd98a" opacity=".85" />
        <rect x="452" y="318" width="18" height="20" rx="3" fill="#ffd98a" className="scene-window" /><rect x="480" y="318" width="18" height="20" rx="3" fill="#ffd98a" className="scene-window" style={{ animationDelay: "1.6s" }} />
        <rect x="900" y="318" width="18" height="20" rx="3" fill="#ffd98a" className="scene-window" style={{ animationDelay: ".8s" }} /><rect x="928" y="318" width="18" height="20" rx="3" fill="#ffd98a" className="scene-window" style={{ animationDelay: "2.4s" }} />
        <g fill="#0b0f38"><rect x="396" y="318" width="10" height="64" /><circle className="scene-tree" cx="401" cy="312" r="40" style={{ transformOrigin: "401px 380px" }} /><rect x="1010" y="326" width="10" height="56" /><circle className="scene-tree late" cx="1015" cy="322" r="34" style={{ transformOrigin: "1015px 380px" }} /><rect x="268" y="334" width="9" height="48" /><circle className="scene-tree" cx="272" cy="330" r="30" style={{ transformOrigin: "272px 380px" }} /><rect x="1350" y="338" width="9" height="44" /><circle className="scene-tree late" cx="1354" cy="334" r="28" style={{ transformOrigin: "1354px 380px" }} /></g>
        <path d="M0 380C300 366 640 386 920 374S1400 368 1600 382V420H0z" fill="#0a0e33" />
        <circle className="scene-lamp" cx="1182" cy="318" r="62" fill="url(#lampGlow)" />
        <g fill="#05061e"><rect x="1179" y="322" width="6" height="62" /><circle cx="1182" cy="318" r="8" fill="#ffe7a8" /><rect x="1070" y="356" width="104" height="8" rx="3" /><rect x="1078" y="364" width="6" height="20" /><rect x="1160" y="364" width="6" height="20" /><rect x="1070" y="332" width="104" height="6" rx="3" />
          <rect x="1088" y="324" width="26" height="34" rx="11" /><circle cx="1101" cy="314" r="10" />
          <g className="scene-lean"><rect x="1126" y="326" width="26" height="32" rx="11" /><circle cx="1139" cy="316" r="10" /></g></g>
        <path d="M1090 314a10 10 0 0 1 20 0M1129 314a10 10 0 0 1 20 0" fill="none" stroke="#ffd98a" strokeWidth="2" opacity=".5" />
      </svg>
    </div>
  );
}

const skyBits = (() => {
  const random = seededRandom(808);
  return {
    petals: Array.from({ length: 6 }, () => ({ left: random() * 100, size: 8 + random() * 10, duration: 16 + random() * 14, delay: -random() * 30, sway: 20 + random() * 50 })),
    lanterns: Array.from({ length: 3 }, (_, i) => ({ left: [12, 50, 86][i] + (random() - 0.5) * 8, size: 20 + random() * 8, duration: 26 + random() * 20, delay: -random() * 40, sway: 14 + random() * 40 })),
    birds: Array.from({ length: 2 }, (_, i) => ({ top: 14 + i * 7 + random() * 4, size: 26 + random() * 16, duration: 34 + random() * 22, delay: -random() * 50 })),
  };
})();

export function GoodbyeSky() {
  return (
    <div className="gb-sky" aria-hidden="true">
      <div className="gb-moon" />
      <i className="gb-shoot" style={{ top: "20%", left: "74%", animationDelay: "6s" }} />
      {skyBits.birds.map((bird, i) => (
        <svg key={`b${i}`} className="gb-bird" viewBox="0 0 40 16" style={{ top: `${bird.top}%`, width: bird.size, animationDuration: `${bird.duration}s`, animationDelay: `${bird.delay}s` }}>
          <path d="M1 12Q10 0 20 11Q30 0 39 12" fill="none" stroke="#fff3da" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      ))}
      {skyBits.petals.map((petal, i) => (
        <span key={`p${i}`} className="gb-petal" style={{ left: `${petal.left}%`, width: petal.size, height: petal.size * 0.7, animationDuration: `${petal.duration}s`, animationDelay: `${petal.delay}s`, "--sway": `${petal.sway}px` } as React.CSSProperties} />
      ))}
      {skyBits.lanterns.map((lantern, i) => (
        <svg key={`l${i}`} className="gb-paper-lantern" viewBox="0 0 30 40" style={{ left: `${lantern.left}%`, width: lantern.size, animationDuration: `${lantern.duration}s`, animationDelay: `${lantern.delay}s`, "--sway": `${lantern.sway}px` } as React.CSSProperties}>
          <path d="M6 6h18l3 26H3z" fill="#ffb347" stroke="#ffe7ad" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 6l-2 26M15 6v26M21 6l2 26" stroke="#ff8a3d" strokeWidth="1.2" fill="none" />
          <path d="M8 4h14M9 34h12" stroke="#ffe7ad" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}
