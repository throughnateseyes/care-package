"use client";

import { animate } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { config } from "@/care-package.config";
import Drawing, { type DrawingHandle } from "./Drawing";
import { DINNER_VB, dinner, type Table } from "./drawings";
import type { Pen } from "./marks";
import { sfx } from "./sfx";

/**
 * Dinner for two, and they set the table: the scene draws itself when the
 * card opens, then a tap lights the candle and a tap on each glass pours it.
 * With the candle lit and both glasses full, the card says its toast.
 *
 * The picture is one drawing (`dinner` in drawings.ts) of a table in three
 * states that slide: how lit the candle is and how full each glass is, each
 * 0..1. Those numbers live in a ref and the canvas is asked to redraw as they
 * move, so nothing here re-renders React while something animates.
 *
 * The three buttons are real buttons laid over the drawing, placed in the
 * drawing's own units, so a screen reader and a keyboard can set the table
 * too.
 */

const [, , W, H] = DINNER_VB;
const zone = (x0: number, x1: number): React.CSSProperties => ({ left: `${(x0 / W) * 100}%`, width: `${((x1 - x0) / W) * 100}%`, top: `${(96 / H) * 100}%`, height: `${(70 / H) * 100}%` });

export default function DinnerScene({ onToast }: { onToast?: (x: number, y: number) => void }) {
  const words = config.dinner.table;
  const table = useRef<Table>({ lit: 0, left: 0, right: 0 });
  const canvas = useRef<DrawingHandle>(null);
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState({ lit: false, left: false, right: false });
  const toasted = useRef(false);
  // the words under the table wait until the table has finished drawing
  // itself: "light the candle" means nothing before there is a candle
  const [drawn, setDrawn] = useState(false);

  const draw = useCallback((pen: Pen) => dinner(table.current, words.reserved)(pen), [words.reserved]);

  const slide = (key: keyof Table, to: number, duration: number) =>
    animate(table.current[key], to, {
      duration,
      ease: [0.3, 0.7, 0.3, 1],
      onUpdate: (v) => {
        table.current[key] = v;
        canvas.current?.redraw();
      },
    });

  const light = () => {
    const next = !on.lit;
    setOn((s) => ({ ...s, lit: next }));
    if (next) sfx.strike();
    slide("lit", next ? 1 : 0, next ? 0.7 : 0.35);
  };
  const pour = (side: "left" | "right") => {
    if (on[side]) return;
    setOn((s) => ({ ...s, [side]: true }));
    sfx.pour();
    slide(side, 1, 0.9);
  };

  // a lit candle is never still: it breathes a few times a second
  useEffect(() => {
    if (!on.lit || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      table.current.lit = 0.94 + 0.06 * Math.sin(i * 1.7) * Math.sin(i * 0.61);
      canvas.current?.redraw();
    }, 150);
    return () => window.clearInterval(id);
  }, [on.lit]);

  // the toast, once, when everything is ready
  const ready = on.lit && on.left && on.right;
  useEffect(() => {
    if (!ready || toasted.current) return;
    toasted.current = true;
    const id = window.setTimeout(() => {
      sfx.clink();
      try {
        navigator.vibrate?.(12);
      } catch {}
      const r = box.current?.getBoundingClientRect();
      if (r) onToast?.(r.left + r.width / 2, r.top + r.height * 0.5);
    }, 950);
    return () => window.clearTimeout(id);
  }, [ready, onToast]);

  const hint = !on.lit ? words.light : ready ? words.toast : words.pour;

  return (
    <>
      <div className="cp-dinner" ref={box}>
        <Drawing ref={canvas} draw={draw} vb={DINNER_VB} seed={8} drawIn={1.5} delay={0.3} onDrawn={() => setDrawn(true)} label="A table for two at night, a candle and two glasses on it" />
        <button type="button" className="cp-dinner-hit" style={zone(108, 152)} onClick={() => pour("left")} aria-label="pour the first glass" aria-pressed={on.left} />
        <button type="button" className="cp-dinner-hit" style={zone(152, 188)} onClick={light} aria-label={on.lit ? "blow out the candle" : "light the candle"} aria-pressed={on.lit} />
        <button type="button" className="cp-dinner-hit" style={zone(188, 232)} onClick={() => pour("right")} aria-label="pour the second glass" aria-pressed={on.right} />
      </div>
      {/* an instruction until the table is set, then the toast, in the sender's voice */}
      <p className={`${ready ? "cp-hand" : "cp-cue"} cp-dinner-hint`} key={hint} aria-live="polite" data-shown={drawn}>
        {hint}
      </p>
    </>
  );
}
