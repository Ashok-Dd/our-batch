"use client";

/* ---------- Goodbye: small story drawings, one per line ---------- */
const ART = { stroke: "#ffe7ad", strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function GoodbyeArt({ index }: { index: number }) {
  if (index === 0) {
    // five strangers, each looking a different way
    const people = [{ x: 36, top: 70, c: "#7fd4ff", look: -1 }, { x: 88, top: 56, c: "#ff8fb8", look: 1 }, { x: 140, top: 74, c: "#ffd23f", look: 0 }, { x: 192, top: 60, c: "#7ae8b8", look: -1 }, { x: 242, top: 72, c: "#b388ff", look: 1 }];
    return (
      <svg viewBox="0 0 280 200" aria-hidden="true">
        <path {...ART} fill="none" d="M10 160H270" />
        {people.map((person, i) => (
          <g key={i} className="art-sway" style={{ animationDelay: `${i * 0.35}s` }}>
            <path {...ART} fill={person.c} d={`M${person.x - 17} 160V${person.top + 34}a17 17 0 0 1 34 0V160z`} />
            <circle {...ART} cx={person.x} cy={person.top} r="14" fill="#fff3da" />
            <circle cx={person.x + person.look * 4} cy={person.top - 1} r="2.4" fill="#1b1035" />
          </g>
        ))}
        <text className="art-float" x="88" y="30" fill="#ffe7ad" fontSize="26" fontFamily="Georgia, serif" textAnchor="middle">?</text>
        <text className="art-float late" x="192" y="34" fill="#ffe7ad" fontSize="22" fontFamily="Georgia, serif" textAnchor="middle">?</text>
      </svg>
    );
  }
  if (index === 1) {
    // a bench, a bell, and a syllabus nobody read
    return (
      <svg viewBox="0 0 280 200" aria-hidden="true">
        <rect {...ART} x="18" y="104" width="150" height="14" rx="5" fill="#d99a52" />
        <rect {...ART} x="18" y="82" width="150" height="12" rx="5" fill="#c98a45" />
        <rect {...ART} x="32" y="118" width="12" height="42" fill="#a8702f" /><rect {...ART} x="142" y="118" width="12" height="42" fill="#a8702f" />
        <g className="art-bell" style={{ transformOrigin: "93px 20px" }}>
          <rect {...ART} x="86" y="8" width="14" height="14" rx="3" fill="#f0b429" />
          <path {...ART} fill="#ffd23f" d="M93 22c-22 0-30 20-30 40v6h60v-6c0-20-8-40-30-40z" />
          <circle {...ART} cx="93" cy="76" r="7" fill="#f0b429" />
        </g>
        <g transform="rotate(-6 218 130)">
          <rect {...ART} x="186" y="104" width="66" height="50" rx="5" fill="#ff8fb8" />
          <path {...ART} fill="none" d="M200 118h38M200 130h30M200 142h34" />
          <text x="219" y="98" textAnchor="middle" fontSize="13" fill="#ffe7ad" fontFamily="Georgia, serif">syllabus</text>
        </g>
        <path className="art-dust" {...ART} fill="none" strokeWidth="2.5" d="M196 100c6-8 14-8 20 0" />
      </svg>
    );
  }
  if (index === 2) {
    // learning to code, laughing at 2 AM
    return (
      <svg viewBox="0 0 280 200" aria-hidden="true">
        <rect {...ART} x="30" y="34" width="130" height="86" rx="8" fill="#1b1035" />
        <text className="art-glow" x="95" y="90" textAnchor="middle" fontSize="40" fontFamily="'Courier New', monospace" fill="#ffd23f" fontWeight="700">&lt;/&gt;</text>
        <path {...ART} fill="#bfe9ff" d="M14 126h162l-10 18H24z" />
        <path {...ART} fill="#ffd23f" d="M222 24a26 26 0 1 0 22 38 20 20 0 1 1-22-38z" />
        <text x="216" y="88" textAnchor="middle" fontSize="20" fill="#ffe7ad" fontFamily="'Courier New', monospace" fontWeight="700">2:00</text>
        <g className="art-bounce">
          <circle {...ART} cx="214" cy="140" r="26" fill="#ffd23f" />
          <path d="M202 134q4-5 8 0M218 134q4-5 8 0" stroke="#1b1035" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M200 144q14 20 28 0z" fill="#1b1035" stroke="#1b1035" strokeWidth="3" strokeLinejoin="round" />
        </g>
      </svg>
    );
  }
  if (index === 3) {
    // notes, tiffins and silence
    return (
      <svg viewBox="0 0 280 200" aria-hidden="true">
        <rect {...ART} x="40" y="116" width="92" height="24" rx="7" fill="#7fd4ff" />
        <rect {...ART} x="40" y="90" width="92" height="24" rx="7" fill="#7ae8b8" />
        <rect {...ART} x="40" y="64" width="92" height="24" rx="7" fill="#ff8fb8" />
        <path {...ART} fill="none" d="M52 64C52 24 120 24 120 64" />
        <path className="art-steam" {...ART} strokeWidth="3" fill="none" d="M70 52c-8-10 8-14 0-24" />
        <path className="art-steam late" {...ART} strokeWidth="3" fill="none" d="M86 50c-8-10 8-14 0-26" />
        <path className="art-steam later" {...ART} strokeWidth="3" fill="none" d="M102 52c-8-10 8-14 0-24" />
        <g transform="rotate(4 195 124)">
          <rect {...ART} x="156" y="86" width="82" height="76" rx="7" fill="#fff3da" />
          <path d="M156 100h82M156 114h82M156 128h82M156 142h82" stroke="#7fb4ff" strokeWidth="2" />
          <path d="M172 86v76" stroke="#ff5d8f" strokeWidth="2.5" />
        </g>
        <g className="art-pencil"><rect {...ART} x="196" y="70" width="64" height="12" rx="3" fill="#ffd23f" transform="rotate(-24 228 76)" /></g>
      </svg>
    );
  }
  if (index === 4) {
    // benches that were never quiet
    const heads = [{ x: 70, c: "#ffd23f" }, { x: 140, c: "#ff8fb8" }, { x: 210, c: "#7fd4ff" }];
    return (
      <svg viewBox="0 0 280 200" aria-hidden="true">
        <rect {...ART} x="22" y="136" width="236" height="16" rx="6" fill="#d99a52" />
        <rect {...ART} x="46" y="152" width="12" height="32" fill="#a8702f" /><rect {...ART} x="222" y="152" width="12" height="32" fill="#a8702f" />
        {heads.map((head, i) => (
          <g key={i} className="art-bounce" style={{ animationDelay: `${i * 0.25}s` }}>
            <path {...ART} fill={head.c} d={`M${head.x - 22} 136v-8a22 22 0 0 1 44 0v8z`} />
            <circle {...ART} cx={head.x} cy="102" r="17" fill="#fff3da" />
            <circle cx={head.x - 6} cy="99" r="2.4" fill="#1b1035" /><circle cx={head.x + 6} cy="99" r="2.4" fill="#1b1035" />
            <ellipse cx={head.x} cy="109" rx="6" ry="5" fill="#1b1035" />
          </g>
        ))}
        <g className="art-pop"><rect {...ART} x="30" y="30" width="62" height="34" rx="14" fill="#fff3da" /><text x="61" y="54" textAnchor="middle" fontSize="20" fontFamily="'Chewy','Comic Sans MS',cursive" fill="#1b1035">ha ha!</text></g>
        <g className="art-pop late"><rect {...ART} x="116" y="14" width="48" height="34" rx="14" fill="#ffd23f" /><text x="140" y="40" textAnchor="middle" fontSize="24" fontFamily="'Chewy','Comic Sans MS',cursive" fill="#1b1035">!!</text></g>
        <g className="art-pop later"><rect {...ART} x="186" y="30" width="62" height="34" rx="14" fill="#ff8fb8" /><text x="217" y="54" textAnchor="middle" fontSize="20" fontFamily="'Chewy','Comic Sans MS',cursive" fill="#1b1035">shh?</text></g>
      </svg>
    );
  }
  if (index === 5) {
    // four years like one long lecture: pages falling off a calendar, a clock racing
    return (
      <svg viewBox="0 0 280 200" aria-hidden="true">
        <rect {...ART} x="30" y="26" width="130" height="130" rx="12" fill="#fff3da" />
        <rect {...ART} x="30" y="26" width="130" height="34" rx="12" fill="#ff5d8f" />
        <path {...ART} fill="none" d="M62 18v18M128 18v18" />
        <path d="M44 80h102M44 100h102M44 120h102M44 140h102M78 66v90M112 66v90" stroke="#7fb4ff" strokeWidth="2" />
        <text x="95" y="52" textAnchor="middle" fontSize="20" fill="#fff3da" fontFamily="'Chewy','Comic Sans MS',cursive">2023 → 2027</text>
        {[0, 1, 2].map((i) => (
          <rect key={i} className="art-page" x={44 + i * 22} y="70" width="34" height="26" rx="3" fill="#fff3da" stroke="#ffe7ad" strokeWidth="3" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
        <circle {...ART} cx="218" cy="92" r="40" fill="#bfe9ff" />
        <g className="art-spin" style={{ transformOrigin: "218px 92px" }}><path {...ART} fill="none" d="M218 92V64" /></g>
        <g className="art-spin slow" style={{ transformOrigin: "218px 92px" }}><path {...ART} fill="none" d="M218 92l18 8" /></g>
        <circle cx="218" cy="92" r="4" fill="#1b1035" />
      </svg>
    );
  }
  // the last bell
  return (
    <svg viewBox="0 0 280 200" aria-hidden="true">
      <path className="art-ring" {...ART} strokeWidth="3.5" fill="none" d="M52 70c-14 14-14 40 0 54M30 56c-24 22-24 62 0 84" />
      <path className="art-ring" {...ART} strokeWidth="3.5" fill="none" d="M228 70c14 14 14 40 0 54M250 56c24 22 24 62 0 84" />
      <g className="art-swing" style={{ transformOrigin: "140px 16px" }}>
        <circle {...ART} cx="140" cy="20" r="10" fill="#f0b429" />
        <path {...ART} fill="#ffd23f" d="M140 28c-36 0-50 36-50 74v14h100v-14c0-38-14-74-50-74z" />
        <path d="M112 62c6-14 16-22 26-24" stroke="#fff6c8" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8" />
        <rect {...ART} x="84" y="116" width="112" height="14" rx="7" fill="#f0b429" />
        <circle {...ART} cx="140" cy="142" r="11" fill="#f0b429" />
      </g>
    </svg>
  );
}
