import { C, type SceneDef } from "./types";

const LABEL = {
  fontSize: 10,
  fontWeight: 700,
  fill: "#fff",
  fontFamily: "var(--font-montserrat), sans-serif",
  textAnchor: "middle" as const,
};
const CAPTION = { ...LABEL, fontSize: 9, fill: "rgba(255,255,255,.7)" };
const MONO = { fontSize: 8, fill: "rgba(255,255,255,.75)", fontFamily: "var(--font-inter), sans-serif" };

function Arrow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <line x1={x1} x2={x2} y1={y} y2={y} stroke={C.cyan} strokeWidth="1.5" strokeDasharray="4 4" className="s-flow" />;
}

/** SAP FICO: invoice → journal entry (Dr/Cr) → GST → bank → cost centres → financial statements. */
export const finance: SceneDef = {
  anchors: {
    ap: [90, 108],
    gl: [292, 110],
    tax: [480, 110],
    bank: [92, 352],
    co: [300, 350],
    close: [500, 345],
  },
  Art: () => (
    <>
      {/* ── vendor / customer invoice ── */}
      <rect x="58" y="62" width="64" height="88" rx="6" fill={C.ink} stroke="url(#sc-g)" strokeWidth="1.3" />
      <text x="90" y="80" {...LABEL}>Invoice</text>
      {[92, 104, 116].map((y, i) => (
        <rect key={y} x="70" y={y} width={i === 2 ? 22 : 40} height="4" rx="2" fill="rgba(255,255,255,.18)" />
      ))}
      <rect x="70" y="130" width="40" height="9" rx="4.5" fill="url(#sc-g)" className="s-seq" />
      <text x="90" y="170" {...CAPTION}>AP / AR</text>

      <Arrow x1={126} x2={206} y={106} />

      {/* ── journal entry: debit / credit ── */}
      <rect x="210" y="66" width="164" height="90" rx="8" fill={C.ink} stroke="url(#sc-g)" strokeWidth="1.3" />
      <line x1="292" x2="292" y1="76" y2="146" stroke="rgba(255,255,255,.2)" />
      <text x="251" y="84" {...LABEL}>Dr</text>
      <text x="333" y="84" {...LABEL}>Cr</text>
      {[0, 1, 2].map((i) => (
        <g key={i} className="s-seq" style={{ animationDelay: `${i * 0.35}s` }}>
          <rect x="222" y={96 + i * 16} width={i === 1 ? 40 : 56} height="7" rx="3.5" fill={C.blue} opacity=".85" />
          <rect x="304" y={96 + i * 16} width={i === 0 ? 56 : 40} height="7" rx="3.5" fill={C.purple} opacity=".85" />
        </g>
      ))}
      <text x="292" y="174" {...CAPTION}>General ledger</text>

      <Arrow x1={378} x2={438} y={110} />

      {/* ── GST badge ── */}
      <circle cx="480" cy="110" r="36" fill={C.indigo} stroke="url(#sc-g)" strokeWidth="1.5" />
      <text x="480" y="108" {...LABEL} fontSize="13">GST</text>
      <text x="480" y="123" {...MONO} textAnchor="middle">CGST · SGST</text>
      <circle cx="480" cy="110" r="36" fill="none" stroke={C.cyan} strokeWidth="1.2" className="s-ring" />
      <text x="480" y="168" {...CAPTION}>Tax</text>

      {/* posted documents flow down to bank, costs and close */}
      <path d="M292 160 C 292 230, 100 230, 96 296" fill="none" stroke="rgba(123,61,255,.55)" strokeDasharray="4 4" className="s-flow" />
      <path d="M292 180 L 300 290" fill="none" stroke="rgba(123,61,255,.55)" strokeDasharray="4 4" className="s-flow" />
      <path d="M300 180 C 320 240, 500 230, 500 292" fill="none" stroke="rgba(123,61,255,.55)" strokeDasharray="4 4" className="s-flow" />

      {/* ── bank ── */}
      <path d="M44 318 l48 -22 l48 22 z" fill={C.indigo} stroke="url(#sc-g)" strokeWidth="1.3" strokeLinejoin="round" />
      {[56, 80, 104, 128].map((x) => (
        <rect key={x} x={x - 4} y="324" width="8" height="52" rx="2" fill={C.ink} stroke="rgba(255,255,255,.25)" />
      ))}
      <rect x="40" y="378" width="104" height="10" rx="2" fill={C.indigo} stroke="url(#sc-g)" strokeWidth="1.2" />
      <text x="92" y="314" {...LABEL} fontSize="11">₹</text>
      {[0, -1, -2].map((d) => (
        <circle key={d} cx="160" cy="360" r="4.5" fill="none" stroke={C.cyan} strokeWidth="1.4" className="s-rise" style={{ animationDelay: `${d}s` }} />
      ))}
      <text x="92" y="404" {...CAPTION}>Bank</text>

      {/* ── cost centres (CO) ── */}
      <circle cx="300" cy="346" r="40" fill={C.ink} stroke="url(#sc-g)" strokeWidth="1.3" />
      <path d="M300 346 L300 306 A40 40 0 0 1 338 358 Z" fill={C.blue} opacity=".85" />
      <path d="M300 346 L338 358 A40 40 0 0 1 272 375 Z" fill={C.purple} opacity=".85" />
      <g className="s-rot" style={{ ["--dur" as string]: "14s" }}>
        <circle cx="300" cy="346" r="48" fill="none" stroke={C.cyan} strokeWidth="1" strokeDasharray="3 6" />
      </g>
      <text x="300" y="404" {...CAPTION}>Cost centres</text>

      {/* ── financial statements ── */}
      <rect x="452" y="296" width="96" height="92" rx="6" fill={C.ink} stroke="url(#sc-g)" strokeWidth="1.3" />
      <text x="500" y="314" {...LABEL}>P&amp;L</text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={466 + i * 18} y="326" width="12" height="50" rx="2" fill={i % 2 ? C.purple : C.blue} className="s-bar" style={{ animationDelay: `${-i * 0.45}s` }} />
      ))}
      <text x="500" y="404" {...CAPTION}>Month-end close</text>
    </>
  ),
};
