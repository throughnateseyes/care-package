/**
 * EVERY DRAWING ON THE PAGE. Each one is a plain function that takes the pen
 * (marks.ts) and makes its marks in the order a hand would: paper first for
 * anything white, then the pencil, then the washes, then the pencil again for
 * the last accents. That order is also the order a drawing draws itself in.
 *
 * House rules, so a new drawing sits with the old ones:
 *   - ONE LIGHT, upper left. Shadows fall lower right; highlights are paper
 *     left bare, never white paint on top.
 *   - Whites are the paper. A white thing gets `pen.paper()` and a thin warm
 *     shadow wash (INK.shade), never a grey.
 *   - A wash is laid in pieces that leave gaps (a ribbon, a glint on glass),
 *     and it is allowed to miss its pencil line.
 *   - Coordinates are in the drawing's own units, roughly one CSS pixel at the
 *     size it is shown. Each drawing exports its box (`*_VB`) beside it.
 *   - No people. The chairs are empty because they are for the two of you.
 */

import { INK, box, curve, flip, oval, rng, shift, turn, type P, type Pen } from "./marks";

type VB = [number, number, number, number];
type Draw = (pen: Pen) => void;

const poly = { straight: true } as const;

/* ------------------------------------------------------------- the truck */

export const TRUCK_VB: VB = [-40, 0, 370, 190];

/** The delivery truck from the side, facing right, without its wheels or its
 *  rear door (those move, so they are their own drawings). */
export function truckBody(name: string, doorOpen: boolean): Draw {
  return (pen) => {
    const cargo = box(8, 16, 206, 122, 8);
    const cab: P[] = [[216, 150], [216, 150], [216, 57], [216, 57], [223, 50], [262, 50], [262, 50], [273, 55], [291, 89], [291, 89], [313, 95], [322, 106], [323, 122], [323, 150], [323, 150]];
    const glass: P[] = [[227, 61], [227, 61], [258, 61], [258, 61], [278, 90], [278, 90], [227, 90], [227, 90]];
    const arch = (cx: number, floor: number) => {
      const d = Math.asin((160 - floor) / 24) / (Math.PI * 2);
      return oval(cx, 160, 24, 24, 0.5 + d, 1 - d);
    };

    pen.paper(cargo, { raw: true });
    pen.paper(cab);

    // pencil: the two big shapes first, searched for, then what hangs off them
    pen.line(cargo, { closed: true, straight: true, twice: true });
    pen.line(cab, { closed: true, twice: true });
    pen.line([[15, 25], [208, 24]], { a: 0.4, w: 0.9 });

    // washes
    pen.wash([[11, 98], [212, 94], [212, 136], [11, 136]], INK.shade, { a: 0.2, ...poly });
    pen.wash([[10, 109], [213, 109], [213, 122], [10, 122]], INK.rose, { a: 0.72, miss: 0.8, ...poly });
    pen.wash(cab, INK.rose, { a: 0.66 });
    pen.wash([[217, 120], [322, 118], [322, 149], [217, 149]], INK.rose, { a: 0.3, ...poly });
    pen.wash([[13, 139], [216, 139], [216, 148], [13, 148]], INK.payne, { a: 0.78, miss: 0.6, ...poly });
    pen.wash(arch(72, 148), INK.payne, { a: 0.8, raw: true, miss: 0.5 });
    pen.wash(arch(264, 150), INK.payne, { a: 0.8, raw: true, miss: 0.5 });
    if (doorOpen) pen.wash([[9, 20], [17, 20], [17, 134], [9, 134]], INK.payne, { a: 0.85, miss: 0.4, ...poly });

    // the windscreen: two pieces of blue with a strip of paper left between
    pen.paper(glass);
    pen.wash([[228, 62], [245, 62], [234, 89], [228, 89]], INK.blue, { a: 0.6, miss: 0.6, ...poly });
    pen.wash([[251, 62], [258, 62], [277, 89], [240, 89]], INK.blue, { a: 0.7, miss: 0.6, ...poly });
    pen.line(glass, { closed: true });

    // the name, painted on the side
    pen.text(name, 111, 81, { italic: false, weight: 600, size: 31, color: INK.rose, fit: 168, a: 0.95 });

    // fittings
    pen.line([[224, 96], [224, 147]], { a: 0.5, w: 0.9 });
    pen.line([[232, 104], [243, 104]], { w: 1.8 });
    pen.paper(box(300, 141, 27, 10, 4), { raw: true });
    pen.wash(box(300, 141, 27, 10, 4), INK.shade, { a: 0.3, raw: true, miss: 0.5 });
    pen.line(box(300, 141, 27, 10, 4), { closed: true, straight: true });
    pen.dab(316, 108, 5, INK.butter, 0.9);
    pen.line(oval(316, 108, 5, 5.6), { closed: true, w: 1 });
    pen.wash([[2, 140], [14, 140], [14, 147], [2, 147]], INK.payne, { a: 0.6, miss: 0.4, ...poly });
    pen.line(arch(72, 148), { straight: true, w: 1 });
    pen.line(arch(264, 150), { straight: true, w: 1 });
    pen.line([[13, 148], [47, 148]], { w: 1 });
    pen.line([[97, 148], [216, 148]], { w: 1 });
  };
}

export const DOOR_VB: VB = [-32, 12, 44, 130];
export const truckDoor: Draw = (pen) => {
  const d = box(-30, 16, 38, 122, 4);
  pen.paper(d, { raw: true });
  pen.line(d, { closed: true, straight: true, twice: true });
  pen.wash(box(-27, 19, 32, 116, 3), INK.shade, { a: 0.24, raw: true });
  pen.line(box(-23, 27, 24, 100, 2), { closed: true, straight: true, a: 0.4, w: 0.9 });
  pen.line([[-25, 72], [-25, 84]], { w: 2 });
};

export const WHEEL_VB: VB = [-22, -22, 44, 44];
export const wheel: Draw = (pen) => {
  pen.wash(oval(0, 0, 19), INK.payne, { a: 0.9, raw: true, miss: 0.4 });
  pen.wash(oval(1.5, 1.5, 16), INK.payne, { a: 0.35, raw: true, miss: 0.4 });
  pen.paper(oval(0, 0, 9.5));
  pen.wash(oval(0.6, 0.6, 8.6), INK.shade, { a: 0.32, raw: true, miss: 0.3 });
  pen.line(oval(0, 0, 19), { closed: true, straight: true, w: 1.1 });
  pen.line(oval(0, 0, 9.5), { closed: true, straight: true, w: 1 });
  // three spokes, so the eye can see it turn
  for (const a of [0.08, 0.41, 0.75]) {
    const c = Math.cos(a * Math.PI * 2), s = Math.sin(a * Math.PI * 2);
    pen.line([[c * 3.4, s * 3.4], [c * 8.6, s * 8.6]], { w: 1, a: 0.6 });
  }
  pen.dab(0, 0, 3, INK.rose, 0.85);
};

/** The shadow a thing throws on the ground. */
export const LONG_SHADOW_VB: VB = [0, 0, 100, 6];
export const longShadow: Draw = (pen) => {
  pen.wash(oval(50, 3, 47, 2.3), INK.shade, { a: 0.32, raw: true, miss: 0.5 });
  pen.wash(oval(53, 3.3, 30, 1.5), INK.shade, { a: 0.22, raw: true, miss: 0.4 });
};
export const SHADOW_VB: VB = [0, 0, 100, 12];
export const groundShadow: Draw = (pen) => {
  pen.wash(oval(50, 6, 46, 4.4), INK.shade, { a: 0.36, raw: true, miss: 0.8 });
  pen.wash(oval(52, 6.6, 30, 2.8), INK.shade, { a: 0.3, raw: true, miss: 0.6 });
};

/** The road the truck drives on: a pencil line, a dashed one under it, and a
 *  little grass at the verge. `w` is how wide to draw it, in CSS pixels. */
export function road(w: number): Draw {
  return (pen) => {
    const r = rng(13);
    pen.line([[-10, 3], [w * 0.5, 3.6], [w + 10, 3]], { w: 1.1, a: 0.5 });
    for (let x = 8; x < w; x += 34) pen.line([[x, 11], [x + 14, 11.2]], { w: 1, a: 0.32, wobble: 0.3 });
    for (let i = 0; i < Math.round(w / 90); i++) {
      const x = r() * w;
      for (const d of [-3, 0, 3]) pen.line([[x + d * 0.4, 3], [x + d, -3 - r() * 3]], { color: INK.sage, w: 0.9, a: 0.6 });
    }
  };
}

/* --------------------------------------------------------------- the box */

export const BOX_VB: VB = [0, 0, 170, 170];
const BX = { l: 28, r: 142, t: 78, b: 160, r0: 77, r1: 93 };

/** The box, front on, without its lid. Open, tissue paper stands out of it. */
export function boxBody(open: boolean): Draw {
  return (pen) => {
    const { l, r, t, b, r0, r1 } = BX;
    const body: P[] = [[l, t], [r, t], ...oval(r - 4, b - 4, 4, 4, 0, 0.25, 3), ...oval(l + 4, b - 4, 4, 4, 0.25, 0.5, 3)];
    const tissue: P[] = [[l + 5, t + 2], [37, 60], [47, 69], [57, 56], [68, 68], [80, 55], [91, 67], [103, 56], [114, 68], [125, 58], [134, 66], [r - 5, t + 2]];
    if (open) {
      pen.paper([...tissue, [r - 5, t + 6], [l + 5, t + 6]], poly);
      pen.line(tissue, { straight: true, w: 1 });
      pen.wash([...tissue, [r - 5, t + 4], [l + 5, t + 4]], INK.blush, { a: 0.34, ...poly });
      pen.line([[57, 56], [60, 76]], { a: 0.35, w: 0.8 });
      pen.line([[103, 56], [99, 76]], { a: 0.35, w: 0.8 });
    }
    pen.paper(body, { raw: true });
    pen.line(body, { closed: true, straight: true, twice: true });
    pen.line([[r0, t + 1], [r0 - 0.5, b - 1]], { w: 1 });
    pen.line([[r1, t + 1], [r1 + 0.5, b - 1]], { w: 1 });
    // blue either side of the ribbon; the ribbon is the paper they leave
    pen.wash([[l, t], [r0, t], [r0, b], [l, b]], INK.blue, { a: 0.62, ...poly });
    pen.wash([[r1, t], [r, t], [r, b], [r1, b]], INK.blue, { a: 0.72, ...poly });
    pen.wash([[116, t], [r, t], [r, b], [112, b]], INK.blue, { a: 0.26, ...poly });
    pen.wash([[l, 146], [r0, 147], [r0, b], [l, b]], INK.blue, { a: 0.22, ...poly });
    pen.wash([[r0 + 1, t], [r1 - 1, t], [r1 - 1, b], [r0 + 1, b]], INK.butter, { a: 0.22, miss: 0.4, ...poly });
    pen.wash([[r1 - 5, t], [r1 - 1, t], [r1 - 1, b], [r1 - 5, b]], INK.ochre, { a: 0.2, miss: 0.3, ...poly });
    // the lid's shadow, while the lid is on
    if (!open) pen.wash([[l, t], [r, t], [r, t + 7], [l, t + 6]], INK.payne, { a: 0.26, miss: 0.5, ...poly });
    else pen.wash([[l + 2, t], [r - 2, t], [r - 2, t + 4], [l + 2, t + 4]], INK.payne, { a: 0.3, miss: 0.4, ...poly });
  };
}

/** The lid and its bow, in the body's frame so the two line up when stacked. */
export const boxLid: Draw = (pen) => {
  const { r0, r1 } = BX;
  const lid = box(21, 54, 128, 25, 3.5);
  const loop: P[] = [[84, 53], [72, 38], [54, 33], [45, 44], [54, 56], [72, 57]];
  const inner: P[] = [[78, 51], [69, 43], [58, 41], [54, 46], [62, 51]];
  const tail: P[] = [[80, 57], [80, 57], [70, 78], [70, 78], [77, 77], [79, 85], [79, 85], [88, 60], [88, 60]];
  const knot = box(79, 46, 12, 12, 4.5);

  pen.paper(lid, { raw: true });
  pen.line(lid, { closed: true, straight: true, twice: true });
  pen.wash([[21, 54], [r0, 54], [r0, 79], [21, 79]], INK.blue, { a: 0.5, ...poly });
  pen.wash([[r1, 54], [149, 54], [149, 79], [r1, 79]], INK.blue, { a: 0.6, ...poly });
  pen.wash([[21, 72], [149, 72], [149, 79], [21, 79]], INK.blue, { a: 0.24, miss: 0.5, ...poly });
  pen.wash([[r0 + 1, 54], [r1 - 1, 54], [r1 - 1, 79], [r0 + 1, 79]], INK.butter, { a: 0.22, miss: 0.4, ...poly });
  pen.line([[r0, 55], [r0, 78]], { w: 1 });
  pen.line([[r1, 55], [r1, 78]], { w: 1 });

  for (const side of [0, 1]) {
    const m = (pts: P[]) => (side ? flip(pts, 85) : pts);
    pen.paper(m(tail));
    pen.wash(m(tail), INK.butter, { a: 0.3, miss: 0.6 });
    pen.line(m(tail), { closed: true, w: 1.1 });
  }
  for (const side of [0, 1]) {
    const m = (pts: P[]) => (side ? flip(pts, 85) : pts);
    pen.paper(m(loop));
    pen.wash(m(loop), INK.butter, { a: 0.28, miss: 0.8 });
    pen.wash(m(inner), INK.ochre, { a: side ? 0.34 : 0.24, miss: 0.5 });
    pen.line(m(loop), { closed: true, twice: true });
    pen.line(m([[80, 52], [68, 46], [58, 47]]), { a: 0.5, w: 0.9 });
  }
  pen.paper(knot, { raw: true });
  pen.wash(knot, INK.butter, { a: 0.4, raw: true, miss: 0.4 });
  pen.line(knot, { closed: true, straight: true });
};

/** Lid on body: the closed box, for the link preview. */
export const boxClosed: Draw = (pen) => {
  boxBody(false)(pen);
  boxLid(pen);
};

/* ------------------------------------------------------------- the gifts */

export const GIFT_VB: VB = [0, 0, 120, 120];

/** A wax seal with a heart pressed into it. */
export function seal(pen: Pen, cx: number, cy: number, r: number) {
  const k = rng(41);
  const blob = oval(cx, cy, r, r, 0, 1, 11).slice(0, 11).map(([x, y]) => [cx + (x - cx) * (0.93 + k() * 0.14), cy + (y - cy) * (0.93 + k() * 0.14)] as P);
  pen.wash(blob, INK.wine, { a: 0.88, miss: r * 0.04 });
  pen.wash(shift(blob.map(([x, y]) => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.8] as P), r * 0.1, r * 0.1), INK.wine, { a: 0.4, miss: 0 });
  const h = r * 0.052;
  const heart: P[] = [[0, 6], [-7, -1], [-6, -6], [-2, -6.5], [0, -3], [2, -6.5], [6, -6], [7, -1]].map(([x, y]) => [cx + x * h * 1.05, cy + y * h * 1.05 + r * 0.04] as P);
  pen.line(heart, { closed: true, color: INK.blush, w: Math.max(0.8, r * 0.1), a: 0.85, wobble: 0.15 });
  pen.line(oval(cx, cy, r * 0.74, r * 0.74, 0.52, 0.72), { straight: true, color: INK.paper, a: 0.45, w: r * 0.09 });
}

/** Dinner: a cloche on a plate, a tag on its handle. */
export const giftDinner: Draw = (pen) => {
  const top: P[] = [[20, 92], [22, 70], [36, 49], [60, 40], [84, 49], [98, 70], [100, 92]];
  const dome: P[] = [...curve(top), ...oval(60, 92, 40, 5.5, 0, 0.5)];
  const plate = oval(60, 96, 51, 8.5);
  const knob = oval(60, 30, 6.5, 5.6);
  const tag = turn([[86, 13], [112, 13], [112, 31], [86, 31], [79, 22]], 12, 95, 22);

  pen.paper(plate, { raw: true });
  pen.paper(dome, { raw: true });
  pen.paper(knob, { raw: true });
  pen.line(plate, { closed: true, straight: true, twice: true });
  pen.line(top, { twice: true });
  pen.line(oval(60, 92, 40, 5.5, 0, 0.5), { straight: true });
  pen.line([[57, 40], [57, 35]], { w: 1 });
  pen.line([[63, 40], [63, 35]], { w: 1 });
  pen.line(knob, { closed: true, straight: true });

  pen.wash(oval(64, 99, 44, 5), INK.shade, { a: 0.28, raw: true });
  // silver: grey laid on the side away from the light, the near side left bare
  pen.wash([[52, 42], [60, 40], [84, 49], [98, 70], [100, 92], [80, 97], [56, 98], [44, 96], [42, 78], [45, 58]], INK.payne, { a: 0.22 });
  pen.wash([[74, 45], [84, 49], [98, 70], [100, 92], [86, 96], [74, 97], [80, 82], [81, 62]], INK.payne, { a: 0.26 });
  pen.wash(oval(61.5, 31, 4.6, 3.8), INK.payne, { a: 0.3, raw: true, miss: 0.3 });
  pen.line([[31, 84], [33, 68], [42, 54]], { a: 0.35, w: 0.9 });

  pen.line([[66, 29], [78, 22], [86, 21]], { w: 0.8, a: 0.7 });
  pen.paper(tag, poly);
  pen.wash(tag, INK.blush, { a: 0.55, miss: 0.6, ...poly });
  pen.line(tag, { closed: true, straight: true });
  pen.text("for 2", 97.5, 25, { size: 8.6, rotate: 12, color: INK.graphite });
};

function ticketPts(x: number, y: number, w: number, h: number, nx: number, r = 3.6): P[] {
  return [
    ...oval(x + 4, y + 4, 4, 4, 0.5, 0.75, 3),
    ...oval(x + nx, y, r, r, 0.5, 0, 5),
    ...oval(x + w - 4, y + 4, 4, 4, 0.75, 1, 3),
    ...oval(x + w - 4, y + h - 4, 4, 4, 0, 0.25, 3),
    ...oval(x + nx, y + h, r, r, 0, -0.5, 5),
    ...oval(x + 4, y + h - 4, 4, 4, 0.25, 0.5, 3),
  ];
}

/** Movie night: two tickets, one behind the other. */
export const giftTickets: Draw = (pen) => {
  const A = (pts: P[]) => turn(pts, -12, 60, 54);
  const B = (pts: P[]) => turn(pts, 7, 65, 74);
  const back = A(ticketPts(17, 32, 86, 42, 62));
  const front = B(ticketPts(21, 53, 88, 42, 26));

  pen.paper(back, { raw: true });
  pen.line(back, { closed: true, straight: true });
  pen.wash(A([[82, 33], [102, 33], [102, 73], [82, 73]]), INK.rose, { a: 0.55, ...poly });
  pen.wash(A([[18, 33], [76, 33], [76, 73], [18, 73]]), INK.blush, { a: 0.2, ...poly });
  for (let i = 0; i < 5; i++) pen.line(A([[79, 39 + i * 7], [79, 42.5 + i * 7]]), { w: 1, a: 0.6 });

  pen.paper(front, { raw: true });
  pen.line(front, { closed: true, straight: true, twice: true });
  pen.wash(B([[22, 54], [44, 54], [44, 94], [22, 94]]), INK.butter, { a: 0.7, ...poly });
  pen.wash(B([[50, 54], [108, 54], [108, 94], [50, 94]]), INK.butter, { a: 0.16, ...poly });
  for (let i = 0; i < 5; i++) pen.line(B([[47, 60 + i * 7], [47, 63.5 + i * 7]]), { w: 1, a: 0.6 });
  const star: P[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 2.6 : 6;
    return [34 + Math.cos(a) * rr, 74 + Math.sin(a) * rr] as P;
  });
  pen.line(B(star), { closed: true, straight: true, w: 1, wobble: 0.2 });
  const [tx, ty] = B([[78, 72]])[0];
  pen.text("admit", tx, ty, { size: 12.5, rotate: 7 });
  const [ux, uy] = B([[78, 86]])[0];
  pen.text("one", ux, uy, { size: 12.5, rotate: 7 });
};

/** A summer evening for the record sleeve: the sun going into the sea. `m`
 *  places the 100-unit square it is painted in. */
function evening(pen: Pen, m: (x: number, y: number) => P) {
  const M = (pts: P[]) => pts.map(([x, y]) => m(x, y));
  pen.wash(M([[2, 2], [98, 2], [98, 60], [2, 60]]), INK.butter, { a: 0.3, ...poly });
  pen.wash(M([[2, 30], [98, 34], [98, 61], [2, 61]]), INK.blush, { a: 0.42, ...poly });
  pen.wash(M(oval(60, 61, 19, 19, 0.5, 1)), INK.rose, { a: 0.8, raw: true, miss: 0.6 });
  pen.wash(M([[2, 61], [98, 61], [98, 98], [2, 98]]), INK.blue, { a: 0.6, ...poly });
  pen.wash(M([[2, 78], [98, 76], [98, 98], [2, 98]]), INK.blue, { a: 0.34, ...poly });
  // the sun's road on the water: paper showing through
  for (const [x0, x1, y] of [[50, 71, 66], [54, 67, 71], [56, 65, 76], [58, 63, 81]] as const) {
    pen.line(M([[x0, y], [x1, y + 0.4]]), { color: INK.paper, w: 1.5, a: 0.85, wobble: 0.3 });
  }
  pen.line(M([[74, 40], [78, 37], [81, 40], [84, 37], [88, 40]]), { w: 0.8, a: 0.6 });
}

/** The song: a record half out of its sleeve. */
export const giftRecord: Draw = (pen) => {
  const disc = oval(81, 61, 31);
  pen.wash(disc, "#35303a", { a: 0.92, raw: true, miss: 0.4 });
  pen.wash(oval(83, 63, 27), "#35303a", { a: 0.4, raw: true, miss: 0.3 });
  pen.line(disc, { closed: true, straight: true, w: 1 });
  for (const r of [26, 22, 18]) pen.line(oval(81, 61, r, r, -0.2, 0.22), { straight: true, color: INK.paper, a: 0.22, w: 0.7 });
  pen.paper(oval(81, 61, 10));
  pen.wash(oval(81, 61, 10), INK.rose, { a: 0.75, raw: true, miss: 0.3 });
  pen.dab(81, 61, 1.5, INK.graphite, 0.9);

  const S = (pts: P[]) => turn(pts, -3, 47, 61);
  const sq = S(box(13, 27, 68, 68, 1.5));
  pen.paper(sq, { raw: true });
  evening(pen, (x, y) => S([[13 + x * 0.68, 27 + y * 0.68]])[0]);
  pen.line(sq, { closed: true, straight: true, twice: true });
  pen.wash(S([[77, 28], [81, 28], [81, 94], [77, 94]]), INK.payne, { a: 0.22, miss: 0.3, ...poly });
};

/** The sleeve on its own, for the record's card. */
export const SLEEVE_VB: VB = [0, 0, 100, 100];
export function sleeve(title: string, artist: string): Draw {
  return (pen) => {
    pen.paper(box(1, 1, 98, 98, 1), { raw: true });
    evening(pen, (x, y) => [x, y]);
    pen.line(box(1.5, 1.5, 97, 97, 1), { closed: true, straight: true, w: 0.6 });
    pen.text(title, 8, 17, { italic: false, weight: 500, size: 10.5, align: "left", fit: 84, a: 0.92 });
    pen.text(artist, 8.2, 25.5, { size: 6.6, align: "left", fit: 84, a: 0.75 });
  };
}

/** The record itself, for the card: it is spun by CSS. */
export const VINYL_VB: VB = [-50, -50, 100, 100];
export const vinyl: Draw = (pen) => {
  pen.wash(oval(0, 0, 48), "#35303a", { a: 0.93, raw: true, miss: 0.3 });
  pen.wash(oval(2, 2, 43), "#35303a", { a: 0.4, raw: true, miss: 0.3 });
  pen.line(oval(0, 0, 48), { closed: true, straight: true, w: 1 });
  for (const r of [43, 39, 35, 31, 27, 23]) {
    pen.line(oval(0, 0, r, r, 0.56, 0.8), { straight: true, color: INK.paper, a: 0.2, w: 0.7 });
    pen.line(oval(0, 0, r, r, 0.08, 0.27), { straight: true, color: INK.paper, a: 0.12, w: 0.7 });
  }
  pen.paper(oval(0, 0, 16));
  pen.wash(oval(0, 0, 16), INK.rose, { a: 0.75, raw: true, miss: 0.4 });
  pen.line(oval(0, 0, 11.5), { closed: true, straight: true, color: INK.paper, a: 0.5, w: 0.7 });
  pen.line([[-6, -4], [6, -4]], { color: INK.paper, a: 0.6, w: 0.9 });
  pen.line([[-4, 5], [4, 5]], { color: INK.paper, a: 0.5, w: 0.9 });
  pen.dab(0, 0, 1.8, INK.graphite, 0.9);
};

/** The letter: an envelope from the back, sealed. */
export const giftEnvelope: Draw = (pen) => {
  const env = box(12, 37, 96, 61, 3);
  pen.paper(env, { raw: true });
  pen.line(env, { closed: true, straight: true, twice: true });
  pen.line([[14, 96], [51, 68]], { w: 0.9, a: 0.55 });
  pen.line([[106, 96], [69, 68]], { w: 0.9, a: 0.55 });
  pen.line([[13, 39], [36, 57], [60, 73], [84, 57], [107, 39]], { w: 1.2 });
  pen.wash([[14, 39], [106, 39], [60, 72]], INK.shade, { a: 0.2, ...poly });
  pen.wash([[14, 97], [60, 64], [106, 97]], INK.shade, { a: 0.12, ...poly });
  pen.wash([[18, 43], [38, 58], [60, 76], [82, 58], [102, 43], [60, 71]], INK.shade, { a: 0.26, miss: 0.5 });
  seal(pen, 60, 71, 10.5);
};

/** A tulip's cup, as an outline: centred on (x, y), `s` times life size,
 *  leaning `tilt` degrees. */
const cup = (x: number, y: number, s: number, tilt: number): P[] =>
  turn(([[-9, -2], [-10, -12], [-6, -18], [-2, -11], [0, -19], [2, -11], [6, -18], [10, -12], [9, -2], [5, 6], [0, 8], [-5, 6]] as P[]).map(([px, py]) => [x + px * s, y + py * s] as P), tilt, x, y);

/** One tulip bloom, painted. */
function tulip(pen: Pen, x: number, y: number, s: number, tilt: number, color: string) {
  const b = cup(x, y, s, tilt);
  pen.paper(b);
  pen.line(b, { closed: true, w: 1.1 });
  pen.wash(b, color, { a: 0.72, miss: 1 });
  pen.wash(cup(x + 1.5 * s, y + 2 * s, s * 0.62, tilt), color, { a: 0.4, miss: 0.6 });
  pen.line(turn([[x - 4 * s, y + 5 * s], [x - 5 * s, y - 7 * s], [x, y - 18 * s]], tilt, x, y), { w: 0.8, a: 0.5 });
  pen.line(turn([[x + 4 * s, y + 5 * s], [x + 5 * s, y - 7 * s], [x, y - 18 * s]], tilt, x, y), { w: 0.8, a: 0.5 });
}

/** Flowers: three tulips in paper, tied with twine. */
export const giftFlowers: Draw = (pen) => {
  const blooms: [number, number, number, number, string][] = [[42, 38, 1, -16, INK.blush], [80, 40, 1, 15, INK.butter], [61, 28, 1.12, 2, INK.rose]];
  const wrap: P[] = [[28, 60], [28, 60], [44, 68], [60, 64], [76, 68], [92, 60], [92, 60], [61, 114], [59, 114]];

  // stems and leaves first: the paper goes over them
  for (const [x, y, , tilt] of blooms) pen.line([[x, y + 6], [x + tilt * 0.2 + (60 - x) * 0.5, y + 30], [60, 84]], { color: INK.sage, w: 1.8, a: 0.9 });
  pen.wash([[50, 70], [40, 52], [30, 44], [36, 58], [46, 72]], INK.sage, { a: 0.6 });
  pen.wash([[70, 70], [82, 54], [94, 48], [86, 62], [74, 73]], INK.sage, { a: 0.7 });
  pen.line([[48, 71], [38, 54], [30, 44]], { color: INK.sage, w: 0.9, a: 0.8 });
  pen.line([[72, 71], [84, 56], [94, 48]], { color: INK.sage, w: 0.9, a: 0.8 });
  for (const [x, y, s, tilt, c] of blooms) tulip(pen, x, y, s, tilt, c);
  pen.paper(wrap);
  pen.line(wrap, { closed: true, twice: true });
  pen.wash(wrap, INK.ochre, { a: 0.22 });
  pen.wash([[60, 65], [76, 68], [92, 60], [61, 113]], INK.umber, { a: 0.16, ...poly });
  pen.wash([[35, 64], [60, 110], [67, 67], [52, 66]], INK.blush, { a: 0.42 });
  pen.line([[36, 64], [60, 110], [67, 67]], { w: 0.9, a: 0.6 });
  // twine
  pen.line([[48, 92], [60, 95], [72, 92]], { color: INK.umber, w: 1.5 });
  pen.line([[60, 95], [52, 88], [49, 94], [60, 95], [69, 88], [72, 95], [60, 95]], { color: INK.umber, w: 1.1 });
  pen.line([[60, 95], [55, 104]], { color: INK.umber, w: 1.1 });
  pen.line([[60, 95], [66, 105]], { color: INK.umber, w: 1.1 });
};

/* ------------------------------------------- the bouquet, in the round */

export const BOUQUET_VB: VB = [0, 0, 240, 318];

// Where each flower stands, as if looking down on the bunch: how far round
// (`a`, radians), how far out from the middle (`r`) and how high (`y`).
const BLOOMS: { a: number; r: number; y: number; s: number; c: string }[] = [
  { a: 0, r: 0, y: 62, s: 1.5, c: INK.rose },
  { a: 0.3, r: 30, y: 88, s: 1.32, c: INK.blush },
  { a: 2.4, r: 31, y: 94, s: 1.3, c: INK.butter },
  { a: 4.5, r: 29, y: 82, s: 1.34, c: INK.rose },
  { a: 1.35, r: 52, y: 120, s: 1.16, c: INK.butter },
  { a: 2.95, r: 54, y: 126, s: 1.14, c: INK.blush },
  { a: 4.1, r: 51, y: 116, s: 1.18, c: INK.blush },
  { a: 5.65, r: 53, y: 124, s: 1.14, c: INK.rose },
];
const LEAVES = [0.85, 2.0, 3.55, 5.0, 6.0];

/**
 * The bouquet as a thing with a back: seven tulips standing in a ring inside
 * a cone of paper, seen from `theta` radians round it. Turning `theta` turns
 * the bunch. Each flower is placed in the round, then drawn flat where it
 * lands, back ones first, so the near ones cover the far ones. A tulip looks
 * much the same from every side, which is what lets this work.
 *
 * Nothing here is a 3D engine: it is the same pen, asked for a new drawing at
 * each angle, the way an animator redraws a turning thing frame by frame.
 */
export function bouquet(theta: number): Draw {
  return (pen) => {
    const cx = 120, rimY = 180, rx = 58, ry = 11, tipY = 302;
    const rim = (phi: number): P => [cx + Math.sin(phi) * rx, rimY + Math.cos(phi) * ry];

    // the inside of the paper, behind everything
    pen.wash(oval(cx, rimY, rx, ry), INK.umber, { a: 0.3, raw: true, miss: 0.4 });
    pen.line(oval(cx, rimY, rx, ry, 0.5, 1), { straight: true, w: 1 });

    // everything that stands in the cone, far to near
    type Item = { z: number; draw: () => void };
    const items: Item[] = [];
    for (const b of BLOOMS) {
      const A = b.a + theta, z = Math.cos(A) * b.r, k = 1 + z / 420;
      const x = cx + Math.sin(A) * b.r * k, y = b.y + z * 0.1;
      const tilt = Math.sin(A) * b.r * 0.48;
      items.push({
        z,
        draw: () => {
          pen.line([[x, y + 6 * b.s], [x - Math.sin(A) * b.r * 0.2, y + 42], [cx + Math.sin(A) * b.r * 0.22, rimY + 4]], { color: INK.sage, w: 2, a: 0.9 });
          tulip(pen, x, y, b.s * k, tilt, b.c);
        },
      });
    }
    for (const a of LEAVES) {
      const A = a + theta, z = Math.cos(A) * 56, s = Math.sin(A);
      // a leaf is a blade: seen flat it is wide, seen edge on it is a line
      const wide = 2.5 + 7.5 * Math.abs(Math.cos(A));
      const base: P = [cx + s * 34, rimY + 2], mid: P = [cx + s * 58, 146 + z * 0.08], tip: P = [cx + s * 74, 108 + z * 0.1];
      items.push({
        z: z - 4,
        draw: () => {
          pen.wash([base, [mid[0] - wide, mid[1] + 3], tip, [mid[0] + wide, mid[1] - 3]], INK.sage, { a: 0.62, miss: 0.8 });
          pen.line([base, mid, tip], { color: INK.sage, w: 0.9, a: 0.8 });
        },
      });
    }
    items.sort((p, q) => p.z - q.z).forEach((i) => i.draw());

    // the paper, in front
    const frontRim = oval(cx, rimY, rx, ry, 0, 0.5);
    const cone: P[] = [...frontRim, [cx - 2, tipY], [cx + 2, tipY]];
    pen.paper(cone, { raw: true });
    pen.wash(cone, INK.ochre, { a: 0.2, raw: true, miss: 0.8 });
    pen.wash([[cx + 14, rimY + 10], rim(Math.PI / 2), [cx + 2, tipY], [cx, tipY]], INK.umber, { a: 0.16, ...poly });
    // two coloured sheets wrapped round it: they travel as it turns
    for (const [from, to, c, a] of [[0.15, 1.55, INK.blush, 0.46], [3.3, 4.45, INK.butter, 0.4]] as const) {
      const seen: P[] = [];
      for (let i = 0; i <= 14; i++) {
        const phi = theta + from + ((to - from) * i) / 14;
        if (Math.cos(phi) > 0) seen.push(rim(phi));
      }
      if (seen.length < 2) continue;
      pen.wash([...seen, [cx + 1, tipY], [cx - 1, tipY]], c, { a, raw: true, miss: 0.6 });
      pen.line([seen[0], [cx, tipY - 2]], { w: 0.9, a: 0.55 });
      pen.line([seen[seen.length - 1], [cx, tipY - 2]], { w: 0.9, a: 0.55 });
    }
    pen.line([rim(-Math.PI / 2), [cx - 1, tipY]], { twice: true });
    pen.line([rim(Math.PI / 2), [cx + 1, tipY]], { twice: true });
    pen.line(frontRim, { straight: true, w: 1.1 });

    // twine, twice round, and its bow going round with the rest
    const ty = 256, tr = rx * (1 - (ty - rimY) / (tipY - rimY));
    pen.line(oval(cx, ty, tr, 4.4, 0, 0.5), { straight: true, color: INK.umber, w: 1.5 });
    pen.line(oval(cx, ty + 4, tr - 2, 4, 0, 0.5), { straight: true, color: INK.umber, w: 1.3 });
    const B = theta + 0.85;
    if (Math.cos(B) > -0.15) {
      const bx = cx + Math.sin(B) * tr, by = ty + 2 + Math.cos(B) * 4.4, f = 0.35 + 0.65 * Math.max(0, Math.cos(B));
      pen.line([[bx, by], [bx - 13 * f, by - 9], [bx - 16 * f, by + 2], [bx, by], [bx + 13 * f, by - 9], [bx + 16 * f, by + 2], [bx, by]], { color: INK.umber, w: 1.2 });
      pen.line([[bx, by], [bx - 7 * f, by + 16]], { color: INK.umber, w: 1.2 });
      pen.line([[bx, by], [bx + 8 * f, by + 17]], { color: INK.umber, w: 1.2 });
    }
  };
}

/* ------------------------------------------------------- small and loose */

/** A branching sprig with small blossoms: the page's flourish. Rooted at the
 *  bottom middle of its box, growing up. */
export function sprig(seed: number, h: number, lean = 0): { draw: Draw; vb: VB } {
  const r = rng(seed * 977 + 5);
  const stems: P[][] = [];
  const buds: [number, number, number][] = [];
  const grow = (x: number, y: number, ang: number, len: number, depth: number) => {
    const bend = (r() - 0.5) * 0.5;
    const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
    stems.push([[x, y], [x + Math.sin(ang + bend) * len * 0.55, y - Math.cos(ang + bend) * len * 0.55], [x2, y2]]);
    if (depth === 0 || len < h * 0.12) {
      const n = 2 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * h * 0.06;
        buds.push([x2 + Math.cos(a) * d, y2 + Math.sin(a) * d * 0.8, h * (0.022 + r() * 0.016)]);
      }
      return;
    }
    const kids = 2 + (r() > 0.6 ? 1 : 0);
    for (let k = 0; k < kids; k++) grow(x2, y2, ang + (k / (kids - 1 || 1) - 0.5) * (0.9 + r() * 0.5), len * (0.55 + r() * 0.2), depth - 1);
  };
  grow(0, 0, lean, h * 0.45, 3);
  const xs = buds.map((b) => b[0]), ys = buds.map((b) => b[1]);
  const pad = h * 0.1;
  const x0 = Math.min(0, ...xs) - pad, x1 = Math.max(0, ...xs) + pad, y0 = Math.min(...ys) - pad;
  return {
    vb: [x0, y0, x1 - x0, 2 - y0],
    draw: (pen) => {
      for (const s of stems) pen.line(s, { color: INK.sage, w: Math.max(0.8, h * 0.012), a: 0.85, wobble: 0.3 });
      buds.forEach(([x, y, rad], i) => pen.dab(x, y, rad, i % 3 ? INK.blush : INK.rose, 0.75));
    },
  };
}

/** One fallen petal. Three seeds give three different petals. */
export const PETAL_VB: VB = [-7, -7, 14, 14];
export function petal(seed: number): Draw {
  return (pen) => {
    const r = rng(seed * 31 + 3);
    const lean = (r() - 0.5) * 50;
    const shape = turn([[0, 5.5], [-3.6, 1], [-3, -3.4], [0, -5.4], [3.2, -3], [3.8, 1.4]], lean);
    pen.wash(shape, seed % 3 === 0 ? INK.rose : INK.blush, { a: 0.62 + r() * 0.2, miss: 0.5 });
    pen.line(turn([[0, 4.6], [0.4, 0], [0, -3.6]], lean), { w: 0.6, a: 0.35 });
  };
}

/** A small heart, pencilled and filled in: the mark left on a gift once it
 *  has been opened. Drawn, like everything else, so it is not a badge. */
export const HEART_VB: VB = [-10, -10, 20, 20];
export const heartMark: Draw = (pen) => {
  const shape: P[] = [[0, 7.4], [-4.4, 3.6], [-7.6, -0.6], [-7.2, -4.8], [-4, -6.8], [-1.2, -5.4], [0, -3], [1.4, -5.6], [4.2, -6.8], [7.2, -4.6], [7.6, -0.4], [4.4, 3.8]];
  pen.wash(shape, INK.rose, { a: 0.8, miss: 0.35 });
  pen.line(shape, { closed: true, w: 0.9, a: 0.7, wobble: 0.25 });
};

/** A cloud: a pencilled edge, paper inside, a little blue under it. */
export const CLOUD_VB: VB = [0, 0, 200, 76];
export const cloud: Draw = (pen) => {
  const edge: P[] = [[14, 58], [10, 44], [28, 34], [44, 38], [52, 20], [78, 10], [102, 22], [112, 16], [136, 20], [146, 36], [170, 34], [188, 48], [184, 60], [150, 64], [100, 66], [50, 64]];
  pen.paper(edge);
  pen.wash([[26, 57], [60, 53], [120, 55], [176, 52], [178, 59], [150, 62], [100, 63], [50, 62]], INK.sky, { a: 0.45, miss: 0.5 });
  pen.line([...edge, edge[0], edge[1]], { w: 0.9, a: 0.4 });
};

/* ------------------------------------------------- the world around it */

/**
 * A town along a line: houses of a few kinds, a church, trees, lamp posts,
 * a washing line here and there, smoke from a chimney. Kept pale and small so
 * it stays in the distance. `skip` is a stretch of the line to leave empty
 * (the windmill stands there).
 */
function town(pen: Pen, w: number, base: number, u: number, seed: number, skip?: [number, number]) {
  const r = rng(seed);
  const roofs = [INK.rose, INK.ochre, INK.blue, INK.umber, INK.rose];
  const rect = (x: number, y: number, bw: number, bh: number): P[] => [[x, y], [x, y - bh], [x + bw, y - bh], [x + bw, y]];
  const win = (x: number, y: number, s: number) => pen.wash(rect(x, y, s, s * 1.2), INK.butter, { a: 0.88, miss: 0.15, ...poly });
  const thin = { straight: true, w: 0.8, a: 0.6, wobble: 0.3 } as const;
  const smoke = (x: number, y: number) => {
    for (let i = 0; i < 3; i++) pen.line(oval(x + i * 2.4 * u + (r() - 0.5) * 2, y - i * 5 * u, (1.6 + i * 0.8) * u), { closed: true, straight: true, w: 0.7, a: 0.4 - i * 0.08 });
  };
  const house = (x: number, bw: number, bh: number, rh: number, floors: number) => {
    const body = rect(x, base, bw, bh);
    const roof: P[] = [[x - 2 * u, base - bh], [x + bw / 2, base - bh - rh], [x + bw + 2 * u, base - bh]];
    const smoky = r() < 0.4;
    if (smoky) {
      const cx = x + bw * 0.7, c = rect(cx, base - bh - rh * 0.25, 3 * u, rh * 0.75 + 2 * u);
      pen.paper(c, poly);
      pen.wash(c, INK.umber, { a: 0.45, miss: 0.2, ...poly });
      if (r() < 0.6) smoke(cx + 1.5 * u, base - bh - rh - 5 * u);
    }
    pen.paper(body, poly);
    pen.paper(roof, poly);
    pen.wash(body, [INK.shade, INK.blush, INK.butter][Math.floor(r() * 3)], { a: 0.2, miss: 0.4, ...poly });
    pen.wash(roof, roofs[Math.floor(r() * roofs.length)], { a: 0.58, miss: 0.5, ...poly });
    pen.line(body, { closed: true, ...thin });
    pen.line(roof, { closed: true, ...thin });
    const s = Math.min(bw * 0.24, 4.4 * u);
    for (let f = 0; f < floors; f++) {
      const wy = base - bh + (bh / floors) * f + s * 1.6;
      win(x + bw * 0.16, wy, s);
      if (bw > 20 * u || f > 0) win(x + bw * 0.84 - s, wy, s);
    }
    const dx = bw > 20 * u ? x + bw * 0.5 - 1.6 * u : x + bw * 0.62;
    pen.wash(rect(dx, base, 3.2 * u, Math.min(bh * 0.55, 8 * u)), INK.umber, { a: 0.55, miss: 0.2, ...poly });
  };
  const church = (x: number) => {
    const tw = 7 * u, th = 27 * u, bw = 17 * u, bh = 13 * u;
    const tower = rect(x, base, tw, th), spire: P[] = [[x - 1.5 * u, base - th], [x + tw / 2, base - th - 13 * u], [x + tw + 1.5 * u, base - th]];
    const nave = rect(x + tw, base, bw, bh), roof: P[] = [[x + tw, base - bh], [x + tw + 2 * u, base - bh - 8 * u], [x + tw + bw, base - bh - 8 * u], [x + tw + bw + 2 * u, base - bh]];
    for (const sh of [nave, roof, tower, spire]) pen.paper(sh, poly);
    pen.wash(nave, INK.shade, { a: 0.18, miss: 0.3, ...poly });
    pen.wash(tower, INK.shade, { a: 0.24, miss: 0.3, ...poly });
    pen.wash(roof, INK.blue, { a: 0.6, miss: 0.4, ...poly });
    pen.wash(spire, INK.blue, { a: 0.7, miss: 0.3, ...poly });
    for (const sh of [nave, roof, tower, spire]) pen.line(sh, { closed: true, ...thin });
    pen.wash(oval(x + tw / 2, base - th * 0.72, 1.7 * u), INK.butter, { a: 0.9, raw: true, miss: 0.1 });
    pen.wash(rect(x + tw + bw * 0.42, base, 3.4 * u, 7.5 * u), INK.umber, { a: 0.55, miss: 0.2, ...poly });
    win(x + tw + bw * 0.14, base - bh * 0.3, 3 * u);
    win(x + tw + bw * 0.7, base - bh * 0.3, 3 * u);
    return tw + bw;
  };
  const tree = (x: number, tall: boolean) => {
    if (tall) {
      const th = (24 + r() * 10) * u;
      pen.wash(oval(x + 4 * u, base - th * 0.52, 4 * u, th * 0.5), INK.sage, { a: 0.52, raw: true, miss: 0.6 });
      pen.line([[x + 4 * u, base], [x + 4 * u, base - th * 0.3]], { color: INK.umber, w: 1, a: 0.6 });
      return 8 * u;
    }
    const th = (15 + r() * 10) * u, cr = (6 + r() * 3.5) * u;
    pen.line([[x + cr, base], [x + cr + (r() - 0.5) * 2, base - th + cr]], { color: INK.umber, w: 1.1, a: 0.7 });
    pen.wash(oval(x + cr, base - th, cr, cr * (0.9 + r() * 0.3)), INK.sage, { a: 0.52, raw: true, miss: 0.8 });
    pen.wash(oval(x + cr + cr * 0.25, base - th + cr * 0.25, cr * 0.6), INK.sage, { a: 0.3, raw: true, miss: 0.5 });
    return cr * 2;
  };

  let x = 4 + r() * 12;
  let last: { x0: number; x1: number; top: number } | null = null;
  let hadChurch = false;
  const line: [number, number][] = [];
  while (x < w - 8) {
    if (skip && x > skip[0] - 30 * u && x < skip[1]) {
      x = skip[1] + 4 * u;
      last = null;
      continue;
    }
    const k = r();
    const start = x;
    if (k < 0.07) {
      // a little open ground, with a bush or two in it
      const gap = (16 + r() * 30) * u;
      if (r() < 0.7) pen.wash(oval(x + gap * 0.5, base - 2.6 * u, 5.5 * u, 3.4 * u), INK.sage, { a: 0.45, raw: true, miss: 0.5 });
      x += gap;
      last = null;
    } else if (k < 0.62 || (k < 0.7 && hadChurch)) {
      const kind = r();
      const bw = (kind < 0.3 ? 12 + r() * 5 : kind < 0.55 ? 25 + r() * 9 : 15 + r() * 9) * u;
      const bh = (kind < 0.3 ? 22 + r() * 9 : kind < 0.55 ? 11 + r() * 4 : 11 + r() * 8) * u;
      const rh = (6 + r() * 5) * u;
      // a washing line from the neighbour, when the neighbour is close
      if (last && start - last.x1 > 5 * u && start - last.x1 < 22 * u && r() < 0.6) {
        const y0 = last.top + 5 * u, y1 = base - bh + 4 * u, mx = (last.x1 + start) / 2, my = Math.max(y0, y1) + 3 * u;
        pen.line([[last.x1, y0], [mx, my], [start, y1]], { w: 0.6, a: 0.55 });
        [INK.rose, INK.paper, INK.blue].forEach((c, i) => {
          const px = last!.x1 + ((start - last!.x1) * (i + 1)) / 4;
          const sh = rect(px - 1.4 * u, my + 3.4 * u - Math.abs(i - 1) * u, 2.8 * u, 3.6 * u);
          if (c === INK.paper) pen.paper(sh, poly);
          else pen.wash(sh, c, { a: 0.8, miss: 0.1, ...poly });
        });
      }
      house(x, bw, bh, rh, kind < 0.3 ? 2 : 1);
      last = { x0: x, x1: x + bw, top: base - bh };
      x += bw + (2 + r() * 7) * u;
      // a short run of fence, or flowers at the wall
      if (r() < 0.22) {
        const n = 3 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) pen.line([[x + i * 3 * u, base], [x + i * 3 * u, base - 5 * u]], { w: 0.8, a: 0.55 });
        pen.line([[x - u, base - 3.4 * u], [x + n * 3 * u, base - 3.4 * u]], { w: 0.7, a: 0.5 });
        x += n * 3 * u + 3 * u;
      } else if (r() < 0.3) pen.dab(x - 1.5 * u, base - 2 * u, 1.6 * u, r() < 0.5 ? INK.rose : INK.butter, 0.85);
    } else if (k < 0.7) {
      x += church(x) + (4 + r() * 6) * u;
      hadChurch = true;
      last = null;
    } else if (k < 0.93) {
      x += tree(x, r() < 0.3) + (1 + r() * 6) * u;
      last = null;
    } else {
      const th = 20 * u;
      pen.line([[x + 3, base], [x + 3, base - th]], { w: 0.9, a: 0.6 });
      pen.dab(x + 3, base - th - 2.2 * u, 2.6 * u, INK.butter, 0.9);
      x += 6 + (5 + r() * 8) * u;
    }
    if (line.length && start - line[line.length - 1][1] < 2) line[line.length - 1][1] = x;
    else line.push([start, x]);
  }
  for (const [a, b] of line) pen.line([[a - 4, base + 0.5], [Math.min(b, w + 10), base]], { w: 0.8, a: 0.4 });
}

/** Where the windmill stands, so the page can put turning sails on it. */
export function windmillSpot(w: number, h: number, scene: Scene) {
  if (scene === "seaside") return null;
  const m = Math.min(w, h), u = Math.max(0.85, Math.min(1.3, m / 420));
  const base = h * (scene === "meadow" ? 0.318 : scene === "dusk" ? 0.388 : 0.368);
  return { x: w * (w > h ? 0.8 : 0.9), base, u, top: base - 30 * u };
}

function windmill(pen: Pen, x: number, base: number, u: number) {
  const tower: P[] = [[x - 7 * u, base], [x - 4.4 * u, base - 28 * u], [x + 4.4 * u, base - 28 * u], [x + 7 * u, base]];
  const cap: P[] = [[x - 5.4 * u, base - 28 * u], [x, base - 35 * u], [x + 5.4 * u, base - 28 * u]];
  pen.paper(tower, poly);
  pen.paper(cap, poly);
  pen.wash(tower, INK.shade, { a: 0.26, miss: 0.3, ...poly });
  pen.wash(cap, INK.rose, { a: 0.65, miss: 0.3, ...poly });
  pen.line(tower, { closed: true, straight: true, w: 0.8, a: 0.65, wobble: 0.3 });
  pen.line(cap, { closed: true, straight: true, w: 0.8, a: 0.65, wobble: 0.3 });
  pen.wash([[x - 1.7 * u, base], [x - 1.7 * u, base - 7 * u], [x + 1.7 * u, base - 7 * u], [x + 1.7 * u, base]], INK.umber, { a: 0.55, miss: 0.2, ...poly });
  pen.wash(oval(x, base - 17 * u, 1.6 * u), INK.butter, { a: 0.9, raw: true, miss: 0.1 });
  pen.line([[x - 12 * u, base + 0.5], [x + 12 * u, base]], { w: 0.8, a: 0.4 });
}

/** The windmill's sails, on their own so they can turn. */
export const SAILS_VB: VB = [-24, -24, 48, 48];
export const sails: Draw = (pen) => {
  for (let i = 0; i < 4; i++) {
    const T = (pts: P[]) => turn(pts, i * 90 + 18, 0, 0);
    const blade = T([[1.2, -4], [6.4, -5], [6.4, -22], [1.2, -22]]);
    pen.paper(blade, poly);
    pen.wash(blade, INK.shade, { a: 0.2, miss: 0.2, ...poly });
    pen.line(blade, { closed: true, straight: true, w: 0.7, a: 0.7, wobble: 0.2 });
    pen.line(T([[0, 0], [0, -22]]), { w: 1, a: 0.8, wobble: 0.2 });
    for (const y of [-9, -13.5, -18]) pen.line(T([[1.2, y], [6.4, y]]), { w: 0.6, a: 0.45, wobble: 0.1 });
  }
  pen.dab(0, 0, 2, INK.umber, 0.9);
};

/** Low far hills behind the town, to give it somewhere to sit. */
function hills(pen: Pen, w: number, base: number, u: number, seed: number, color: string) {
  const r = rng(seed);
  for (const [amp, a] of [[30, 0.16], [17, 0.2]] as const) {
    const n = Math.max(5, Math.round(w / 130));
    const top: P[] = Array.from({ length: n + 1 }, (_, i) => [-20 + ((w + 40) * i) / n, base - (5 + r() * amp) * u] as P);
    pen.wash([...top, [w + 20, base + 1], [-20, base + 1]], color, { a, miss: 0 });
  }
}

/** A bough of blossom coming in from the top left corner: where the petals
 *  falling down the page are falling from. */
function bough(pen: Pen, u: number, reach: number) {
  const r = rng(77);
  const main: P[] = [[-12, 26 * u], [reach * 0.3, 20 * u], [reach * 0.62, 34 * u], [reach, 30 * u]];
  pen.line(main.slice(0, 3), { color: INK.umber, w: 3.4 * u, a: 0.75 });
  pen.line(main.slice(1), { color: INK.umber, w: 1.8 * u, a: 0.75 });
  const twigs: P[][] = [
    [[reach * 0.2, 22 * u], [reach * 0.3, 44 * u], [reach * 0.26, 62 * u]],
    [[reach * 0.48, 27 * u], [reach * 0.58, 10 * u], [reach * 0.74, 6 * u]],
    [[reach * 0.68, 34 * u], [reach * 0.78, 52 * u]],
    [[reach * 0.08, 24 * u], [reach * 0.12, 8 * u]],
  ];
  for (const t of twigs) pen.line(t, { color: INK.umber, w: 1.2 * u, a: 0.7 });
  const pts = [...curve(main, false, 7), ...twigs.flatMap((t) => curve(t, false, 7))];
  for (const [x, y] of pts) {
    if (r() < 0.2) {
      const a = r() * 6.3, l = (7 + r() * 5) * u;
      pen.wash([[x, y], [x + Math.cos(a) * l * 0.5 - Math.sin(a) * 2.4 * u, y + Math.sin(a) * l * 0.5 + Math.cos(a) * 2.4 * u], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.cos(a) * l * 0.5 + Math.sin(a) * 2.4 * u, y + Math.sin(a) * l * 0.5 - Math.cos(a) * 2.4 * u]], INK.sage, { a: 0.6, miss: 0.3 });
    }
    if (r() < 0.62) {
      const bx = x + (r() - 0.5) * 12 * u, by = y + (r() - 0.5) * 12 * u, s = (2.2 + r() * 1.4) * u, a0 = r() * 6.3;
      for (let i = 0; i < 5; i++) pen.wash(oval(bx + Math.cos(a0 + i * 1.257) * s, by + Math.sin(a0 + i * 1.257) * s, s * 0.82), r() < 0.25 ? INK.rose : INK.blush, { a: 0.7, raw: true, miss: 0.3 });
      pen.dab(bx, by, s * 0.5, INK.ochre, 0.9);
    }
  }
}

/** One bottom corner of the page, grown over: a run of picket fence, bushes
 *  behind it, a few flowers in front. It thins out toward the middle, which
 *  stays bare. `reach` is how far in it grows, in the same small units as
 *  everything else here (multiply by `u` for pixels). `m` mirrors it for the
 *  right-hand corner. */
function garden(pen: Pen, base: number, u: number, reach: number, seed: number, m: (x: number) => number) {
  const r = rng(seed);
  const M = (pts: P[]): P[] => pts.map(([x, y]) => [m(x), y]);
  for (const [bx, br] of [[10, 30], [46, 24], [84, 18], [reach * 0.72, 12]] as const) {
    const x = bx * u, rad = br * u;
    pen.wash(M(oval(x, base - rad * 0.55, rad, rad * 0.78)), INK.sage, { a: 0.5, raw: true, miss: 1 });
    pen.wash(M(oval(x + rad * 0.2, base - rad * 0.35, rad * 0.62, rad * 0.5)), INK.sage, { a: 0.3, raw: true, miss: 0.6 });
    for (let i = 0; i < 4; i++) {
      const fx = x + (r() - 0.5) * rad * 1.5, fy = base - rad * (0.35 + r() * 0.8);
      pen.dab(m(fx), fy, (2.2 + r() * 1.6) * u, [INK.rose, INK.butter, INK.blush][i % 3], 0.9);
    }
  }
  const posts = Math.floor((reach * 0.86) / 10);
  for (const y of [base - 7 * u, base - 15 * u]) pen.line(M([[-6, y], [posts * 10 * u + 2 * u, y + (r() - 0.5)]]), { w: 0.9, a: 0.6 });
  for (let i = 0; i < posts; i++) {
    const x = 4 * u + i * 10 * u, t = base - 21 * u;
    const post: P[] = M([[x, base + 2], [x, t + 3 * u], [x + 2.6 * u, t], [x + 5.2 * u, t + 3 * u], [x + 5.2 * u, base + 2]]);
    pen.paper(post, poly);
    pen.wash(post, INK.shade, { a: 0.14, miss: 0.2, ...poly });
    pen.line(post, { straight: true, w: 0.8, a: 0.6, wobble: 0.25 });
  }
  for (let i = 0; i < 5; i++) {
    const x = (16 + r() * reach * 0.8) * u, top = base - (22 + r() * 16) * u;
    pen.line(M([[x, base + 2], [x + (r() - 0.5) * 6, top]]), { color: INK.sage, w: 1.2, a: 0.85 });
    tulip(pen, m(x + (r() - 0.5) * 3), top, 0.42 * u, (r() - 0.5) * 30, [INK.rose, INK.butter, INK.blush][i % 3]);
  }
  for (let i = 0; i < 9; i++) {
    const gx = r() * reach * 1.1 * u;
    for (const d of [-4, 0, 4]) pen.line(M([[gx + d * 0.4, base + 2], [gx + d, base - (6 + r() * 6) * u]]), { color: INK.sage, w: 1, a: 0.7 });
  }
}

/** A big tree at the meadow's left edge, a swing hanging from it. */
function oak(pen: Pen, x: number, base: number, u: number) {
  pen.wash([[x - 5 * u, base + 3], [x - 3 * u, base - 46 * u], [x + 4 * u, base - 46 * u], [x + 6 * u, base + 3]], INK.umber, { a: 0.6 });
  pen.line([[x + 2 * u, base - 40 * u], [x + 22 * u, base - 52 * u], [x + 40 * u, base - 50 * u]], { color: INK.umber, w: 2.4 * u, a: 0.7 });
  for (const [dx, dy, rad] of [[-8, -64, 26], [14, -78, 24], [34, -62, 22], [6, -52, 20], [-22, -48, 16]] as const) {
    pen.wash(oval(x + dx * u, base + dy * u, rad * u, rad * 0.86 * u), INK.sage, { a: 0.5, raw: true, miss: 1.2 });
    pen.wash(oval(x + (dx + 5) * u, base + (dy + 5) * u, rad * 0.6 * u), INK.sage, { a: 0.28, raw: true, miss: 0.8 });
  }
  // the swing
  pen.line([[x + 27 * u, base - 50 * u], [x + 26 * u, base - 15 * u]], { w: 0.8, a: 0.7 });
  pen.line([[x + 37 * u, base - 50 * u], [x + 38 * u, base - 15 * u]], { w: 0.8, a: 0.7 });
  pen.wash([[x + 24 * u, base - 15 * u], [x + 40 * u, base - 15 * u], [x + 40 * u, base - 12 * u], [x + 24 * u, base - 12 * u]], INK.rose, { a: 0.8, miss: 0.2, ...poly });
}

/** The seaside's two corners: a beach umbrella and a towel, a sandcastle,
 *  and what the tide left. */
function beach(pen: Pen, w: number, h: number, u: number) {
  const r = rng(31);
  // umbrella, bottom left
  const ux = 46 * u, uy = h - 96 * u;
  pen.line([[ux + 4 * u, uy], [ux - 6 * u, h - 14 * u]], { w: 1.4, a: 0.8 });
  const rim = oval(ux, uy + 6 * u, 44 * u, 30 * u, 0.5, 1);
  pen.paper([...rim, [ux + 44 * u, uy + 8 * u], [ux - 44 * u, uy + 8 * u]], { raw: true });
  for (let i = 0; i < 6; i++) {
    const a = rim[Math.round((i * (rim.length - 1)) / 6)], b = rim[Math.round(((i + 1) * (rim.length - 1)) / 6)];
    const wedge: P[] = [[ux, uy - 22 * u], a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 5 * u], b];
    if (i % 2 === 0) pen.wash(wedge, INK.rose, { a: 0.72, miss: 0.4 });
    pen.line([[ux, uy - 22 * u], a], { w: 0.7, a: 0.5 });
  }
  pen.line(rim, { straight: true, w: 1, a: 0.75 });
  pen.wash([[ux + 22 * u, h - 26 * u], [ux + 78 * u, h - 30 * u], [ux + 84 * u, h - 14 * u], [ux + 26 * u, h - 9 * u]], INK.blue, { a: 0.6 });
  pen.line([[ux + 36 * u, h - 27 * u], [ux + 40 * u, h - 11 * u]], { color: INK.paper, w: 2.4, a: 0.8 });
  pen.line([[ux + 56 * u, h - 29 * u], [ux + 60 * u, h - 12 * u]], { color: INK.paper, w: 2.4, a: 0.8 });
  // sandcastle, bottom right
  const cx = w - 62 * u, cy = h - 12 * u;
  const tower = (x: number, tw: number, th: number) => {
    const t: P[] = [[x, cy], [x, cy - th], [x + tw * 0.25, cy - th], [x + tw * 0.25, cy - th - 3 * u], [x + tw * 0.5, cy - th - 3 * u], [x + tw * 0.5, cy - th], [x + tw * 0.75, cy - th], [x + tw * 0.75, cy - th - 3 * u], [x + tw, cy - th - 3 * u], [x + tw, cy]];
    pen.paper(t, poly);
    pen.wash(t, INK.ochre, { a: 0.42, miss: 0.4, ...poly });
    pen.line(t, { straight: true, w: 0.8, a: 0.6, wobble: 0.3 });
  };
  tower(cx - 26 * u, 16 * u, 22 * u);
  tower(cx + 14 * u, 16 * u, 22 * u);
  tower(cx - 8 * u, 20 * u, 34 * u);
  pen.wash([[cx - 1.6 * u, cy], [cx - 1.6 * u, cy - 11 * u], [cx + 5.6 * u, cy - 11 * u], [cx + 5.6 * u, cy]], INK.umber, { a: 0.5, miss: 0.2, ...poly });
  pen.line([[cx + 2 * u, cy - 37 * u], [cx + 2 * u, cy - 52 * u]], { w: 0.9, a: 0.8 });
  pen.wash([[cx + 2 * u, cy - 52 * u], [cx + 13 * u, cy - 48.5 * u], [cx + 2 * u, cy - 45 * u]], INK.rose, { a: 0.85, miss: 0.2, ...poly });
  pen.wash(oval(cx, cy + 2, 40 * u, 5 * u), INK.ochre, { a: 0.25, raw: true, miss: 0.6 });
  // shells and a starfish
  for (let i = 0; i < 7; i++) {
    const x = (i % 2 ? w - (110 + r() * 90) * u : (110 + r() * 80) * u), y = h - (10 + r() * 34) * u;
    pen.dab(x, y, (2.4 + r() * 1.8) * u, [INK.blush, INK.paper, INK.butter][i % 3], 0.9);
    pen.line(oval(x, y, 2 * u, 2 * u, 0.5, 1.1), { straight: true, w: 0.6, a: 0.5 });
  }
  const sx = w - 150 * u, sy = h - 22 * u;
  const star: P[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - 1.4, rr = (i % 2 ? 3 : 7.5) * u;
    return [sx + Math.cos(a) * rr, sy + Math.sin(a) * rr] as P;
  });
  pen.wash(star, INK.rose, { a: 0.75, miss: 0.3 });
  pen.line(star, { closed: true, w: 0.7, a: 0.6 });
}

/** A lighthouse on a rock: the seaside's one building. */
function lighthouse(pen: Pen, x: number, base: number, u: number) {
  const h = 46 * u, b = 7 * u, t = 4.4 * u;
  pen.wash([[x - 16 * u, base + 3], [x - 9 * u, base - 5 * u], [x + 2 * u, base - 8 * u], [x + 12 * u, base - 4 * u], [x + 17 * u, base + 3]], INK.umber, { a: 0.5 });
  const tower: P[] = [[x - b, base - 5 * u], [x - t, base - h], [x + t, base - h], [x + b, base - 5 * u]];
  pen.paper(tower, poly);
  for (const [f0, f1] of [[0.08, 0.3], [0.52, 0.74]]) {
    const y0 = base - 5 * u - (h - 5 * u) * f0, y1 = base - 5 * u - (h - 5 * u) * f1;
    const w0 = b - (b - t) * f0, w1 = b - (b - t) * f1;
    pen.wash([[x - w0, y0], [x - w1, y1], [x + w1, y1], [x + w0, y0]], INK.rose, { a: 0.75, miss: 0.2, ...poly });
  }
  pen.line(tower, { closed: true, straight: true, w: 0.9, a: 0.7, wobble: 0.3 });
  const lamp: P[] = [[x - t * 0.8, base - h], [x - t * 0.8, base - h - 6 * u], [x + t * 0.8, base - h - 6 * u], [x + t * 0.8, base - h]];
  pen.paper(lamp, poly);
  pen.wash(lamp, INK.butter, { a: 0.9, miss: 0.2, ...poly });
  pen.line(lamp, { closed: true, straight: true, w: 0.8, a: 0.7 });
  pen.wash([[x - t * 1.1, base - h - 6 * u], [x, base - h - 11 * u], [x + t * 1.1, base - h - 6 * u]], INK.payne, { a: 0.7, miss: 0.2, ...poly });
}

/** A hot-air balloon, far off. */
export const BALLOON_VB: VB = [0, 0, 60, 90];
export const balloon: Draw = (pen) => {
  const bag: P[] = [[30, 4], [46, 9], [55, 26], [50, 44], [38, 60], [22, 60], [10, 44], [5, 26], [14, 9]];
  pen.paper(bag);
  pen.line(bag, { closed: true, twice: true, w: 1.1 });
  // gores: rose, butter, rose, with paper showing between them
  pen.wash([[14, 9], [22, 5], [17, 30], [24, 59], [22, 60], [10, 44], [5, 26]], INK.rose, { a: 0.7 });
  pen.wash([[27, 4], [34, 4], [38, 30], [34, 59], [27, 59], [23, 30]], INK.butter, { a: 0.75 });
  pen.wash([[39, 5], [46, 9], [55, 26], [50, 44], [38, 60], [37, 59], [44, 30]], INK.rose, { a: 0.8 });
  pen.line([[22, 5], [17, 30], [24, 59]], { w: 0.8, a: 0.5 });
  pen.line([[38, 5], [44, 30], [37, 59]], { w: 0.8, a: 0.5 });
  pen.line([[23, 60], [25, 72]], { w: 0.8, a: 0.7 });
  pen.line([[37, 60], [35, 72]], { w: 0.8, a: 0.7 });
  const basket = box(23.5, 72, 13, 10, 2);
  pen.paper(basket, { raw: true });
  pen.wash(basket, INK.umber, { a: 0.6, raw: true, miss: 0.3 });
  pen.line(basket, { closed: true, straight: true, w: 1 });
};

/** A small blue bird. `pose` is how its wing is held: folded when it sits,
 *  up or down when it flies (the two are swapped quickly, and that is a flap). */
export const BIRD_VB: VB = [0, 0, 36, 30];
export function bird(pose: "sit" | "up" | "down"): Draw {
  return (pen) => {
    const body: P[] = [[8, 15], [10.5, 9.5], [17, 8], [25, 10.5], [28, 16], [24, 22], [15, 23], [9.5, 20]];
    const tail: P[] = [[26, 14], [34.5, 11], [34, 16.5], [27.5, 18.5]];
    const wing: P[] = pose === "sit" ? [[14, 13.5], [23, 12], [28, 17.5], [19, 19.5]] : pose === "up" ? [[14, 12], [19, 1], [26, 3.5], [22, 13]] : [[14, 15], [20, 27], [26.5, 24], [23, 15]];
    pen.wash(tail, INK.blue, { a: 0.8, miss: 0.3 });
    pen.line(tail, { closed: true, w: 0.9 });
    if (pose === "up") {
      pen.wash(wing, INK.blue, { a: 0.9, miss: 0.3 });
      pen.line(wing, { closed: true, w: 0.9 });
    }
    pen.paper(body);
    pen.line(body, { closed: true, w: 1 });
    pen.wash(body, INK.blue, { a: 0.62, miss: 0.5 });
    pen.wash([[9.5, 18], [14, 20], [22, 20.5], [24, 22], [15, 23], [9.5, 20.5]], INK.butter, { a: 0.8, miss: 0.3 });
    if (pose !== "up") {
      pen.wash(wing, INK.blue, { a: 0.75, miss: 0.3 });
      pen.line(wing, { closed: true, w: 0.9 });
    }
    pen.wash([[8.4, 13.2], [3, 15], [8.6, 16.6]], INK.ochre, { a: 0.95, miss: 0.1, ...poly });
    pen.line([[8.4, 13.2], [3, 15], [8.6, 16.6]], { straight: true, w: 0.8 });
    pen.dab(12.4, 12.6, 1, INK.graphite, 0.95);
    if (pose === "sit") {
      pen.line([[15.5, 23], [15, 27.5]], { w: 0.9 });
      pen.line([[19.5, 23], [20, 27.5]], { w: 0.9 });
    }
  };
}

/** A folded paper plane. */
export const PLANE_VB: VB = [0, 0, 46, 28];
export const paperPlane: Draw = (pen) => {
  const top: P[] = [[44, 12], [2, 3], [14, 14]];
  const under: P[] = [[44, 12], [14, 14], [10, 25]];
  const keel: P[] = [[14, 14], [10, 25], [18, 18]];
  pen.paper(top, poly);
  pen.paper(under, poly);
  pen.wash(under, INK.shade, { a: 0.32, miss: 0.3, ...poly });
  pen.wash(keel, INK.shade, { a: 0.4, miss: 0.2, ...poly });
  pen.line(top, { closed: true, straight: true, w: 1 });
  pen.line(under, { closed: true, straight: true, w: 1 });
  pen.line([[14, 14], [18, 18]], { w: 0.8, a: 0.6 });
};

/** A butterfly, wings open. CSS narrows it and widens it, and that is a flap. */
export const BUTTERFLY_VB: VB = [0, 0, 26, 22];
export function butterfly(color: string): Draw {
  return (pen) => {
    for (const side of [0, 1]) {
      const m = (pts: P[]) => (side ? flip(pts, 13) : pts);
      const upper = m([[12.4, 10], [9, 3], [3, 1.5], [1.5, 8], [6, 12]]);
      const lower = m([[12.4, 11], [6, 12.5], [3.5, 17], [7.5, 20], [11.5, 16]]);
      pen.wash(upper, color, { a: 0.8, miss: 0.4 });
      pen.wash(lower, color, { a: 0.55, miss: 0.4 });
      pen.line(upper, { closed: true, w: 0.7, a: 0.7 });
      pen.line(lower, { closed: true, w: 0.7, a: 0.7 });
    }
    pen.line([[13, 6.5], [13, 16.5]], { w: 1.4 });
    pen.line([[13, 7], [10.5, 3]], { w: 0.6, a: 0.7 });
    pen.line([[13, 7], [15.5, 3]], { w: 0.6, a: 0.7 });
  };
}

/** A firefly: a point of paper in a small warm glow. */
export const FIREFLY_VB: VB = [-10, -10, 20, 20];
export const firefly: Draw = (pen) => {
  for (const [rad, a] of [[9, 0.12], [6.5, 0.16], [4.2, 0.22], [2.6, 0.4]] as const) pen.wash(oval(0, 0, rad), "#ffd978", { a, raw: true, flat: true, miss: 0 });
  pen.paper(oval(0, 0, 1.3));
};

/** A gull far off: two pencil strokes. Up and down are the two halves of a flap. */
export const GULL_VB: VB = [0, 0, 30, 14];
export function gull(pose: "up" | "down"): Draw {
  return (pen) => pen.line(pose === "up" ? [[1, 9], [8, 3], [15, 8.5], [22, 3], [29, 9]] : [[1, 5.5], [8, 8.5], [15, 7.5], [22, 8.5], [29, 5.5]], { w: 1.1, a: 0.7 });
}

/** A little sailing boat. */
export const BOAT_VB: VB = [0, 0, 44, 46];
export const sailboat: Draw = (pen) => {
  const sail: P[] = [[22, 3], [36, 31], [22, 31]];
  const jib: P[] = [[20, 8], [9, 31], [20, 31]];
  pen.paper(sail, poly);
  pen.paper(jib, poly);
  pen.wash(sail, INK.shade, { a: 0.14, miss: 0.3, ...poly });
  pen.line(sail, { closed: true, straight: true, w: 0.9 });
  pen.line(jib, { closed: true, straight: true, w: 0.9 });
  pen.wash([[7, 32.5], [38, 32.5], [33, 39], [12, 39]], INK.rose, { a: 0.85, miss: 0.3, ...poly });
  pen.line([[7, 32.5], [38, 32.5], [33, 39], [12, 39]], { closed: true, straight: true, w: 0.9 });
  pen.line([[10, 42], [34, 42.4]], { color: INK.paper, w: 1.4, a: 0.8 });
};

/** A shooting star: a short streak that draws itself. */
export const STAR_VB: VB = [0, 0, 130, 46];
export const shootingStar: Draw = (pen) => {
  pen.line([[126, 4], [70, 21], [10, 40]], { color: INK.paper, w: 2.2, a: 0.95, wobble: 0.3 });
  pen.line([[120, 9], [70, 23]], { color: "#ffe9ad", w: 1.2, a: 0.8, wobble: 0.3 });
  pen.dab(10, 40, 3.2, "#ffe9ad", 0.95);
  pen.paper(oval(10, 40, 1.6));
};

/* -------------------------------------------------- what the title sits on */

export type TitleStyle = "bare" | "ribbon" | "tag" | "cloud";
export const TITLE_STYLES: TitleStyle[] = ["bare", "ribbon", "tag", "cloud"];

/**
 * The thing behind the title, so the words are never lost against the sky.
 * Drawn to the size the words turn out to be (`w` by `h`, CSS pixels).
 *
 *   bare    the sky is simply not painted there: a patch of paper left dry
 *   ribbon  a ribbon with two tails
 *   tag     a gift tag on a string, the kind tied to a present
 *   cloud   a cloud
 */
export function titlePlate(kind: TitleStyle, w: number, h: number, scene: Scene): Draw {
  return (pen) => {
    const k = rng(5);
    const skyEdge = scene === "dusk" ? "#9a86c4" : "#8fa9d6";
    if (kind === "bare") {
      const rad = Math.min((h - 8) / 2, 64);
      const pts = box(5, 5, w - 10, h - 10, rad).map(([x, y]) => [x + (k() - 0.5) * 7, y + (k() - 0.5) * 7] as P);
      pen.paper(pts);
      pen.line(pts, { closed: true, color: skyEdge, a: 0.34, w: 1.2, wobble: 1.6 });
      return;
    }
    if (kind === "ribbon") {
      const tw = Math.min(42, w * 0.11), x0 = tw * 0.8, x1 = w - tw * 0.8, y0 = 3, y1 = h - 13;
      for (const side of [0, 1]) {
        const m = (pts: P[]) => (side ? flip(pts, w / 2) : pts);
        const tail = m([[x0 + 12, y0 + 10], [2, y0 + 12], [tw * 0.42, (y0 + y1) / 2 + 9], [2, y1 + 10], [x0 + 12, y1 + 8]]);
        pen.paper(tail, poly);
        pen.wash(tail, INK.rose, { a: 0.62, miss: 0.6, ...poly });
        pen.line(tail, { closed: true, straight: true, w: 1.1 });
      }
      for (const side of [0, 1]) {
        const m = (pts: P[]) => (side ? flip(pts, w / 2) : pts);
        pen.wash(m([[x0, y1], [x0 + 12, y1 + 8], [x0 + 12, y1]]), INK.wine, { a: 0.6, miss: 0.2, ...poly });
      }
      const band: P[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      pen.paper(band, poly);
      pen.wash(band, INK.blush, { a: 0.42, miss: 0.8, ...poly });
      pen.wash([[x0, y1 - (y1 - y0) * 0.3], [x1, y1 - (y1 - y0) * 0.34], [x1, y1], [x0, y1]], INK.blush, { a: 0.24, miss: 0.4, ...poly });
      pen.line(band, { closed: true, straight: true, twice: true, w: 1.2 });
      pen.line([[x0 + 8, y0 + 6], [x1 - 8, y0 + 6]], { w: 0.8, a: 0.3 });
      pen.line([[x0 + 8, y1 - 6], [x1 - 8, y1 - 6]], { w: 0.8, a: 0.3 });
      return;
    }
    if (kind === "tag") {
      const c = 24;
      const body: P[] = [[3, c + 2], [c, 3], [w - c, 3], [w - 3, c + 2], [w - 3, h - 4], [3, h - 4]];
      pen.paper(body, poly);
      pen.wash(body, INK.ochre, { a: 0.2, miss: 0.8, ...poly });
      pen.wash([[3, h * 0.7], [w - 3, h * 0.66], [w - 3, h - 4], [3, h - 4]], INK.ochre, { a: 0.12, miss: 0.4, ...poly });
      pen.line(body, { closed: true, straight: true, twice: true, w: 1.2 });
      pen.line([[10, c + 6], [c + 4, 10], [w - c - 4, 10], [w - 10, c + 6], [w - 10, h - 11], [10, h - 11]], { closed: true, straight: true, w: 0.8, a: 0.28 });
      // the hole the string goes through, with its paper ring
      pen.wash(oval(w / 2, 17, 8), INK.ochre, { a: 0.45, raw: true, miss: 0.3 });
      pen.wash(oval(w / 2, 17, 3.6), skyEdge, { a: 0.7, raw: true, miss: 0.2 });
      pen.line(oval(w / 2, 17, 8), { closed: true, straight: true, w: 0.8, a: 0.6 });
      pen.line(oval(w / 2, 17, 3.6), { closed: true, straight: true, w: 0.8, a: 0.7 });
      return;
    }
    // cloud
    const n = Math.max(4, Math.round(w / 78));
    const top: P[] = [];
    for (let i = 0; i <= n; i++) {
      const x = 12 + ((w - 24) * i) / n;
      if (i > 0) top.push([x - (w - 24) / n / 2, h * (0.03 + k() * 0.12)]);
      if (i < n) top.push([x + (i === 0 ? 0 : 0), h * (0.26 + k() * 0.08)]);
    }
    const body: P[] = [[8, h * 0.6], ...top, [w - 8, h * 0.6], [w * 0.86, h - 7], [w * 0.5, h - 4], [w * 0.14, h - 7]];
    pen.paper(body);
    pen.wash([[w * 0.1, h * 0.8], [w * 0.5, h * 0.76], [w * 0.9, h * 0.8], [w * 0.86, h - 9], [w * 0.5, h - 6], [w * 0.14, h - 9]], INK.sky, { a: 0.42, miss: 0.6 });
    pen.line(body, { closed: true, w: 1, a: 0.42 });
  };
}

/* ------------------------------------------------------------ the scenes */

export type Scene = "sky" | "meadow" | "dusk" | "seaside";
export const SCENES: Scene[] = ["sky", "meadow", "dusk", "seaside"];

/**
 * The sheet the whole page is painted on, in CSS pixels. Four of them, picked
 * by `scene` in care-package.config.ts. Each keeps the middle of the page
 * mostly bare paper, because that is where the truck drives and the gifts
 * float, and each keeps its colour pale enough that the words stay readable
 * over it.
 *
 *   sky      a pale blue washed across the top, a small town under it
 *   meadow   the same, a sun, and two green hills with flowers in them
 *   dusk     lilac over rose over gold, a thin moon, the first stars, the
 *            town's windows lit
 *   seaside  a band of sea, a lighthouse, and sand
 *
 * The things that MOVE in each (a balloon, a paper plane, butterflies,
 * fireflies, a boat) are not painted here: they are drawings of their own,
 * placed and moved by World.tsx.
 */
export function backdrop(w: number, h: number, scene: Scene = "sky"): Draw {
  return (pen) => {
    const r = rng(19);
    const m = Math.min(w, h);
    const u = Math.max(0.85, Math.min(1.3, m / 420)); // how big small things are drawn
    const n = Math.max(8, Math.round(w / 60));
    // a ragged line across the page, right to left, about `base` of the way down
    const edge = (base: number, amp: number): P[] => Array.from({ length: n + 1 }, (_, i) => [w + 30 - ((w + 60) * i) / n, h * base + (r() - 0.5) * h * amp] as P);
    const fromTop = (e: P[]): P[] => [[-30, -30], [w + 30, -30], ...e];
    const toBottom = (e: P[]): P[] => [...e, [-30, h + 30], [w + 30, h + 30]];
    const band = (top: P[], bottom: P[]): P[] => [...[...top].reverse(), ...bottom];
    const mill = windmillSpot(w, h, scene);
    const skip: [number, number] | undefined = mill ? [mill.x - 14 * u, mill.x + 14 * u] : undefined;
    // how far in from each side the corners are allowed to grow
    const reach = Math.min(w * 0.3, w > h ? 330 : 190);
    const corners = (base: number, seed: number) => {
      garden(pen, base, u, reach / u, seed, (x) => x);
      garden(pen, base, u, reach / u, seed + 1, (x) => w - x);
    };

    if (scene === "sky") {
      // one pass of a loaded brush across the top; where it stopped, it dried
      pen.wash(fromTop(edge(0.36, 0.02)), "#a6c1ee", { a: 0.4, miss: 0 });
      hills(pen, w, h * 0.368, u, 4, INK.sage);
      town(pen, w, h * 0.368, u, 3, skip);
      if (mill) windmill(pen, mill.x, mill.base, u);
      bough(pen, u, Math.min(w * 0.24, 220));
      corners(h - 4, 51);
      return;
    }

    if (scene === "meadow") {
      pen.wash(fromTop(edge(0.31, 0.02)), "#a6c1ee", { a: 0.36, miss: 0 });
      // the sun: paper left bare, a ring of yellow round it
      // tucked into the top left corner, clear of the title
      const sx = Math.max(44, w * 0.1), sy = Math.max(44, h * 0.06), sr = m * 0.046;
      pen.wash(oval(sx, sy, sr * 1.9), INK.butter, { a: 0.3, raw: true, flat: true, miss: 0 });
      pen.paper(oval(sx, sy, sr));
      pen.wash(oval(sx, sy, sr), INK.butter, { a: 0.5, raw: true, miss: 0.6 });
      hills(pen, w, h * 0.318, u, 9, INK.sage);
      town(pen, w, h * 0.318, u, 8, skip);
      if (mill) windmill(pen, mill.x, mill.base, u);
      // two hills, the near one over the far one
      const far = edge(0.815, 0.028), near = edge(0.9, 0.035);
      pen.wash(toBottom(far), INK.sage, { a: 0.26, miss: 0 });
      oak(pen, Math.max(18, w * 0.035), far[far.length - 2][1] + 6, u);
      pen.wash(toBottom(near), INK.sage, { a: 0.34, miss: 0 });
      // grass, in tufts along each crest, and flowers scattered below them
      for (const crest of [far, near]) {
        for (let i = 1; i < crest.length - 1; i++) {
          if (r() < 0.35) continue;
          const [x, y] = crest[i];
          const gx = x + (r() - 0.5) * 30;
          for (const d of [-5, 0, 5]) pen.line([[gx + d * 0.4, y + 3], [gx + d + (r() - 0.5) * 3, y - 7 - r() * 5]], { color: INK.sage, w: 1.1, a: 0.75 });
        }
      }
      const flowers = Math.round(w / 20);
      for (let i = 0; i < flowers; i++) {
        const x = r() * w, y = h * (0.845 + r() * 0.14);
        pen.line([[x, y + 9], [x + (r() - 0.5) * 3, y + 1]], { color: INK.sage, w: 0.9, a: 0.7 });
        pen.dab(x, y, 3 + r() * 2.2, [INK.rose, INK.butter, INK.blush, INK.paper][i % 4], 0.9);
      }
      return;
    }

    if (scene === "dusk") {
      const e1 = edge(0.15, 0.025), e2 = edge(0.27, 0.025), e3 = edge(0.38, 0.02);
      pen.wash(fromTop(e1), "#a996d4", { a: 0.42, miss: 0 });
      pen.wash(band(e1, e2), INK.blush, { a: 0.42, miss: 0 });
      pen.wash(band(e2, e3), INK.butter, { a: 0.4, miss: 0 });
      // a thin moon, and the first few stars, all of them bare paper
      const mx = w - Math.max(74, w * 0.12), my = Math.max(42, h * 0.055), mr = m * 0.032;
      pen.paper(oval(mx, my, mr));
      pen.wash(oval(mx + mr * 0.45, my - mr * 0.2, mr * 0.92), "#a996d4", { a: 0.6, raw: true, miss: 0.2 });
      const stars = Math.max(7, Math.round(w / 90));
      for (let i = 0; i < stars; i++) pen.paper(oval(r() * w, h * (0.02 + r() * 0.13), 1 + r() * 0.9));
      hills(pen, w, h * 0.388, u, 6, "#8f86b8");
      town(pen, w, h * 0.388, u, 5, skip);
      if (mill) windmill(pen, mill.x, mill.base, u);
      bough(pen, u, Math.min(w * 0.24, 220));
      corners(h - 4, 61);
      return;
    }

    // seaside
    pen.wash(fromTop(edge(0.25, 0.008)), "#a6c1ee", { a: 0.32, miss: 0 });
    const sx = Math.max(44, w * 0.1), sy = Math.max(44, h * 0.06), sr = m * 0.046;
    pen.wash(oval(sx, sy, sr * 1.9), INK.butter, { a: 0.3, raw: true, flat: true, miss: 0 });
    pen.paper(oval(sx, sy, sr));
    pen.wash(oval(sx, sy, sr), INK.butter, { a: 0.5, raw: true, miss: 0.6 });
    const horizon: P[] = [[w + 30, h * 0.255], [-30, h * 0.257]];
    const shore = edge(0.39, 0.022);
    pen.wash(toBottom(shore), INK.butter, { a: 0.16, miss: 0, flat: true });
    pen.wash(band(horizon, shore), INK.blue, { a: 0.52, miss: 0 });
    pen.wash(band(horizon, edge(0.31, 0.012)), INK.blue, { a: 0.22, miss: 0 });
    // light on the water, and foam where it meets the sand: paper showing
    for (let i = 0; i < Math.round(w / 28); i++) {
      const x = r() * w, y = h * (0.275 + r() * 0.09), len = 10 + r() * 22;
      pen.line([[x, y], [x + len, y + (r() - 0.5) * 1.5]], { color: INK.paper, w: 1.4, a: 0.7, wobble: 0.4 });
    }
    pen.line(shore, { color: INK.paper, w: 2.6, a: 0.9, wobble: 1 });
    lighthouse(pen, w * 0.93, h * 0.385, u);
    beach(pen, w, h, u);
  };
}

/* -------------------------------------------------------- the dinner card */

export const DINNER_VB: VB = [0, 0, 340, 236];
export type Table = { lit: number; left: number; right: number };

/** How wide a wine glass's bowl is at height y (its rim is at y = 112). */
const bowl = (y: number) => (y <= 124 ? 8.6 : y <= 136 ? 8.6 - ((y - 124) / 12) * 4.4 : Math.max(0, 4.2 - ((y - 136) / 3.4) * 4.2));

function glass(pen: Pen, x: number, pour: number) {
  const side = (s: number): P[] => [112, 118, 124, 128, 132, 136, 138, 139.4].map((y) => [x + s * bowl(y), y] as P);
  if (pour > 0.01) {
    const level = 137 - pour * 15;
    const ys = [level, ...[122, 124, 128, 132, 136, 138, 139.4].filter((y) => y > level)];
    const wine: P[] = [...ys.map((y) => [x - bowl(y) + 0.8, y] as P), ...ys.reverse().map((y) => [x + bowl(y) - 0.8, y] as P)];
    pen.wash(wine, INK.wine, { a: 0.85, miss: 0.3, raw: true });
  }
  pen.line(side(-1), { w: 1 });
  pen.line(side(1), { w: 1 });
  pen.line(oval(x, 112, 8.6, 2), { closed: true, straight: true, w: 0.9, a: 0.7 });
  pen.line([[x, 139.6], [x, 153]], { w: 1.1 });
  pen.line(oval(x, 154, 7, 1.9), { closed: true, straight: true, w: 0.9 });
  pen.line([[x - 5.6, 116], [x - 5.2, 126]], { color: INK.paper, w: 1.2, a: 0.7 });
}

function chair(pen: Pen, m: (pts: P[]) => P[]) {
  const seat = m([[68, 170], [108, 170], [108, 177], [68, 177]]);
  pen.wash(m([[61, 104], [69, 104], [73, 172], [66, 172]]), INK.umber, { a: 0.5, ...poly });
  pen.wash(seat, INK.umber, { a: 0.62, ...poly });
  pen.line(m([[61, 104], [64, 140], [69, 174], [65, 218]]), { w: 1.3 });
  pen.line(m([[69, 104], [72, 140], [75, 172]]), { w: 1.1 });
  pen.line(m([[60, 104], [65, 100], [70, 104]]), { w: 1.2 });
  pen.line(seat, { closed: true, straight: true, w: 1.1 });
  pen.line(m([[104, 177], [108, 218]]), { w: 1.3 });
  pen.line(m([[68, 198], [106, 198]]), { w: 1, a: 0.7 });
  pen.line(m([[73, 124], [73, 168]]), { w: 0.8, a: 0.4 });
}

/** A table for two, at night. `t` is what has been done to it so far. */
export function dinner(t: Table, reserved: string): Draw {
  return (pen) => {
    const k = rng(7);
    // the night behind, loosely: one indigo wash with ragged edges
    pen.wash([[38, 36], [110, 16], [232, 18], [306, 42], [316, 118], [296, 176], [44, 178], [24, 112]], "#56598f", { a: 0.5, miss: 2 });
    pen.wash([[60, 30], [170, 18], [290, 40], [300, 90], [40, 92]], "#3f4379", { a: 0.3, miss: 2 });
    pen.paper(oval(262, 50, 9.5));
    pen.wash(oval(266, 47, 8.4), "#56598f", { a: 0.7, raw: true, miss: 0.2 });
    for (const [x, y] of [[82, 44], [118, 30], [146, 54], [206, 30], [238, 78], [98, 78], [290, 96]] as const) pen.paper(oval(x, y, 1 + k() * 0.7));

    // a string of lights
    const wire: P[] = [[30, 18], [100, 34], [170, 24], [240, 36], [312, 16]];
    pen.line(wire, { w: 0.8, a: 0.7 });
    const hang = curve(wire);
    for (let i = 4; i < hang.length - 4; i += 9) pen.dab(hang[i][0], hang[i][1] + 3.4, 2.6, i % 2 ? INK.butter : INK.blush, 0.95);

    // candlelight
    if (t.lit > 0.01) {
      for (let i = 0; i < 11; i++) {
        const s = (1 - i / 11) * t.lit;
        pen.wash(oval(170, 130, 14 + 84 * s, 12 + 62 * s), "#ffe9ad", { a: 0.062 * t.lit, raw: true, flat: true, miss: 2.2 });
      }
    }

    pen.wash(oval(174, 222, 118, 8), INK.shade, { a: 0.34, raw: true });
    chair(pen, (p) => p);
    chair(pen, (p) => flip(p, 170));

    // the table: a white cloth to the floor
    const front = oval(170, 158, 80, 15, 0, 0.5);
    const cloth: P[] = [...front, [90, 186], [96, 212], [112, 218], [130, 213], [150, 219], [170, 214], [190, 219], [210, 213], [228, 218], [244, 212], [250, 186]];
    pen.paper(cloth, { raw: true });
    pen.paper(oval(170, 158, 80, 15), { raw: true });
    pen.line(oval(170, 158, 80, 15), { closed: true, straight: true, twice: true });
    pen.line([[90, 160], [90, 186], [96, 212], [112, 218], [130, 213], [150, 219], [170, 214], [190, 219], [210, 213], [228, 218], [244, 212], [250, 186], [250, 160]], { w: 1.1 });
    for (const [x, d] of [[112, -4], [150, -2], [190, 2], [228, 4]] as const) {
      pen.line([[x + d, 176], [x, 196], [x, 216]], { w: 0.8, a: 0.4 });
      pen.wash([[x + d, 174], [x + d + 9, 174], [x + 12, 214], [x, 216]], INK.shade, { a: 0.2 });
    }
    pen.wash([[200, 172], [250, 164], [250, 186], [244, 212], [214, 214]], INK.shade, { a: 0.18 });
    pen.wash(oval(184, 161, 62, 10), INK.shade, { a: 0.13, raw: true });

    // two places
    for (const x of [122, 218]) {
      pen.line(oval(x, 164, 17, 4.2), { closed: true, straight: true, w: 1 });
      pen.line(oval(x, 163.6, 10.5, 2.4), { closed: true, straight: true, w: 0.7, a: 0.4 });
      pen.wash(oval(x + 1, 165.2, 16, 3.2), INK.shade, { a: 0.2, raw: true, miss: 0.3 });
    }
    pen.line([[99, 160], [100, 168]], { w: 1, a: 0.7 });
    pen.line([[241, 160], [240, 168]], { w: 1, a: 0.7 });

    // the reserved card, standing
    const card: P[] = [[151, 161], [189, 161], [192, 174], [148, 174]];
    pen.paper(card, poly);
    pen.line(card, { closed: true, straight: true, w: 1 });
    pen.wash([[149, 172], [191, 172], [194, 176], [147, 176]], INK.shade, { a: 0.3, ...poly });
    pen.text(reserved, 170, 170.6, { size: 8, fit: 34 });

    // the candle
    pen.wash(oval(170, 154.5, 10, 3), INK.ochre, { a: 0.75, raw: true, miss: 0.3 });
    pen.line(oval(170, 154.5, 10, 3), { closed: true, straight: true, w: 0.9 });
    const stick: P[] = [[166.6, 128], [173.4, 128], [173.6, 153], [166.4, 153]];
    pen.paper(stick, poly);
    pen.wash([[170.6, 128], [173.4, 128], [173.6, 153], [170.8, 153]], INK.shade, { a: 0.35, miss: 0.2, ...poly });
    pen.line(stick, { closed: true, straight: true, w: 0.9 });
    pen.line([[170, 128], [170.3, 124]], { w: 0.9 });
    if (t.lit > 0.01) {
      const s = t.lit;
      const flame: P[] = [[170, 124], [166.4, 118], [168.4, 112], [170.2, 124 - 19 * s], [172.2, 113], [173.8, 118]];
      pen.wash(flame, INK.ochre, { a: 0.9, miss: 0.3 });
      pen.paper(oval(170, 119.5, 1.5, 2.6));
      pen.wash(oval(170, 119.5, 1.5, 2.6), INK.butter, { a: 0.6, raw: true, miss: 0.1 });
    }

    glass(pen, 132, t.left);
    glass(pen, 208, t.right);
  };
}

/* ------------------------------------------------------- the letter card */

export const ENV_VB: VB = [0, 0, 300, 190];
export const envBack: Draw = (pen) => {
  const b = box(2, 2, 296, 186, 5);
  pen.paper(b, { raw: true });
  pen.wash(box(4, 4, 292, 182, 4), INK.shade, { a: 0.3, raw: true, miss: 0 });
  pen.line(b, { closed: true, straight: true, w: 1.3 });
};
/** The pocket: two side flaps that overlap past the middle, and the bottom
 *  flap over both, so no seam is left for the page to show through. */
export const envFront: Draw = (pen) => {
  const left: P[] = [[2, 4], [160, 106], [2, 188]];
  const right: P[] = [[298, 4], [140, 106], [298, 188]];
  const bottom: P[] = [[2, 188], [150, 92], [298, 188]];
  pen.paper(left, poly);
  pen.paper(right, poly);
  pen.wash(left, INK.shade, { a: 0.1, miss: 0, ...poly });
  pen.wash(right, INK.shade, { a: 0.16, miss: 0, ...poly });
  pen.line([[3, 5], [158, 105]], { w: 1.2, a: 0.7 });
  pen.line([[297, 5], [142, 105]], { w: 1.2, a: 0.7 });
  pen.paper(bottom, poly);
  pen.wash([[40, 164], [150, 96], [260, 164], [150, 132]], INK.shade, { a: 0.12, miss: 1 });
  pen.line([[3, 187], [150, 93], [150, 93], [297, 187]], { w: 1.3 });
  pen.line([[2, 6], [2, 187], [2, 187], [298, 187], [298, 187], [298, 6]], { w: 1.3, taper: 0 });
};
export const FLAP_VB: VB = [0, 0, 300, 120];
export const envFlap: Draw = (pen) => {
  const f: P[] = [[2, 2], [150, 112], [298, 2]];
  pen.paper(f, poly);
  pen.wash(f, INK.shade, { a: 0.2, miss: 0, ...poly });
  pen.wash([[60, 6], [150, 96], [240, 6], [150, 60]], INK.shade, { a: 0.12, miss: 1 });
  pen.line([[2, 2], [150, 112], [150, 112], [298, 2]], { w: 1.4, twice: true });
  pen.line([[2, 2], [298, 2]], { w: 1.2, taper: 0 });
};
export const SEAL_VB: VB = [-14, -14, 28, 28];
export const sealOnly: Draw = (pen) => seal(pen, 0, 0, 12);

/* ------------------------------------------------------ the tickets card */

export const TICKET_MAIN_VB: VB = [0, 0, 250, 110];
export const TICKET_STUB_VB: VB = [0, 0, 80, 110];
const NOTCH = 7;

/** A ticket's big half: its right edge is the perforation. */
export function ticketMain(tint: string): Draw {
  return (pen) => {
    const pts: P[] = [...oval(8, 8, 6, 6, 0.5, 0.75, 4), ...oval(250, 2, NOTCH, NOTCH, 0.5, 0.25, 4), ...oval(250, 108, NOTCH, NOTCH, 0.75, 0.5, 4), ...oval(8, 102, 6, 6, 0.25, 0.5, 4)];
    pen.paper(pts, { raw: true });
    pen.wash(pts, tint, { a: 0.2, raw: true, miss: 1 });
    pen.wash([[2, 78], [250, 74], [250, 108], [2, 108]], tint, { a: 0.14, ...poly });
    pen.line(pts.slice(0, 5), { straight: true });
    pen.line([[8, 2], [242, 2]], { w: 1.2 });
    pen.line([[2, 8], [2, 102]], { w: 1.2 });
    pen.line([[8, 108], [242, 108]], { w: 1.2 });
    pen.line(pts.slice(-5), { straight: true });
    pen.line(oval(250, 2, NOTCH, NOTCH, 0.5, 0.25, 5), { straight: true, w: 1 });
    pen.line(oval(250, 108, NOTCH, NOTCH, 0.75, 0.5, 5), { straight: true, w: 1 });
    for (let y = 13; y < 98; y += 9) pen.line([[249, y], [249, y + 4.5]], { w: 1, a: 0.55, wobble: 0.2 });
    pen.line([[16, 31], [226, 30]], { w: 0.8, a: 0.3 });
  };
}

/** A ticket's stub: the part that tears off. */
export function ticketStub(tint: string): Draw {
  return (pen) => {
    const pts: P[] = [...oval(0, 2, NOTCH, NOTCH, 0.25, 0, 4), ...oval(72, 8, 6, 6, 0.75, 1, 4), ...oval(72, 102, 6, 6, 0, 0.25, 4), ...oval(0, 108, NOTCH, NOTCH, 0, -0.25, 4)];
    pen.paper(pts, { raw: true });
    pen.wash(pts, tint, { a: 0.62, raw: true, miss: 1 });
    pen.wash([[30, 2], [78, 2], [78, 108], [36, 108]], tint, { a: 0.24, ...poly });
    pen.line([[7, 2], [72, 2]], { w: 1.2 });
    pen.line(oval(72, 8, 6, 6, 0.75, 1, 4), { straight: true });
    pen.line([[78, 8], [78, 102]], { w: 1.2 });
    pen.line(oval(72, 102, 6, 6, 0, 0.25, 4), { straight: true });
    pen.line([[72, 108], [7, 108]], { w: 1.2 });
    pen.line(oval(0, 2, NOTCH, NOTCH, 0.25, 0, 5), { straight: true, w: 1 });
    pen.line(oval(0, 108, NOTCH, NOTCH, 0, -0.25, 5), { straight: true, w: 1 });
  };
}
