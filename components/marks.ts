/**
 * MARKS — the hand everything on the page is drawn in.
 *
 * Pencil and pan watercolour on cold-press paper. Two kinds of mark:
 *
 *   pen.line(points)        a graphite line: it wobbles a little, presses
 *                           harder in the middle of the stroke than at its
 *                           ends, and skips where the paper's tooth is high.
 *   pen.wash(points, colour) a watercolour wash: it never quite fills its
 *                           pencil outline, the pigment settles toward the
 *                           lower right (the light is upper left, everywhere),
 *                           and it dries with a darker edge.
 *
 * A drawing is a plain function, `(pen) => void`, that makes its marks in the
 * order a hand would. Nothing here is random at run time: every wobble comes
 * from a seeded generator, so a drawing is the same drawing on every phone and
 * on every render.
 *
 * MARKS ARE MADE, NOT FADED IN. `progress` (0..1) says how much of the drawing
 * exists yet. Lines grow along their length and washes spread from where the
 * brush touched, each in its turn, so a drawing can draw itself.
 *
 * The engine only ever asks its surface to stroke and fill paths, which is
 * why the same drawing can go to a <canvas> (Drawing.tsx) or come out as an
 * SVG string (`toSvg`, used for the link preview image, where there is no
 * canvas).
 */

export type P = [number, number];

/* ------------------------------------------------------------ the palette */

// A small pan set. Everything on the page is mixed from these.
export const INK = {
  paper: "#fbf6ec",
  graphite: "#4d4743",
  rose: "#d76f88",
  blush: "#eeaab6",
  blue: "#7d9fd6",
  sky: "#b3c8ea",
  ochre: "#dba640",
  butter: "#f0cc70",
  sage: "#7c9c6e",
  payne: "#48505f",
  umber: "#7b5b49",
  wine: "#8c2f4a",
  shade: "#a8957f", // the shadow on anything white: warm, never grey
} as const;

/* ------------------------------------------------------------------ noise */

export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/** Smooth 1-D noise in −1..1: the slow drift of a hand, not jitter. */
function drift(seed: number) {
  const r = rng(seed * 7919 + 13);
  const v = Array.from({ length: 64 }, () => r() * 2 - 1);
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = v[((i % 64) + 64) % 64];
    const b = v[(((i + 1) % 64) + 64) % 64];
    const t = f * f * (3 - 2 * f);
    return a + (b - a) * t;
  };
}

/* --------------------------------------------------------------- geometry */

/** A curve through the points given. Repeat a point to make a sharp corner. */
export function curve(pts: P[], closed = false, step = 2.2): P[] {
  const n = pts.length;
  if (n < 3) return sample(pts, step);
  const at = (i: number): P => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const out: P[] = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    if (d < 0.01) continue;
    const k = Math.max(1, Math.ceil(d / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(closed ? out[0] : pts[n - 1]);
  return out;
}

/** The same points joined by straight runs, cut into short steps. */
export function sample(pts: P[], step = 2.2, closed = false): P[] {
  const src = closed ? [...pts, pts[0]] : pts;
  const out: P[] = [];
  for (let i = 0; i < src.length - 1; i++) {
    const [x1, y1] = src[i], [x2, y2] = src[i + 1];
    const k = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let j = 0; j < k; j++) out.push([x1 + ((x2 - x1) * j) / k, y1 + ((y2 - y1) * j) / k]);
  }
  out.push(src[src.length - 1]);
  return out;
}

/** An ellipse as points; `a0`..`a1` in turns (0 = east, 0.25 = south). */
export function oval(cx: number, cy: number, rx: number, ry = rx, a0 = 0, a1 = 1, n = 0): P[] {
  const k = n || Math.max(10, Math.ceil(((rx + ry) * Math.abs(a1 - a0) * Math.PI) / 2.4));
  return Array.from({ length: k + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / k) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P;
  });
}

/** A rectangle with eased corners, as a closed run of points. */
export function box(x: number, y: number, w: number, h: number, r = 0): P[] {
  if (r <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const c = (cx: number, cy: number, a: number) => oval(cx, cy, r, r, a, a + 0.25, 4);
  return [...c(x + w - r, y + r, 0.75), ...c(x + w - r, y + h - r, 0), ...c(x + r, y + h - r, 0.25), ...c(x + r, y + r, 0.5)];
}

export const turn = (pts: P[], deg: number, cx = 0, cy = 0): P[] => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};
export const shift = (pts: P[], dx: number, dy: number): P[] => pts.map(([x, y]) => [x + dx, y + dy]);
export const flip = (pts: P[], cx: number): P[] => pts.map(([x, y]) => [2 * cx - x, y]);

function lengthOf(pts: P[]) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}
function centre(pts: P[]): P {
  let x = 0, y = 0;
  for (const p of pts) (x += p[0]), (y += p[1]);
  return [x / pts.length, y / pts.length];
}

/* ------------------------------------------------------------ the surface */

/** The few things the engine asks of whatever it draws on. A canvas 2D
 *  context already is one; `SvgSurface` below is the other. */
export interface Surface {
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  closePath(): void;
  stroke(): void;
  fill(): void;
  save(): void;
  restore(): void;
  clip?(): void;
  arc?(x: number, y: number, r: number, a0: number, a1: number): void;
  translate?(x: number, y: number): void;
  rotate?(a: number): void;
  fillText?(s: string, x: number, y: number): void;
  measureText?(s: string): { width: number };
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): { addColorStop(o: number, c: string): void };
  globalAlpha: number;
  globalCompositeOperation?: string;
  lineWidth: number;
  lineCap: string;
  lineJoin: string;
  strokeStyle: unknown;
  fillStyle: unknown;
  font?: string;
  textAlign?: string;
  textBaseline?: string;
}

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}

/* ---------------------------------------------------------------- the pen */

export type LineOpts = {
  /** pencil weight, in drawing units (about a CSS pixel). Default 1.25 */
  w?: number;
  color?: string;
  /** how dark, 0..1. Default 0.82 */
  a?: number;
  closed?: boolean;
  /** join the points with straight runs instead of a curve */
  straight?: boolean;
  /** how far the hand wanders off the true line. Default 0.55 */
  wobble?: number;
  /** go over it a second time, a little off, the way a sketch searches */
  twice?: boolean;
  /** 0 = no taper at the ends, 1 = the default */
  taper?: number;
};

export type WashOpts = {
  /** pigment strength, 0..1. Default 0.6 */
  a?: number;
  straight?: boolean;
  /** how far the wash slips off its outline. Default 1.3 */
  miss?: number;
  /** no gradient toward the light, no dark edge: flat body colour */
  flat?: boolean;
  /** the points are already a finished outline; do not smooth them */
  raw?: boolean;
};

/** The page's one typeface, as a CSS font-family. */
type Fonts = { serif: string };

export class Pen {
  /** how much of the drawing exists, 0..1 */
  progress = 1;
  fonts: Fonts = { serif: "serif" };
  private n = 0; // marks made so far: seeds each one
  private clock = 0; // time spent so far, in the drawing's own seconds
  private total = 0; // 0 while measuring
  private measuring = false;

  /**
   * Three sheets, laid over each other: paper at the bottom, washes on it,
   * pencil on top. They are separate so the paper's tooth can be rubbed into
   * the pencil and the paint without wearing holes in anything white. Where
   * there is only one sheet (`toSvg`), pass it three times.
   */
  constructor(
    private papers: Surface,
    private washes: Surface,
    private lines: Surface,
    private seed = 1,
  ) {}

  /** Run a drawing: once to find out how long it takes, once to make it. */
  static run(draw: (pen: Pen) => void, sheets: [Surface, Surface, Surface], opts: { progress?: number; seed?: number; fonts?: Fonts } = {}) {
    const progress = opts.progress ?? 1;
    const pen = new Pen(sheets[0], sheets[1], sheets[2], opts.seed ?? 1);
    if (opts.fonts) pen.fonts = opts.fonts;
    if (progress < 1) {
      pen.measuring = true;
      draw(pen);
      pen.total = pen.clock;
      pen.measuring = false;
      pen.n = 0;
      pen.clock = 0;
    }
    pen.progress = progress;
    draw(pen);
  }

  /** How far along THIS mark is, given how long it takes to make. */
  private turnFor(dur: number): number {
    const start = this.clock;
    this.clock += dur;
    this.n++;
    if (this.measuring) return -1;
    if (this.progress >= 1 || this.total <= 0) return 1;
    const now = this.progress * this.total;
    return Math.max(0, Math.min(1, (now - start) / dur));
  }

  /** A pencil line through the points. */
  line(pts: P[], o: LineOpts = {}) {
    const path = o.straight ? sample(pts, 2.2, o.closed) : curve(pts, o.closed);
    const len = lengthOf(path);
    const t = this.turnFor(0.1 + len / 260);
    if (t <= 0) return;
    const seed = this.seed * 131 + this.n;
    this.stroke(path, len, t, seed, o);
    if (o.twice) this.stroke(path, len, t, seed + 7, { ...o, a: (o.a ?? 0.82) * 0.5, wobble: (o.wobble ?? 0.55) * 2.1, w: (o.w ?? 1.25) * 0.8 });
  }

  private stroke(path: P[], len: number, t: number, seed: number, o: LineOpts) {
    const c = this.lines;
    const w = o.w ?? 1.25;
    const a = o.a ?? 0.82;
    const wob = o.wobble ?? 0.55;
    const taper = o.taper ?? 1;
    const dx = drift(seed), dy = drift(seed + 1), press = drift(seed + 2), tooth = drift(seed + 3);
    const count = Math.max(2, Math.ceil((path.length - 1) * t));
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = o.color ?? INK.graphite;
    let run = 0;
    let px = 0, py = 0;
    for (let i = 0; i <= count && i < path.length; i++) {
      const u = len > 0 ? run / len : 0;
      // the hand drifts slowly off the line; closed shapes come back to meet themselves
      const fade = o.closed ? Math.sin(Math.PI * Math.min(1, u)) * 0.6 + 0.4 : 1;
      const x = path[i][0] + dx(run / 26) * wob * fade;
      const y = path[i][1] + dy(run / 26) * wob * fade;
      if (i > 0) {
        // pressed harder mid-stroke, lifting at both ends
        const ends = o.closed ? 1 : 1 - taper * 0.5 * Math.pow(Math.abs(2 * u - 1), 3.2);
        c.lineWidth = w * ends * (0.88 + 0.22 * press(run / 34));
        c.globalAlpha = a * (0.74 + 0.26 * tooth(run / 5.5)) * (0.55 + 0.45 * ends);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(x, y);
        c.stroke();
      }
      px = x;
      py = y;
      if (i < path.length - 1) run += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
    }
    c.globalAlpha = 1;
  }

  /** A watercolour wash over the shape the points enclose. */
  wash(pts: P[], color: string, o: WashOpts = {}) {
    const t = this.turnFor(0.34);
    if (t <= 0) return;
    const seed = this.seed * 257 + this.n;
    const a = o.a ?? 0.6;
    const miss = o.miss ?? 1.3;
    const r = rng(seed);
    const base = o.raw ? pts : o.straight ? sample(pts, 3, true) : curve(pts, true, 3);
    // the wash misses its outline: slid a little, a little small, its edge its own
    const [cx, cy] = centre(base);
    const sx = (r() - 0.5) * 2 * miss, sy = (r() - 0.5) * 2 * miss;
    const edge = drift(seed + 5);
    let run = 0;
    const path: P[] = base.map((p, i) => {
      if (i > 0) run += Math.hypot(p[0] - base[i - 1][0], p[1] - base[i - 1][1]);
      const k = 0.985 + edge(run / 17) * 0.02 * miss;
      return [cx + (p[0] - cx) * k + sx, cy + (p[1] - cy) * k + sy];
    });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, far = 0;
    for (const [x, y] of path) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      far = Math.max(far, Math.hypot(x - path[0][0], y - path[0][1]));
    }
    const c = this.washes;
    c.save();
    if (t < 1 && c.clip && c.arc) {
      // still wet: it has only spread this far from where the brush touched
      c.beginPath();
      c.arc(path[0][0], path[0][1], far * (0.12 + 0.95 * t), 0, Math.PI * 2);
      c.clip();
    }
    const trace = () => {
      c.beginPath();
      c.moveTo(path[0][0], path[0][1]);
      for (let i = 1; i < path.length; i++) c.lineTo(path[i][0], path[i][1]);
      c.closePath();
    };
    trace();
    if (o.flat) {
      c.fillStyle = rgba(color, a);
    } else {
      // thin where the light lands, full strength where the pigment settled
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, rgba(color, a * 0.5));
      g.addColorStop(0.55, rgba(color, a * 0.78));
      g.addColorStop(1, rgba(color, a));
      c.fillStyle = g;
    }
    c.globalAlpha = Math.min(1, 0.35 + t);
    c.fill();
    if (!o.flat) {
      // the dried edge
      trace();
      c.lineWidth = 0.9;
      c.lineJoin = "round";
      c.strokeStyle = rgba(color, a * 0.42);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.restore();
  }

  /** Opaque paper: what a white thing is made of, so nothing shows through. */
  paper(pts: P[], o: { straight?: boolean; raw?: boolean; color?: string } = {}) {
    const t = this.turnFor(0.02);
    if (t <= 0) return;
    const path = o.raw ? pts : o.straight ? sample(pts, 3, true) : curve(pts, true, 3);
    const trace = (c: Surface) => {
      c.beginPath();
      c.moveTo(path[0][0], path[0][1]);
      for (let i = 1; i < path.length; i++) c.lineTo(path[i][0], path[i][1]);
      c.closePath();
    };
    const c = this.papers;
    trace(c);
    c.fillStyle = o.color ?? INK.paper;
    c.globalAlpha = 1;
    c.fill();
    // and it hides whatever was painted or pencilled behind it
    for (const over of [this.washes, this.lines]) {
      if (over === c || over.globalCompositeOperation === undefined) continue;
      trace(over);
      over.globalCompositeOperation = "destination-out";
      over.globalAlpha = 1;
      over.fillStyle = "#000";
      over.fill();
      over.globalCompositeOperation = "source-over";
    }
  }

  /** One touch of a loaded brush. */
  dab(x: number, y: number, r: number, color: string, a = 0.7) {
    const k = rng(this.seed * 53 + this.n + 1);
    const pts = oval(x, y, r, r * (0.8 + k() * 0.3), k(), k() + 1, 7).slice(0, 7).map(([px, py]) => [px + (k() - 0.5) * r * 0.35, py + (k() - 0.5) * r * 0.35] as P);
    this.wash(pts, color, { a, miss: r * 0.12 });
  }

  /** Lettering, in the page's serif: italic unless told otherwise. Canvas
   *  only: where there are no fonts, it is left out. */
  text(s: string, x: number, y: number, o: { italic?: boolean; weight?: number; size?: number; color?: string; a?: number; rotate?: number; align?: "left" | "center" | "right"; fit?: number } = {}) {
    const t = this.turnFor(0.12 + s.length * 0.035);
    const c = this.lines;
    if (t <= 0 || !c.fillText || !c.translate || !c.rotate || !c.measureText) return;
    let size = o.size ?? 12;
    c.save();
    const face = () => `${o.italic === false ? "" : "italic "}${o.weight ?? 400} ${size}px ${this.fonts.serif}`;
    c.font = face();
    if (o.fit) {
      const w = c.measureText(s).width;
      if (w > o.fit) {
        size *= o.fit / w;
        c.font = face();
      }
    }
    c.textAlign = o.align ?? "center";
    c.textBaseline = "alphabetic";
    c.translate(x, y);
    if (o.rotate) c.rotate((o.rotate * Math.PI) / 180);
    c.fillStyle = o.color ?? INK.graphite;
    c.globalAlpha = (o.a ?? 0.86) * Math.min(1, t * 1.5);
    // written, so it arrives a letter at a time
    c.fillText(t < 1 ? s.slice(0, Math.max(1, Math.ceil(s.length * t))) : s, 0, 0);
    c.restore();
    c.globalAlpha = 1;
  }
}

/* ------------------------------------------------------- drawings as SVG */

/**
 * The same drawing as an SVG string, for places with no canvas (the link
 * preview image is built on the server). It records every stroke and fill the
 * pen asks for. No paper tooth and no lettering, which the preview does
 * without. Everything goes down in the order it was made, on one sheet, so
 * paper covers the pencil behind it without needing an eraser.
 */
export function toSvg(draw: (pen: Pen) => void, vb: [number, number, number, number], size: [number, number]) {
  const defs: string[] = [];
  const mk = () => {
    const out: string[] = [];
    let d = "";
    const s: Surface = {
      globalAlpha: 1, lineWidth: 1, lineCap: "round", lineJoin: "round", strokeStyle: "#000", fillStyle: "#000",
      beginPath: () => void (d = ""),
      moveTo: (x, y) => void (d += `M${x.toFixed(1)} ${y.toFixed(1)}`),
      lineTo: (x, y) => void (d += `L${x.toFixed(1)} ${y.toFixed(1)}`),
      closePath: () => void (d += "Z"),
      stroke: () => void out.push(`<path d="${d}" fill="none" stroke="${s.strokeStyle}" stroke-width="${s.lineWidth.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${s.globalAlpha.toFixed(2)}"/>`),
      fill: () => void out.push(`<path d="${d}" fill="${s.fillStyle}" opacity="${s.globalAlpha.toFixed(2)}"/>`),
      save: () => {},
      restore: () => {},
      createLinearGradient: (x0, y0, x1, y1) => {
        const id = `g${defs.length}`;
        const stops: string[] = [];
        defs.push("");
        const i = defs.length - 1;
        const g = {
          addColorStop: (o: number, c: string) => {
            const m = c.match(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/);
            stops.push(m ? `<stop offset="${o}" stop-color="rgb(${m[1]},${m[2]},${m[3]})" stop-opacity="${m[4]}"/>` : `<stop offset="${o}" stop-color="${c}"/>`);
            defs[i] = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}">${stops.join("")}</linearGradient>`;
          },
          toString: () => `url(#${id})`,
        };
        return g;
      },
    };
    return { s, out };
  };
  const w = mk();
  Pen.run(draw, [w.s, w.s, w.s]);
  // rgba() fills are not understood everywhere SVG is; split them
  const fix = (p: string) =>
    p.replace(/(fill|stroke)="rgba\((\d+),(\d+),(\d+),([\d.]+)\)"/g, (_, k, r, g, b, a) => `${k}="rgb(${r},${g},${b})" ${k}-opacity="${a}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" width="${size[0]}" height="${size[1]}"><defs>${defs.join("")}</defs>${w.out.map(fix).join("")}</svg>`;
}
