"use client";

import { useMemo } from "react";

/**
 * Baby's breath, drawn from a seed so every sprig on the page is a different
 * plant and the same plant on every render. A sprig is one stem that forks a
 * few times, each fork ending in a loose cluster of tiny five-petal florets —
 * which is what the real flower is: a cloud of white dots on wire.
 */

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

type Floret = { x: number; y: number; r: number; d: number };
type Sprig = { stems: { d: string; len: number }[]; florets: Floret[] };

/** A sprig rooted at (0,0) growing up (negative y), `h` tall. */
export function makeSprig(seed: number, h: number, lean = 0): Sprig {
  const r = rng(seed);
  const stems: Sprig["stems"] = [];
  const florets: Floret[] = [];

  const grow = (x: number, y: number, ang: number, len: number, depth: number, t0: number) => {
    const bend = (r() - 0.5) * 0.5;
    const x2 = x + Math.sin(ang) * len;
    const y2 = y - Math.cos(ang) * len;
    const cx = x + Math.sin(ang + bend) * len * 0.55;
    const cy = y - Math.cos(ang + bend) * len * 0.55;
    stems.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, len: t0 });
    if (depth === 0 || len < h * 0.12) {
      // a cluster: florets scattered around the tip, denser toward it
      const n = 4 + Math.floor(r() * 5);
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2;
        const dist = Math.sqrt(r()) * h * 0.07;
        florets.push({ x: x2 + Math.cos(a) * dist, y: y2 + Math.sin(a) * dist * 0.8, r: h * (0.017 + r() * 0.012), d: t0 + 0.15 + r() * 0.25 });
      }
      return;
    }
    const kids = 2 + (r() > 0.6 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const spread = (k / (kids - 1 || 1) - 0.5) * (0.9 + r() * 0.5);
      grow(x2, y2, ang + spread, len * (0.55 + r() * 0.2), depth - 1, t0 + 0.18);
    }
  };

  grow(0, 0, lean, h * 0.45, 3, 0);
  return { stems, florets };
}

/** One floret: five petals round a green-gold eye. Petals are circles, not
 *  paths, because at 3px a circle is what the eye reads as a petal anyway. */
export function FloretShape({ x, y, r, className, style }: { x: number; y: number; r: number; className?: string; style?: React.CSSProperties }) {
  const p = r * 0.52;
  return (
    <g className={className} style={style} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={Math.cos(a) * p} cy={Math.sin(a) * p} r={p} fill="#fffdf8" stroke="#ddd5c8" strokeWidth={r * 0.12} />;
      })}
      <circle r={r * 0.3} fill="#d9d39a" />
    </g>
  );
}

/**
 * A sprig as an <svg>. `grow` draws the stems on and pops the florets in,
 * timed by how far along the plant each piece sits.
 */
export function BreathSprig({
  seed,
  height = 120,
  lean = 0,
  grow = false,
  delay = 0,
  className,
  style,
}: {
  seed: number;
  height?: number;
  lean?: number;
  grow?: boolean;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const sprig = useMemo(() => makeSprig(seed, height, lean), [seed, height, lean]);
  const pad = height * 0.12;
  const minX = Math.min(...sprig.florets.map((f) => f.x)) - pad;
  const maxX = Math.max(...sprig.florets.map((f) => f.x)) + pad;
  const minY = Math.min(...sprig.florets.map((f) => f.y)) - pad;
  const w = maxX - minX;
  const h = -minY + 2;
  return (
    <svg
      className={`${className ?? ""} ${grow ? "cp-grow" : ""}`}
      style={{ ...style, aspectRatio: `${w} / ${h}` }}
      viewBox={`${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`}
      aria-hidden
    >
      <g fill="none" stroke="#9bb08f" strokeWidth={height * 0.011} strokeLinecap="round">
        {sprig.stems.map((s, i) => (
          <path key={i} d={s.d} pathLength={1} className="cp-stem" style={{ "--d": `${delay + s.len * 1.4}s` } as React.CSSProperties} />
        ))}
      </g>
      {sprig.florets.map((f, i) => (
        <FloretShape key={i} {...f} className="cp-floret" style={{ "--d": `${delay + f.d * 1.4}s` } as React.CSSProperties} />
      ))}
    </svg>
  );
}

/** Loose florets drifting across the whole page, very slowly. CSS-animated
 *  so nothing here costs a React render after mount. */
export function DriftingBreath({ count = 14 }: { count?: number }) {
  const items = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: count }, (_, i) => ({
      left: r() * 100,
      size: 7 + r() * 9,
      dur: 22 + r() * 18,
      delay: -r() * 40,
      sway: 14 + r() * 26,
      spin: (r() > 0.5 ? 1 : -1) * (90 + r() * 180),
      o: 0.45 + r() * 0.45,
      i,
    }));
  }, [count]);
  return (
    <div className="cp-drift" aria-hidden>
      {items.map((it) => (
        <span
          key={it.i}
          style={
            {
              left: `${it.left}%`,
              width: it.size,
              height: it.size,
              opacity: it.o,
              animationDuration: `${it.dur}s`,
              animationDelay: `${it.delay}s`,
              "--sway": `${it.sway}px`,
              "--spin": `${it.spin}deg`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="-6 -6 12 12">
            <FloretShape x={0} y={0} r={5} />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** A burst of florets thrown from a point, then left to fall like snow. */
export function Bloom({ x, y, id }: { x: number; y: number; id: number }) {
  const items = useMemo(() => {
    const r = rng(id * 97 + 3);
    return Array.from({ length: 24 }, (_, i) => {
      const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.7;
      const v = 90 + r() * 190;
      return {
        i,
        dx: Math.cos(a) * v,
        dy: Math.sin(a) * v,
        fall: 260 + r() * 420,
        size: 8 + r() * 12,
        dur: 3.6 + r() * 2.6,
        delay: r() * 0.18,
        spin: (r() - 0.5) * 540,
      };
    });
  }, [id]);
  return (
    <div className="cp-bloom" style={{ left: x, top: y }} aria-hidden>
      {items.map((it) => (
        <span
          key={it.i}
          style={
            {
              width: it.size,
              height: it.size,
              animationDuration: `${it.dur}s`,
              animationDelay: `${it.delay}s`,
              "--dx": `${it.dx}px`,
              "--dy": `${it.dy}px`,
              "--fall": `${it.fall}px`,
              "--spin": `${it.spin}deg`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="-6 -6 12 12">
            <FloretShape x={0} y={0} r={5} />
          </svg>
        </span>
      ))}
    </div>
  );
}
