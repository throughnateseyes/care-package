"use client";

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { Pen, rng } from "./marks";

/**
 * One drawing, on a <canvas>. Give it a drawing function from drawings.ts and
 * the box of drawing units it lives in (`vb`, like an SVG viewBox); it fills
 * the width it is given and keeps the box's shape.
 *
 * It is drawn ONCE, at the phone's own pixel density, and after that the
 * canvas is only ever moved by CSS, which costs a phone nothing. It redraws
 * when its size changes, when `draw` changes, or when asked (`ref.redraw()`).
 *
 * `drawIn` (seconds) makes it draw itself when it appears: lines grow, washes
 * spread, in the order the drawing function made them.
 *
 * THE PAPER'S TOOTH is put on here, not in the engine: after the marks are
 * made, a seeded speckle is rubbed OUT of the pencil layer (graphite skips the
 * paper's high points) and, more softly, out of the washes (pigment
 * granulates). No blur and no filters anywhere: Safari has no canvas filter,
 * and one blur over everything is how drawings come to look machine-made.
 */

export type DrawingHandle = { redraw: () => void };

type Props = {
  draw: (pen: Pen) => void;
  vb: [number, number, number, number];
  seed?: number;
  drawIn?: number;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
  /** what it is, for screen readers. Left out, the drawing is decoration. */
  label?: string;
  /** called once, when it has finished drawing itself in (or at once, if it
   *  does not draw in) */
  onDrawn?: () => void;
};

const MAX_DPR = 3;

// three scratch sheets (paper, washes, pencil) shared by every drawing:
// rendering is synchronous, so one set is enough, and a page of drawings
// holds one canvas each, not four
let scratch: HTMLCanvasElement[] | null = null;
function sheets(w: number, h: number) {
  if (!scratch) scratch = [0, 1, 2].map(() => document.createElement("canvas"));
  for (const c of scratch) {
    if (c.width < w) c.width = w;
    if (c.height < h) c.height = h;
  }
  return scratch;
}

const tiles = new Map<string, HTMLCanvasElement>();
/** A speckle to rub out of a layer. `cell` is the grain's size in device px. */
function tooth(cell: number, strength: number, seed: number) {
  const key = `${cell}:${strength}:${seed}`;
  let t = tiles.get(key);
  if (!t) {
    const n = 72;
    t = document.createElement("canvas");
    t.width = t.height = n * cell;
    const c = t.getContext("2d")!;
    const r = rng(seed);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = r();
        c.fillStyle = `rgba(0,0,0,${(v * v * strength).toFixed(3)})`;
        c.fillRect(x * cell, y * cell, cell, cell);
      }
    tiles.set(key, t);
  }
  return t;
}

let faces: { serif: string } | null = null;
let facesLoaded: Promise<unknown> | null = null;
/** The page's typeface, by the name next/font gave it, read off the element. */
function fontsFor(el: HTMLElement) {
  if (!faces) {
    const serif = getComputedStyle(el).getPropertyValue("--font-cp-serif").trim() || "serif";
    faces = { serif };
    facesLoaded = Promise.all(["italic 400", "500", "600"].map((cut) => document.fonts.load(`${cut} 20px ${serif}`).catch(() => null)));
  }
  return faces;
}

const Drawing = forwardRef<DrawingHandle, Props>(function Drawing({ draw, vb, seed = 1, drawIn = 0, delay = 0, className, style, label, onDrawn }, ref) {
  const onDrawnRef = useRef(onDrawn);
  onDrawnRef.current = onDrawn;
  const el = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const progress = useRef(drawIn > 0 ? 0 : 1);

  const render = () => {
    const cv = el.current;
    if (!cv) return;
    const cssW = cv.clientWidth;
    if (!cssW) return;
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round((cssW * dpr * vb[3]) / vb[2]));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const layers = sheets(w, h);
    const k = w / vb[2];
    const ctxs = layers.map((c) => {
      const x = c.getContext("2d")!;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.globalAlpha = 1;
      x.clearRect(0, 0, w, h);
      x.setTransform(k, 0, 0, k, -vb[0] * k, -vb[1] * k);
      return x;
    });
    Pen.run(drawRef.current, [ctxs[0], ctxs[1], ctxs[2]], { progress: progress.current, seed, fonts: fontsFor(cv) });

    const cell = Math.max(1, Math.round(dpr * 0.55));
    const rub = (x: CanvasRenderingContext2D, tile: HTMLCanvasElement) => {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = "destination-out";
      x.globalAlpha = 1;
      x.fillStyle = x.createPattern(tile, "repeat")!;
      x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = "source-over";
    };
    rub(ctxs[1], tooth(cell, 0.17, 11));
    rub(ctxs[2], tooth(cell, 0.6, 5));

    const out = cv.getContext("2d")!;
    out.clearRect(0, 0, w, h);
    for (const layer of layers) out.drawImage(layer, 0, 0, w, h, 0, 0, w, h);
  };
  const renderRef = useRef(render);
  renderRef.current = render;

  useImperativeHandle(ref, () => ({ redraw: () => renderRef.current() }), []);

  // draw, and draw again when the size or the drawing changes
  useLayoutEffect(() => {
    renderRef.current();
  }, [draw, vb[0], vb[1], vb[2], vb[3], seed]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const cv = el.current;
    if (!cv) return;
    let last = cv.clientWidth;
    const ro = new ResizeObserver(() => {
      if (cv.clientWidth !== last) {
        last = cv.clientWidth;
        renderRef.current();
      }
    });
    ro.observe(cv);
    // lettering waits for its font
    let alive = true;
    void facesLoaded?.then(() => alive && renderRef.current());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, []);

  // drawing itself in
  useEffect(() => {
    if (drawIn <= 0) return void onDrawnRef.current?.();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progress.current = 1;
      renderRef.current();
      onDrawnRef.current?.();
      return;
    }
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now + delay * 1000;
      const p = Math.max(0, Math.min(1, (now - t0) / (drawIn * 1000)));
      if (p !== progress.current || p === 0) {
        progress.current = p;
        renderRef.current();
      }
      if (p < 1) raf = requestAnimationFrame(tick);
      else onDrawnRef.current?.();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drawIn, delay]);

  return (
    <canvas
      ref={el}
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: `${vb[2]} / ${vb[3]}`, ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
});

export default Drawing;
