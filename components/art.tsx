"use client";

import { useMemo } from "react";
import { FloretShape, makeSprig } from "./Breath";
import { config } from "@/care-package.config";

const COVER = config.song.cover;

/**
 * Every drawn object on the page except the dinner scene. One ink colour for
 * every outline — a warm brown, never black — and flat fills with a single
 * soft shade each, the way a sticker sheet is printed. The outline is what
 * keeps these reading as drawn rather than rendered.
 */

export const INK = "#5d4a43";
const SW = 2.4;

/** A baby's breath sprig as a <g>, for drawing inside another SVG. */
export function SprigG({ seed, h, x, y, lean = 0, scale = 1 }: { seed: number; h: number; x: number; y: number; lean?: number; scale?: number }) {
  const s = useMemo(() => makeSprig(seed, h, lean), [seed, h, lean]);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g fill="none" stroke="#9bb08f" strokeWidth={h * 0.012} strokeLinecap="round">
        {s.stems.map((st, i) => (
          <path key={i} d={st.d} />
        ))}
      </g>
      {s.florets.map((f, i) => (
        <FloretShape key={i} x={f.x} y={f.y} r={f.r} />
      ))}
    </g>
  );
}

/** A loose cloud of florets around a centre, no stems. */
function FloretCloud({ seed, cx, cy, rx, ry, n, r }: { seed: number; cx: number; cy: number; rx: number; ry: number; n: number; r: number }) {
  const pts = useMemo(() => {
    let s = seed;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: n }, () => {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand());
      return { x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, r: r * (0.8 + rand() * 0.45) };
    });
  }, [seed, cx, cy, rx, ry, n, r]);
  return (
    <g>
      {pts.map((p, i) => (
        <FloretShape key={i} {...p} />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ truck */

/** The delivery truck, facing right. Wheels and body are separate classes so
 *  the CSS can spin one and bob the other while `data-moving` is set. */
export function Truck({ doorOpen }: { doorOpen: boolean }) {
  return (
    <svg viewBox="-40 0 370 190" className="cp-truck-svg" aria-hidden>
      <g className="cp-truck-body">
        {/* rear door, swung out toward us when open */}
        <g className="cp-truck-door" data-open={doorOpen}>
          <rect x={-30} y={16} width={38} height={122} rx={5} fill="#f8ece0" stroke={INK} strokeWidth={SW} />
          <rect x={-22} y={26} width={22} height={102} rx={3} fill="none" stroke="#e3d3c3" strokeWidth={1.6} />
          <rect x={-26} y={70} width={6} height={14} rx={3} fill="#d9c7b6" stroke={INK} strokeWidth={1.4} />
        </g>
        {/* cargo box */}
        <rect x={8} y={14} width={210} height={126} rx={16} fill="#fffaf3" stroke={INK} strokeWidth={SW} />
        <path d="M10 110 H216 V124 Q216 138 202 138 H24 Q10 138 10 124 Z" fill="#f6ece1" />
        <rect x={10} y={116} width={206} height={9} fill="#f3b7c1" />
        <path d="M26 24 H198" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
        {doorOpen && <rect x={8} y={18} width={7} height={118} fill="#4a3c38" opacity={0.85} />}
        {!doorOpen && <path d="M22 22 V132" stroke="#eadccd" strokeWidth={1.6} />}
        <text x={108} y={82} textAnchor="middle" className="cp-truck-word" fill="#cf6f86">
          {config.truck.side}
        </text>
        <path
          d="M190 63 c-3 -6 -12 -5 -11 2 c1 5 7 8 11 12 c4 -4 10 -7 11 -12 c1 -7 -8 -8 -11 -2 z"
          fill="#e48ea0"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <SprigG seed={11} h={58} x={40} y={108} lean={-0.35} />
        
        {/* chassis */}
        <rect x={12} y={138} width={206} height={12} rx={4} fill="#7a6862" stroke={INK} strokeWidth={SW} />
        <rect x={2} y={140} width={14} height={6} rx={3} fill="#a99891" stroke={INK} strokeWidth={1.6} />
        {/* cab */}
        <path
          d="M214 52 H260 Q274 52 282 64 L298 90 Q320 94 320 116 V148 Q320 156 312 156 H214 Z"
          fill="#f5bcc6"
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <path d="M216 128 H318 V148 Q318 154 312 154 H216 Z" fill="#eaa5b2" />
        <path d="M226 62 H256 Q266 62 271 70 L286 96 H226 Z" fill="#dfeaf6" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M238 66 L232 92 M250 66 L244 92" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        <path d="M222 100 V150" stroke="#e39aa8" strokeWidth={1.8} />
        <rect x={230} y={106} width={14} height={5} rx={2.5} fill="#fff4f1" stroke={INK} strokeWidth={1.4} />
        <rect x={210} y={66} width={6} height={16} rx={3} fill="#f5bcc6" stroke={INK} strokeWidth={1.6} />
        <circle cx={311} cy={112} r={6} fill="#fff3bd" stroke={INK} strokeWidth={1.8} />
        <rect x={302} y={146} width={24} height={10} rx={4} fill="#efe6dc" stroke={INK} strokeWidth={1.8} />
      </g>
      <Wheel cx={72} />
      <Wheel cx={264} />
    </svg>
  );
}

function Wheel({ cx }: { cx: number }) {
  return (
    <g transform={`translate(${cx} 160)`}>
      <g className="cp-wheel">
        <circle r={19} fill="#4f423f" stroke={INK} strokeWidth={SW} />
        <circle r={10} fill="#f7efe6" stroke={INK} strokeWidth={1.6} />
        <path d="M0 3.6 c-4 -3 -6 -6 -3.4 -8 c1.6 -1.2 3 0 3.4 1.2 c0.4 -1.2 1.8 -2.4 3.4 -1.2 c2.6 2 0.6 5 -3.4 8 z" fill="#e48ea0" />
        <circle cx={0} cy={-14.5} r={1.6} fill="#8b7a74" />
        <circle cx={12.5} cy={7.2} r={1.6} fill="#8b7a74" />
        <circle cx={-12.5} cy={7.2} r={1.6} fill="#8b7a74" />
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------- the box */

const BOX = "#bccdee";
const BOX_SIDE = "#9fb4e0";
const RIBBON = "#fff5e6";
const RIBBON_SHADE = "#efdcc6";

/** The box without its lid. `open` shows the inside of it. */
export function BoxBody({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 170 170" className="cp-box-svg" aria-hidden>
      {/* inside, seen from just above */}
      <path d="M24 74 L38 64 H150 L136 74 Z" fill={open ? "#7d92c4" : BOX_SIDE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {open && <path d="M38 64 H150 L146 67 H41 Z" fill="#6b80b3" />}
      <path d="M136 74 L150 64 V150 L136 160 Z" fill={BOX_SIDE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={24} y={74} width={112} height={86} rx={5} fill={BOX} stroke={INK} strokeWidth={SW} />
      <path d="M28 146 H132 V152 Q132 156 128 156 H32 Q28 156 28 152 Z" fill="#aabfe8" />
      <rect x={72} y={74} width={16} height={86} fill={RIBBON} stroke={INK} strokeWidth={1.8} />
      <rect x={84} y={75} width={3} height={84} fill={RIBBON_SHADE} />
      <path d="M136 108 L150 98 V110 L136 120 Z" fill={RIBBON} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M32 82 V136" stroke="#d3e0f6" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
}

/** The lid, drawn in the body's frame so the two line up when stacked. */
export function BoxLid() {
  return (
    <svg viewBox="0 0 170 170" className="cp-box-svg" aria-hidden>
      <path d="M18 50 L32 40 H156 L142 50 Z" fill="#cad8f2" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M142 50 L156 40 V64 L142 76 Z" fill={BOX_SIDE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={18} y={50} width={124} height={26} rx={4} fill={BOX} stroke={INK} strokeWidth={SW} />
      <path d="M72 50 L86 40 H102 L88 50 Z" fill={RIBBON} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <rect x={72} y={50} width={16} height={26} fill={RIBBON} stroke={INK} strokeWidth={1.8} />
      <path d="M22 56 H66" stroke="#dce7f8" strokeWidth={3.5} strokeLinecap="round" />
      {/* baby's breath tucked under the bow */}
      <SprigG seed={5} h={46} x={74} y={46} lean={-0.75} />
      <SprigG seed={9} h={42} x={100} y={44} lean={0.7} />
      <g className="cp-bow">
        <path d="M64 70 L70 52 L76 56 Z M108 70 L100 52 L94 56 Z" fill={RIBBON} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M86 46 C70 24 50 26 54 40 C56 50 74 50 86 46 Z" fill={RIBBON} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M86 46 C102 24 122 26 118 40 C116 50 98 50 86 46 Z" fill={RIBBON} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M60 40 C64 34 72 36 80 44 M112 40 C108 34 100 36 92 44" stroke={RIBBON_SHADE} strokeWidth={3} fill="none" strokeLinecap="round" />
        <ellipse cx={86} cy={46} rx={7} ry={6} fill={RIBBON} stroke={INK} strokeWidth={SW} />
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------- the gifts */

export function DinnerGift() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <defs>
        <linearGradient id="cp-cloche" x1="0" x2="1">
          <stop offset="0" stopColor="#f8f9fb" />
          <stop offset="0.55" stopColor="#dfe4eb" />
          <stop offset="1" stopColor="#bcc5d2" />
        </linearGradient>
      </defs>
      <ellipse cx={60} cy={95} rx={52} ry={12} fill="#fffdf9" stroke={INK} strokeWidth={SW} />
      <ellipse cx={60} cy={95} rx={40} ry={7.5} fill="none" stroke="#e8ddd0" strokeWidth={1.6} />
      <path d="M22 92 C22 58 40 40 60 40 C80 40 98 58 98 92 Z" fill="url(#cp-cloche)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M33 82 C33 66 41 55 51 49" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <path d="M17 91 H103 V95 Q60 100 17 95 Z" fill="#d5dbe4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={57} y={33} width={6} height={8} fill="#d5dbe4" stroke={INK} strokeWidth={1.6} />
      <ellipse cx={60} cy={32} rx={9} ry={5} fill="#eef1f5" stroke={INK} strokeWidth={SW} />
      {/* a paper tag on a thread */}
      <path d="M68 33 C80 26 86 22 92 22" stroke={INK} strokeWidth={1.2} fill="none" />
      <g transform="rotate(14 100 26)">
        <path d="M90 17 H112 V35 H90 L84 26 Z" fill="#f8d6dc" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <circle cx={89} cy={26} r={1.6} fill={INK} />
        <text x={101} y={29.5} textAnchor="middle" className="cp-tag-word">
          for 2
        </text>
      </g>
      <SprigG seed={41} h={30} x={20} y={96} lean={-0.5} />
    </svg>
  );
}

export function TicketsGift() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <g transform="rotate(-13 60 58)">
        <rect x={16} y={34} width={84} height={42} rx={5} fill="#fff6ea" stroke={INK} strokeWidth={SW} />
        <path d="M76 34 H95 Q100 34 100 39 V71 Q100 76 95 76 H76 Z" fill="#f2b4bf" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M76 38 V72" stroke={INK} strokeWidth={1.4} strokeDasharray="3 3" />
        <rect x={24} y={42} width={36} height={4} rx={2} fill="#d9c9b8" />
        <rect x={24} y={50} width={24} height={3} rx={1.5} fill="#e6d8c9" />
        <text x={88} y={60} textAnchor="middle" className="cp-tag-word" style={{ fontSize: 14 }}>
          2
        </text>
      </g>
      <g transform="rotate(7 64 72)">
        <rect x={22} y={52} width={86} height={42} rx={5} fill="#fffaf2" stroke={INK} strokeWidth={SW} />
        <path d="M22 57 Q22 52 27 52 H44 V94 H27 Q22 94 22 89 Z" fill="#f7cfae" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M44 56 V90" stroke={INK} strokeWidth={1.4} strokeDasharray="3 3" />
        <rect x={52} y={60} width={44} height={4} rx={2} fill="#d9c9b8" />
        <rect x={52} y={68} width={30} height={3} rx={1.5} fill="#e6d8c9" />
        <g fill={INK}>
          {[0, 3, 5, 9, 11, 14, 17, 19, 23, 26, 28, 31, 34, 36, 40].map((x, i) => (
            <rect key={x} x={52 + x} y={77} width={i % 3 === 0 ? 2 : 1.2} height={10} />
          ))}
        </g>
        <path d="M33 66 l2 4 4.4 .6 -3.2 3 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3 4.4 -.6 z" fill="#fff6ea" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function MusicGift() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <g className="cp-vinyl-spin" style={{ transformOrigin: "80px 60px" }}>
        <circle cx={80} cy={60} r={32} fill="#2f2829" stroke={INK} strokeWidth={SW} />
        {[27, 23, 19].map((r) => (
          <circle key={r} cx={80} cy={60} r={r} fill="none" stroke="#4a4041" strokeWidth={1} />
        ))}
        <path d="M62 44 A24 24 0 0 1 76 37" stroke="#7a6f70" strokeWidth={2} fill="none" strokeLinecap="round" />
        <circle cx={80} cy={60} r={10} fill="#f2b4bf" />
        <circle cx={80} cy={60} r={1.8} fill="#2f2829" />
      </g>
      {/* the sleeve: their picture if one is set, otherwise the drawn one */}
      <rect x={13} y={27} width={68} height={68} fill="#f4f3ef" />
      {COVER ? (
        <image href={COVER} x={13} y={27} width={68} height={68} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <g transform="translate(13 27) scale(0.68)">
          <DrawnSleeve small />
        </g>
      )}
      <rect x={13} y={27} width={68} height={68} fill="none" stroke={INK} strokeWidth={SW} />
    </svg>
  );
}

export function EnvelopeGift() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <SprigG seed={61} h={40} x={28} y={44} lean={-0.6} />
      <rect x={12} y={36} width={96} height={60} rx={4} fill="#fff6ea" stroke={INK} strokeWidth={SW} />
      <path d="M13 95 L50 66 M107 95 L70 66" stroke="#e6d6c3" strokeWidth={1.8} />
      <path d="M13 38 L60 72 L107 38" fill="#fbeedd" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <WaxSeal cx={60} cy={70} r={11} />
    </svg>
  );
}

/**
 * The record sleeve when no picture is set: a summer evening — a low sun
 * going into the sea, a sprig of baby's breath, and the song's title set in
 * the serif. Drawn in a 100×100 frame so it can sit in the gift (68px) and
 * fill the record card (210px) alike. `small` drops the artist line, which
 * would be a smudge at gift size.
 */
export function DrawnSleeve({ small = false }: { small?: boolean }) {
  const { title, artist } = config.song;
  const size = Math.min(12.5, 168 / Math.max(title.length, 1));
  return (
    <g>
      <defs>
        <linearGradient id="cp-sleeve-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbefe2" />
          <stop offset="1" stopColor="#f6d3c8" />
        </linearGradient>
        <clipPath id="cp-sleeve-clip">
          <rect width={100} height={100} />
        </clipPath>
      </defs>
      <g clipPath="url(#cp-sleeve-clip)">
        <rect width={100} height={100} fill="url(#cp-sleeve-sky)" />
        <circle cx={63} cy={66} r={21} fill="#f0a294" />
        <circle cx={63} cy={66} r={14} fill="#f5b9a5" />
        <path d="M0 68 Q12 65 25 68 T50 68 T75 68 T100 68 V100 H0 Z" fill="#a9bde4" />
        <path d="M0 77 Q12 74 25 77 T50 77 T75 77 T100 77 V100 H0 Z" fill="#94abdb" />
        <path d="M0 87 Q12 84 25 87 T50 87 T75 87 T100 87 V100 H0 Z" fill="#8199cf" />
        <path d="M52 71 H74 M56 80 H70" stroke="#fbe2d6" strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
        <SprigG seed={23} h={36} x={15} y={98} lean={0.2} />
      </g>
      <text x={9} y={19} className="cp-sleeve-title" style={{ fontSize: size }}>
        {title}
      </text>
      {!small && (
        <text x={9.5} y={28} className="cp-sleeve-artist">
          {artist}
        </text>
      )}
    </g>
  );
}

/** A wax seal with a sprig of baby's breath pressed into it. */
export function WaxSeal({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const k = r / 11;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <path d="M0 -12 C5 -12.6 9 -10 11.4 -6 C13 -2 12.6 3 11 6.6 C8.6 10.6 4 12.6 -0.6 12.2 C-5.6 12 -9.8 9 -11.6 4.8 C-13 0.6 -12 -4.6 -9 -8 C-6.6 -10.8 -3.4 -11.8 0 -12 Z" fill="#b9475f" stroke="#7d2a3d" strokeWidth={1.6} />
      <circle r={7.6} fill="none" stroke="#a03a51" strokeWidth={1.2} />
      <path d="M0 5 V-2 M0 1 L-3.4 -3 M0 -1 L3 -4.6" stroke="#e79aab" strokeWidth={1} strokeLinecap="round" fill="none" />
      <circle cx={0} cy={-3.4} r={1.1} fill="#e79aab" />
      <circle cx={-3.8} cy={-4} r={1.1} fill="#e79aab" />
      <circle cx={3.4} cy={-5.6} r={1.1} fill="#e79aab" />
      <path d="M-6 -6.6 C-4 -8.6 -1 -9.4 1.6 -9" stroke="#d36b82" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function FlowersGift() {
  return (
    <svg viewBox="14 6 92 108" aria-hidden>
      <g stroke="#9bb08f" strokeWidth={1.4} fill="none" strokeLinecap="round">
        <path d="M60 96 C56 76 42 60 34 42 M60 96 C58 70 54 50 52 30 M60 96 C62 72 68 52 72 30 M60 96 C66 76 80 58 88 42 M60 96 C60 80 62 64 62 46" />
      </g>
      <FloretCloud seed={3} cx={60} cy={40} rx={34} ry={22} n={46} r={3.3} />
      <path d="M30 64 L60 112 L90 64 Q60 74 30 64 Z" fill="#fbefe6" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M38 66 L60 110 L70 70 Q52 72 38 66 Z" fill="#f6d3d9" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M52 90 C46 84 40 86 44 92 C46 95 52 93 58 91 M64 90 C70 84 76 86 72 92 C70 95 64 93 58 91" fill="#e9a3b2" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M57 92 L52 104 M59 92 L64 104" stroke="#e9a3b2" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={58} cy={91} r={3} fill="#e9a3b2" stroke={INK} strokeWidth={1.4} />
    </svg>
  );
}

/** A little handbag, for the dinner card's p.s. */
export function Handbag() {
  return (
    <svg viewBox="0 0 60 52" aria-hidden className="cp-handbag">
      <path d="M20 18 C20 6 40 6 40 18" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M21 18 C21 9 39 9 39 18" stroke="#f3dccd" strokeWidth={1.2} fill="none" />
      <path d="M10 18 H50 L54 46 Q54 49 51 49 H9 Q6 49 6 46 Z" fill="#f2c7cf" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M10 18 H50 L48 30 Q30 35 12 30 Z" fill="#eab3be" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <rect x={26} y={28} width={8} height={6} rx={1.6} fill="#e8cf8a" stroke={INK} strokeWidth={1.4} />
    </svg>
  );
}
