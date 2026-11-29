"use client";

import { config, type Person } from "@/care-package.config";
import { SprigG } from "./art";

/**
 * Dinner for two: a table under a pendant lamp, a night window behind it, and
 * the two of you, who keep laughing and, once a loop, lean in and clink.
 *
 * The people are drawn the way everything else on the page is — a warm dark
 * outline round flat colour, one soft shade per shape — so the card belongs
 * to the same sticker sheet as the truck and the gifts. Their hair, skin and
 * shirt come from `dinner.you` / `dinner.them` in care-package.config.ts.
 *
 * Every loop is one 7s CSS cycle (.cp-dn-*) so the laugh, the lean and the
 * clink stay in step without a clock in JS. The right person is the left one
 * mirrored, so both arms meet over the candle at the same instant. The
 * rotation origins in care-package.css are the shoulder (106,134), the hand
 * (144,164), the neck (96,118) and the seat (94,184), all in the LEFT
 * person's frame; the mirror happens on a parent <g>, so the same numbers
 * serve both.
 */

const LINE = "#2e2026";
const LW = 2;

/* ------------------------------------------------------------------ hair */

// The head is a circle at (96,100), r 19, facing right. Hair comes in two
// layers: what falls BEHIND the head (long hair, a bun, a bob's sides) and the
// cap that sits over the top of it.

function HairBack({ p }: { p: Person }) {
  const f = { fill: p.hairColor, stroke: LINE, strokeWidth: LW, strokeLinejoin: "round" as const };
  switch (p.hair) {
    case "long":
      return <path d="M80 92 C72 104 72 122 70 138 C69 146 74 150 82 148 C90 146 94 138 94 128 C94 118 90 108 88 98 Z" {...f} />;
    case "bob":
      return <path d="M79 94 C74 104 75 114 78 121 L96 121 C93 114 92 106 92 98 Z" {...f} />;
    case "bun":
      return (
        <g>
          <circle cx={80} cy={84} r={8.5} {...f} />
          <path d="M75 81 Q80 78 85 81" stroke="rgba(255,255,255,0.28)" strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

function HairCap({ p }: { p: Person }) {
  const f = { fill: p.hairColor, stroke: LINE, strokeWidth: LW, strokeLinejoin: "round" as const };
  const shine = <path d="M88 84 Q95 80 103 82" stroke="rgba(255,255,255,0.3)" strokeWidth={1.6} fill="none" strokeLinecap="round" />;
  if (p.hair === "curly") {
    // a cloud of curls round the top and back of the head
    const curls: [number, number, number][] = [
      [80, 104, 6], [78, 95, 6.5], [82, 86, 6.5], [90, 80, 6.5], [99, 78, 6.5], [108, 81, 6], [113, 88, 4.5], [84, 110, 4.5],
    ];
    return (
      <g>
        {curls.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} {...f} />
        ))}
        <path d="M80 100 C80 90 88 84 98 84 C106 84 111 88 113 92 L110 95 C104 92 96 92 90 96 C86 99 84 104 84 110 Z" fill={p.hairColor} />
      </g>
    );
  }
  // short, long, bun and bob share a cap; the fringe falls a little lower on
  // the longer cuts
  const fringe = p.hair === "short" ? "C106 88 100 87 94 90 C90 92 88 96 87 101" : "C107 90 101 90 95 93 C90 96 88 100 87 106";
  return (
    <g>
      <path d={`M77 102 C75 88 84 79 96 78.5 C106 78 113.5 84 115 92 ${fringe} C86 108 84 112 84 115 L80 113 C78 110 77.5 106 77 102 Z`} {...f} />
      {shine}
    </g>
  );
}

/* ---------------------------------------------------------------- person */

function PersonFigure({ p }: { p: Person }) {
  return (
    <g className="cp-dn-lean">
      <g className="cp-dn-body">
        {/* torso, behind the table from the waist down */}
        <path d="M64 188 C64 156 70 134 86 127.5 C92 125.5 100 125.5 106 127.5 C117 132 121 146 122 160 L123 188 Z" fill={p.top} stroke={LINE} strokeWidth={LW} strokeLinejoin="round" />
        {/* the shade on the far side of the body, away from the candle */}
        <path d="M66 188 C66 160 70 142 78 133 C76 150 77 170 80 188 Z" fill="#000" opacity={0.14} />
        {/* neck and neckline */}
        <path d="M91 114 L101 114 L102 127 C99 129.5 93 129.5 90 127 Z" fill={p.skin} stroke={LINE} strokeWidth={LW} strokeLinejoin="round" />
        <path d="M90 127.5 C93 131 99 131 102 127.5" stroke={LINE} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        <g className="cp-dn-head">
          <HairBack p={p} />
          <circle cx={96} cy={100} r={19} fill={p.skin} stroke={LINE} strokeWidth={LW} />
          {/* ear, where the hair leaves it showing */}
          {(p.hair === "short" || p.hair === "bun") && <ellipse cx={89} cy={103} rx={3.2} ry={4.2} fill={p.skin} stroke={LINE} strokeWidth={1.6} />}
          {/* the face: a laughing eye, a nose, a smile, a blush */}
          <path d="M101.5 99 Q105 95.6 108.5 99" stroke={LINE} strokeWidth={1.9} fill="none" strokeLinecap="round" />
          <path d="M114.4 100 Q117.4 103.2 114.2 105.2" stroke={LINE} strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <path d="M106.5 109.5 Q110 112.6 113.2 109.4" stroke={LINE} strokeWidth={1.7} fill="none" strokeLinecap="round" />
          <ellipse cx={104} cy={106} rx={3.6} ry={2.3} fill="#f08a8f" opacity={0.55} />
          <HairCap p={p} />
        </g>
      </g>
    </g>
  );
}

/** The chair back, just showing behind each person. */
function Chair() {
  return (
    <g>
      <path d="M50 188 V146 Q50 134 62 134 Q70 134 70 146 V188 Z" fill="#6b4a3c" stroke={LINE} strokeWidth={LW} strokeLinejoin="round" />
      <path d="M55 150 Q55 141 61 140" stroke="#8a6250" strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** The near arm: shoulder, down to the elbow on the table, a glass in hand. */
function Arm({ p }: { p: Person }) {
  const d = "M106 134 C109 146 113 157 121 162.5 C127 166 134 165.4 140 164.4";
  return (
    <g className="cp-dn-lean">
      <g className="cp-dn-arm">
        <path d={d} stroke={LINE} strokeWidth={10.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={d} stroke={p.top} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <g className="cp-dn-glass">
          <ellipse cx={146} cy={171} rx={6} ry={1.6} fill="#f6e7da" opacity={0.85} />
          <path d="M146 170 V156" stroke="#f6e7da" strokeWidth={1.4} />
          <path d="M138.5 142 Q138 156 146 157 Q154 156 153.5 142 Z" fill="rgba(255,240,228,0.22)" stroke="#f6e7da" strokeWidth={1.2} />
          <path d="M139 148 Q140 156 146 156.4 Q152 156 153 148 Z" fill="#8a2c45" />
          <path d="M141 145 Q141 150 142.5 152" stroke="#fff" strokeWidth={1} opacity={0.7} fill="none" />
        </g>
        {/* the hand, round the stem */}
        <circle cx={143} cy={163.6} r={4.4} fill={p.skin} stroke={LINE} strokeWidth={1.6} />
      </g>
    </g>
  );
}

/* ----------------------------------------------------------------- scene */

export default function DinnerScene() {
  const you = config.dinner.you as Person;
  const them = config.dinner.them as Person;
  const bubble = config.dinner.bubble.slice(0, 2);
  return (
    <svg viewBox="0 0 340 236" className="cp-dinner" role="img" aria-label="Two people laughing over a candlelit dinner">
      <defs>
        <linearGradient id="cp-dn-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a35" />
          <stop offset="1" stopColor="#2a1e26" />
        </linearGradient>
        <linearGradient id="cp-dn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c2148" />
          <stop offset="0.6" stopColor="#3d3463" />
          <stop offset="1" stopColor="#7a5170" />
        </linearGradient>
        <radialGradient id="cp-dn-glow">
          <stop offset="0" stopColor="#ffd08f" stopOpacity="0.6" />
          <stop offset="0.4" stopColor="#ffb877" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffb877" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cp-dn-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.26" />
          <stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cp-dn-cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6ede3" />
          <stop offset="1" stopColor="#dccbb9" />
        </linearGradient>
        <clipPath id="cp-dn-win">
          <path d="M72 152 V62 Q72 24 170 24 Q268 24 268 62 V152 Z" />
        </clipPath>
      </defs>

      <rect width={340} height={236} fill="url(#cp-dn-wall)" />

      {/* the window and the city in it */}
      <path d="M72 152 V62 Q72 24 170 24 Q268 24 268 62 V152 Z" fill="url(#cp-dn-sky)" />
      <g clipPath="url(#cp-dn-win)">
        <circle cx={228} cy={50} r={9} fill="#fbecc8" />
        <circle cx={232} cy={47} r={8.4} fill="#26284f" />
        {[
          [96, 44], [128, 36], [150, 58], [204, 34], [252, 72], [118, 70], [186, 46],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.9} fill="#fff" className="cp-dn-star" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
        <g fill="#2a2446">
          <rect x={72} y={104} width={26} height={48} />
          <rect x={96} y={88} width={20} height={64} />
          <rect x={114} y={112} width={30} height={40} />
          <rect x={142} y={96} width={18} height={56} />
          <rect x={158} y={118} width={22} height={34} />
          <rect x={178} y={84} width={24} height={68} />
          <rect x={200} y={106} width={20} height={46} />
          <rect x={218} y={94} width={28} height={58} />
          <rect x={244} y={114} width={24} height={38} />
        </g>
        <g fill="#ffd79c">
          {[
            [78, 112], [86, 124], [101, 96], [108, 108], [101, 120], [121, 120], [131, 132], [147, 104], [147, 118],
            [184, 92], [192, 104], [184, 118], [206, 114], [224, 102], [234, 114], [224, 128], [250, 122], [258, 134],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width={3} height={4} className="cp-dn-lit" style={{ animationDelay: `${(i * 1.37) % 6}s` }} />
          ))}
        </g>
      </g>
      <path d="M72 152 V62 Q72 24 170 24 Q268 24 268 62 V152 Z" fill="none" stroke="#5a4450" strokeWidth={6} />
      <path d="M170 26 V152 M74 92 H266" stroke="#5a4450" strokeWidth={3} />

      {/* sconces */}
      {[34, 306].map((x) => (
        <g key={x}>
          <circle cx={x} cy={78} r={36} fill="url(#cp-dn-glow)" className="cp-dn-flicker" />
          <path d={`M${x - 6} 70 H${x + 6} L${x + 4} 84 H${x - 4} Z`} fill="#e9c483" />
          <path d={`M${x} 84 V96`} stroke="#8c6f4f" strokeWidth={2} />
        </g>
      ))}

      {/* pendant lamp and the cone it throws */}
      <path d="M150 52 H190 L262 192 H78 Z" fill="url(#cp-dn-cone)" />
      <path d="M170 0 V38" stroke="#8c6f4f" strokeWidth={1.4} />
      <path d="M158 38 H182 L192 53 H148 Z" fill="#caa267" stroke="#8c6f4f" strokeWidth={1.2} />
      <ellipse cx={170} cy={53} rx={14} ry={2.6} fill="#fff1cf" />

      {/* the two of you */}
      <Chair />
      <g transform="translate(340 0) scale(-1 1)">
        <Chair />
      </g>
      <PersonFigure p={you} />
      <g transform="translate(340 0) scale(-1 1)">
        <PersonFigure p={them} />
      </g>

      {/* the table */}
      <path d="M48 178 Q46 206 54 236 H286 Q294 206 292 178 Z" fill="url(#cp-dn-cloth)" />
      <path d="M86 192 Q84 214 90 236 M130 194 Q130 216 132 236 M210 194 Q210 216 208 236 M254 192 Q256 214 250 236" stroke="#d2bfab" strokeWidth={1.4} fill="none" />
      <ellipse cx={170} cy={178} rx={122} ry={16} fill="#fbf4ec" />

      {[128, 212].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={181} rx={25} ry={6} fill="#fff" stroke="#e2d6c8" strokeWidth={1} />
          <ellipse cx={x} cy={180} rx={11} ry={3.6} fill="#f0c27e" />
          <path d={`M${x - 7} 179.5 q4 -2.4 8 0 q3 1.6 5 -0.6 M${x - 5} 181 q3 1.4 7 0`} stroke="#d39a52" strokeWidth={1} fill="none" />
          <ellipse cx={x + (i ? -4 : 4)} cy={178.4} rx={2.6} ry={1.2} fill="#6f9a5a" />
          <path d={`M${x + (i ? -30 : 30)} 176 v8`} stroke="#c9c2bb" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ))}

      {/* bud vase with a sprig of baby's breath */}
      <SprigG seed={77} h={26} x={194} y={168} lean={0.15} />
      <path d="M191 177 Q189 172 192 168 H196 Q199 172 197 177 Z" fill="#dfe8f2" stroke="#b9c6d6" strokeWidth={0.8} />

      {/* candle */}
      <circle cx={170} cy={140} r={58} fill="url(#cp-dn-glow)" className="cp-dn-flicker" />
      <ellipse cx={170} cy={176} rx={8} ry={2.4} fill="#caa267" />
      <rect x={167} y={146} width={6} height={30} rx={1.2} fill="#fbf2e2" />
      <path d="M170 146 V143" stroke="#3a2a2a" strokeWidth={0.8} />
      <path className="cp-dn-flame" d="M170 131 C173 136 174 140 170 144 C166 140 167 136 170 131 Z" fill="#ffd27a" />
      <path className="cp-dn-flame" d="M170 136 C171.6 139 171.6 141 170 143 C168.4 141 168.4 139 170 136 Z" fill="#fff6dc" />

      {/* arms over the table, glasses in hand */}
      <Arm p={you} />
      <g transform="translate(340 0) scale(-1 1)">
        <Arm p={them} />
      </g>

      {/* the clink */}
      <g className="cp-dn-clink">
        <path d="M170 104 l1.6 5 5 1.6 -5 1.6 -1.6 5 -1.6 -5 -5 -1.6 5 -1.6 z" fill="#fff4d6" />
        <path d="M159 110 l0.9 2.6 2.6 0.9 -2.6 0.9 -0.9 2.6 -0.9 -2.6 -2.6 -0.9 2.6 -0.9 z" fill="#fff4d6" />
        <path d="M182 108 l0.9 2.6 2.6 0.9 -2.6 0.9 -0.9 2.6 -0.9 -2.6 -2.6 -0.9 2.6 -0.9 z" fill="#fff4d6" />
      </g>

      {/* a line from you, in a comic bubble, every other loop */}
      {bubble.length > 0 && (
        <g className="cp-dn-bubble">
          <path
            d="M22 16 H128 Q136 16 136 24 V48 Q136 56 128 56 H104 L97 68 L94 56 H22 Q14 56 14 48 V24 Q14 16 22 16 Z"
            fill="#fffaf2"
            stroke={LINE}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {bubble.map((line, i) => (
            <text key={i} x={75} y={bubble.length === 1 ? 40.5 : 33 + i * 15} textAnchor="middle" className="cp-dn-bubble-text">
              {line}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}
