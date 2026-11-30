"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { config } from "@/care-package.config";
import { Shadow } from "./art";
import Drawing, { type DrawingHandle } from "./Drawing";
import { BOUQUET_VB, bouquet } from "./drawings";
import type { Pen } from "./marks";

/**
 * The flowers, handed over: the bunch comes up to the middle of the screen,
 * big, and turns slowly so every side of it is seen. A finger on it turns it
 * by hand, and it keeps a little of the speed it was let go with.
 *
 * PUTTING THEM BACK IS ONE TAP, ANYWHERE: on the flowers, beside them, on the
 * words. Only a drag is a turn; `turned` remembers whether the finger moved,
 * so letting go after a spin does not also close it. The x and Escape work
 * too.
 *
 * IT IS REDRAWN, NOT ROTATED. There is no 3D transform here; `bouquet(angle)`
 * in drawings.ts draws the bunch as seen from that angle, and this asks for a
 * new drawing twelve times a second. Twelve, not sixty, on purpose: that is
 * the rate hand-drawn animation is shot at ("on twos"), and it is why the
 * pencil line seems to breathe as it turns.
 */

const FPS = 12;
const DRIFT = 0.5; // radians a second, when left alone

export default function FlowerMoment({ from, onClose }: { from: { x: number; y: number }; onClose: () => void }) {
  const words = config.flowers;
  const canvas = useRef<DrawingHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const angle = useRef(-0.5);
  const speed = useRef(DRIFT);
  const held = useRef<{ x: number; t: number } | null>(null);
  const turned = useRef(false); // did this press move far enough to be a drag?
  const travelled = useRef(0);
  const [o, setO] = useState({ x: 0, y: 0 });

  const draw = useCallback((pen: Pen) => bouquet(angle.current)(pen), []);

  useLayoutEffect(() => {
    setO({ x: from.x - window.innerWidth / 2, y: from.y - window.innerHeight / 2 });
  }, [from.x, from.y]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // the arrow keys turn it, for anyone without a pointer
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        angle.current += e.key === "ArrowLeft" ? -0.35 : 0.35;
        canvas.current?.redraw();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // the turn: a new drawing every twelfth of a second
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let owed = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      owed += dt;
      if (owed >= 1 / FPS) {
        if (!held.current) {
          // let go, it eases back to its own slow drift
          const rest = still ? 0 : DRIFT * Math.sign(speed.current || 1);
          speed.current += (rest - speed.current) * Math.min(1, owed * 1.6);
          if (Math.abs(speed.current) > 0.01) {
            angle.current += speed.current * owed;
            canvas.current?.redraw();
          }
        }
        owed = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = { x: e.clientX, t: e.timeStamp };
    speed.current = 0;
    turned.current = false;
    travelled.current = 0;
  };
  const move = (e: React.PointerEvent) => {
    const h = held.current;
    if (!h) return;
    travelled.current += Math.abs(e.clientX - h.x);
    if (travelled.current > 6) turned.current = true;
    const turn = (e.clientX - h.x) * 0.013;
    const dt = Math.max(0.008, (e.timeStamp - h.t) / 1000);
    angle.current += turn;
    speed.current = Math.max(-7, Math.min(7, turn / dt)) * 0.6 + speed.current * 0.4;
    held.current = { x: e.clientX, t: e.timeStamp };
    canvas.current?.redraw();
  };
  const up = () => {
    held.current = null;
  };

  return (
    <motion.div
      className="cp-overlay cp-flowers"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.28 } }}
      onPointerDown={(e) => {
        // a press that starts off the flowers is never a turn
        if (!(e.target as HTMLElement).closest(".cp-flowers-turn")) turned.current = false;
      }}
      onClick={() => !turned.current && onClose()}
    >
      <motion.div
        ref={root}
        role="dialog"
        aria-modal
        aria-label={words.label}
        tabIndex={-1}
        className="cp-flowers-stage"
        initial={{ x: o.x, y: o.y, scale: 0.22, opacity: 0, rotate: -8 }}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
        exit={{ x: o.x, y: o.y, scale: 0.25, opacity: 0, transition: { duration: 0.32, ease: [0.4, 0, 0.7, 0.2] } }}
        transition={{ type: "spring", stiffness: 170, damping: 20, mass: 1 }}
      >
        <div className="cp-flowers-turn" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <Drawing ref={canvas} draw={draw} vb={BOUQUET_VB} seed={50} drawIn={1.1} delay={0.25} label="A bunch of tulips wrapped in paper, turning slowly" />
          <div className="cp-flowers-shadow" aria-hidden>
            <Shadow seed={51} />
          </div>
        </div>
        <motion.p className="cp-hand cp-flowers-note" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.6 }}>
          {words.note}
        </motion.p>
        {words.turn && (
          <motion.p className="cp-cue cp-flowers-cue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 0.8 }}>
            {words.turn}
          </motion.p>
        )}
      </motion.div>
      <button type="button" className="cp-close cp-flowers-close" onClick={onClose} aria-label="put the flowers back">
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />
        </svg>
      </button>
    </motion.div>
  );
}
