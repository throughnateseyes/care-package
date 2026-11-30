"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { config } from "@/care-package.config";
import Drawing from "./Drawing";
import * as D from "./drawings";

/**
 * The drawings, placed. What each one LOOKS like is in drawings.ts; this file
 * only puts them on the page, and splits the things that move (the truck's
 * wheels and door, the box's lid) into pieces of their own so CSS can move
 * them without anything being redrawn.
 */

/* ------------------------------------------------------------------ truck */

const pct = (n: number, of: number) => `${(n / of) * 100}%`;
const [TX, , TW, TH] = D.TRUCK_VB;

/** The delivery truck, facing right. The body bobs and brakes as one piece
 *  (.cp-truck-body); each wheel is turned by CarePackage.tsx (.cp-wheel). */
export function Truck({ doorOpen, side = config.truck.side }: { doorOpen: boolean; side?: string }) {
  const body = useMemo(() => D.truckBody(side, doorOpen), [side, doorOpen]);
  return (
    <div className="cp-truck-art" aria-hidden>
      <div className="cp-truck-body">
        <div className="cp-truck-door" data-open={doorOpen} style={{ left: pct(D.DOOR_VB[0] - TX, TW), top: pct(D.DOOR_VB[1], TH), width: pct(D.DOOR_VB[2], TW) }}>
          <Drawing draw={D.truckDoor} vb={D.DOOR_VB} seed={21} />
        </div>
        <Drawing draw={body} vb={D.TRUCK_VB} seed={20} />
      </div>
      {[72, 264].map((cx) => (
        <div key={cx} className="cp-wheel" style={{ left: pct(cx - 22 - TX, TW), top: pct(160 - 22, TH), width: pct(44, TW) }}>
          <Drawing draw={D.wheel} vb={D.WHEEL_VB} seed={cx} />
        </div>
      ))}
    </div>
  );
}

/** The soft shadow a thing throws on the ground. */
export function Shadow({ seed = 30, long = false }: { seed?: number; long?: boolean }) {
  return long ? <Drawing draw={D.longShadow} vb={D.LONG_SHADOW_VB} seed={seed} /> : <Drawing draw={D.groundShadow} vb={D.SHADOW_VB} seed={seed} />;
}

/* ---------------------------------------------------------------- the box */

export function BoxBody({ open }: { open: boolean }) {
  const draw = useMemo(() => D.boxBody(open), [open]);
  return <Drawing draw={draw} vb={D.BOX_VB} seed={22} />;
}

export function BoxLid() {
  return <Drawing draw={D.boxLid} vb={D.BOX_VB} seed={23} />;
}

/* -------------------------------------------------------------- the gifts */

export const DinnerGift = () => <Drawing draw={D.giftDinner} vb={D.GIFT_VB} seed={3} />;
export const TicketsGift = () => <Drawing draw={D.giftTickets} vb={D.GIFT_VB} seed={4} />;
export const MusicGift = () => <Drawing draw={D.giftRecord} vb={D.GIFT_VB} seed={5} />;
export const EnvelopeGift = () => <Drawing draw={D.giftEnvelope} vb={D.GIFT_VB} seed={6} />;
export const FlowersGift = () => <Drawing draw={D.giftFlowers} vb={D.GIFT_VB} seed={7} />;

/* ------------------------------------------------------- the whole sheet */

/** The paper the page is painted on: the scene picked in the config.
 *  Painted once for the window's size, again if the window changes shape. */
/** Which scene the page is in: the config's, unless the address says
 *  otherwise (?scene=dusk tries one without editing anything). */
export function useScene(): D.Scene {
  const [scene, setScene] = useState<D.Scene>(config.scene);
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("scene") as D.Scene | null;
    if (want && D.SCENES.includes(want)) setScene(want);
  }, []);
  return scene;
}

export function Backdrop({ scene }: { scene: D.Scene }) {
  const [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => {
    let t = 0;
    const read = () => setSize((s) => (s && s[0] === window.innerWidth && Math.abs(s[1] - window.innerHeight) < 120 ? s : [window.innerWidth, window.innerHeight]));
    const later = () => {
      window.clearTimeout(t);
      t = window.setTimeout(read, 200);
    };
    read();
    window.addEventListener("resize", later);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", later);
    };
  }, []);
  const draw = useMemo(() => (size ? D.backdrop(size[0], size[1], scene) : null), [size, scene]);
  if (!size || !draw) return null;
  return (
    <div className="cp-backdrop" aria-hidden>
      <Drawing draw={draw} vb={[0, 0, size[0], size[1]]} seed={40} />
    </div>
  );
}

/**
 * What the title sits on (drawings.ts: titlePlate). It fills the box the
 * words make, plus `bleed` pixels all round, and is drawn again whenever that
 * box changes size: when the second line arrives, or the name is longer.
 */
export function TitlePlate({ kind, scene, bleed = 0 }: { kind: D.TitleStyle; scene: D.Scene; bleed?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => {
    const box = el.current;
    if (!box) return;
    const read = () => setSize((s) => (s && s[0] === box.clientWidth && s[1] === box.clientHeight ? s : [box.clientWidth, box.clientHeight]));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  const draw = useMemo(() => (size ? D.titlePlate(kind, size[0], size[1], scene) : null), [kind, size, scene]);
  return (
    <div ref={el} className="cp-title-plate" style={{ inset: -bleed }} aria-hidden>
      {size && draw && <Drawing draw={draw} vb={[0, 0, size[0], size[1]]} seed={45} />}
    </div>
  );
}

/** Three clouds, drifting. */
export function Clouds() {
  return (
    <div className="cp-clouds" aria-hidden>
      {[41, 42, 43].map((seed) => (
        <i key={seed}>
          <Drawing draw={D.cloud} vb={D.CLOUD_VB} seed={seed} />
        </i>
      ))}
    </div>
  );
}
