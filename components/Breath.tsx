"use client";

import { useEffect, useMemo, useState } from "react";
import Drawing from "./Drawing";
import { PETAL_VB, petal, sprig } from "./drawings";
import { Pen, rng } from "./marks";

/**
 * The loose things: sprigs that grow beside the words, petals that drift
 * down the page, and the handful thrown when something opens.
 *
 * A petal is painted ONCE (three of them, so no two neighbours match), kept
 * as a picture, and every falling petal on the page is that picture moved by
 * CSS. Forty little canvases would cost a phone far more than forty copies of
 * three images.
 */

/** A sprig as its own drawing. `grow` makes it draw itself. */
export function Sprig({ seed, height = 120, lean = 0, grow = false, delay = 0, className }: { seed: number; height?: number; lean?: number; grow?: boolean; delay?: number; className?: string }) {
  const s = useMemo(() => sprig(seed, height, lean), [seed, height, lean]);
  return (
    <div className={className} style={{ aspectRatio: `${s.vb[2]} / ${s.vb[3]}` }} aria-hidden>
      <Drawing draw={s.draw} vb={s.vb} seed={seed} drawIn={grow ? 1.5 : 0} delay={delay} />
    </div>
  );
}

let petals: string[] | null = null;
/** Three painted petals, as image URLs. */
function usePetals() {
  const [urls, setUrls] = useState<string[] | null>(petals);
  useEffect(() => {
    if (petals) return void setUrls(petals);
    petals = [1, 2, 3].map((seed) => {
      const c = document.createElement("canvas");
      c.width = c.height = 56;
      const x = c.getContext("2d")!;
      x.setTransform(4, 0, 0, 4, -PETAL_VB[0] * 4, -PETAL_VB[1] * 4);
      Pen.run(petal(seed), [x, x, x], { seed });
      return c.toDataURL();
    });
    setUrls(petals);
  }, []);
  return urls;
}

/** Petals falling across the whole page, very slowly. CSS moves them, so
 *  nothing here costs a React render after the first. */
export function DriftingPetals({ count = 12 }: { count?: number }) {
  const urls = usePetals();
  const items = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: count }, (_, i) => ({
      left: r() * 100,
      size: 9 + r() * 9,
      dur: 22 + r() * 18,
      delay: -r() * 40,
      sway: 14 + r() * 26,
      spin: (r() > 0.5 ? 1 : -1) * (90 + r() * 180),
      o: 0.55 + r() * 0.4,
      i,
    }));
  }, [count]);
  if (!urls) return null;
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
              backgroundImage: `url(${urls[it.i % 3]})`,
              animationDuration: `${it.dur}s`,
              animationDelay: `${it.delay}s`,
              "--sway": `${it.sway}px`,
              "--spin": `${it.spin}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** A handful of petals thrown from a point, then left to fall. */
export function Bloom({ x, y, id, n = 22 }: { x: number; y: number; id: number; n?: number }) {
  const urls = usePetals();
  const items = useMemo(() => {
    const r = rng(Math.floor(id * 97) + 3);
    return Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.7;
      const v = (n < 12 ? 50 : 90) + r() * (n < 12 ? 90 : 190);
      return { i, dx: Math.cos(a) * v, dy: Math.sin(a) * v, fall: 260 + r() * 420, size: 9 + r() * 12, dur: 3.6 + r() * 2.6, delay: r() * 0.18, spin: (r() - 0.5) * 540 };
    });
  }, [id, n]);
  if (!urls) return null;
  return (
    <div className="cp-bloom" style={{ left: x, top: y }} aria-hidden>
      {items.map((it) => (
        <span
          key={it.i}
          style={
            {
              width: it.size,
              height: it.size,
              backgroundImage: `url(${urls[it.i % 3]})`,
              animationDuration: `${it.dur}s`,
              animationDelay: `${it.delay}s`,
              "--dx": `${it.dx}px`,
              "--dy": `${it.dy}px`,
              "--fall": `${it.fall}px`,
              "--spin": `${it.spin}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
