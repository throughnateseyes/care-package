"use client";

import { useEffect, useMemo, useState } from "react";
import Drawing from "./Drawing";
import * as D from "./drawings";
import { INK, rng } from "./marks";

/**
 * The few things that MOVE in the background, behind the truck and the gifts.
 * Which ones depends on the scene:
 *
 * Where there is a town there is a windmill, and its sails turn.
 *
 *   sky      a hot-air balloon, and now and then a paper plane
 *   meadow   the balloon, and two butterflies near the grass
 *   dusk     the balloon, and fireflies
 *   seaside  a boat sailing along the horizon, and gulls
 *
 * Each is one small drawing, painted once; CSS carries it across the page
 * (care-package.css, "the world"). Nothing here runs per frame, nothing takes
 * a tap, and with reduced motion on none of it is shown. `extras: false` in
 * the config turns all of it off.
 */
export default function World({ scene }: { scene: D.Scene }) {
  const flies = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: 9 }, (_, i) => ({ i, left: 6 + r() * 88, top: 44 + r() * 46, dur: 7 + r() * 8, blink: 2.2 + r() * 2.6, delay: -r() * 12, dx: (r() - 0.5) * 60, dy: -10 - r() * 34 }));
  }, []);
  const pink = useMemo(() => D.butterfly(INK.rose), []);
  const gold = useMemo(() => D.butterfly(INK.butter), []);
  const gullUp = useMemo(() => D.gull("up"), []);
  const gullDown = useMemo(() => D.gull("down"), []);

  // the windmill is painted into the backdrop; its sails go on top, here,
  // at the same spot, so they can turn
  const [win, setWin] = useState<[number, number] | null>(null);
  useEffect(() => {
    const read = () => setWin([window.innerWidth, window.innerHeight]);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const mill = win ? D.windmillSpot(win[0], win[1], scene) : null;

  return (
    <div className="cp-world" aria-hidden>
      {mill && (
        <div className="cp-sails" style={{ left: mill.x - 24 * mill.u, top: mill.top - 24 * mill.u, width: 48 * mill.u }}>
          <div>
            <Drawing draw={D.sails} vb={D.SAILS_VB} seed={74} />
          </div>
        </div>
      )}
      {scene !== "seaside" && (
        <div className="cp-balloon">
          <div>
            <Drawing draw={D.balloon} vb={D.BALLOON_VB} seed={60} />
          </div>
        </div>
      )}

      {scene === "sky" && (
        <div className="cp-plane">
          <Drawing draw={D.paperPlane} vb={D.PLANE_VB} seed={61} />
        </div>
      )}

      {scene === "meadow" &&
        [pink, gold].map((draw, i) => (
          <div key={i} className="cp-butterfly" data-n={i}>
            <div>
              <Drawing draw={draw} vb={D.BUTTERFLY_VB} seed={62 + i} />
            </div>
          </div>
        ))}

      {scene === "dusk" &&
        flies.map((f) => (
          <div
            key={f.i}
            className="cp-firefly"
            style={{ left: `${f.left}%`, top: `${f.top}%`, animationDuration: `${f.dur}s, ${f.blink}s`, animationDelay: `${f.delay}s, ${f.delay}s`, "--dx": `${f.dx}px`, "--dy": `${f.dy}px` } as React.CSSProperties}
          >
            <Drawing draw={D.firefly} vb={D.FIREFLY_VB} seed={64} />
          </div>
        ))}

      {scene === "seaside" && (
        <>
          <div className="cp-boat">
            <div>
              <Drawing draw={D.sailboat} vb={D.BOAT_VB} seed={65} />
            </div>
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="cp-gull" data-n={i}>
              {/* two drawings, shown in turn: wings up, wings down */}
              <Drawing draw={gullUp} vb={D.GULL_VB} seed={66 + i} />
              <Drawing draw={gullDown} vb={D.GULL_VB} seed={68 + i} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/** A shooting star, where the dusk sky was tapped. It draws itself and goes. */
export function ShootingStar({ x, y }: { x: number; y: number }) {
  return (
    <div className="cp-star" style={{ left: x, top: y }} aria-hidden>
      <Drawing draw={D.shootingStar} vb={D.STAR_VB} seed={70} drawIn={0.45} />
    </div>
  );
}

/**
 * The bird. It flies in once the box has landed, sits on the bow, and leaves
 * when the box is opened. Three small drawings: sitting, and the two halves
 * of a flap, which CSS swaps while it is in the air.
 */
export function Bird({ state, onPoke }: { state: "coming" | "sitting" | "going"; onPoke: () => void }) {
  const sit = useMemo(() => D.bird("sit"), []);
  const up = useMemo(() => D.bird("up"), []);
  const down = useMemo(() => D.bird("down"), []);
  return (
    <button type="button" className="cp-bird" data-state={state} onClick={onPoke} aria-label="a little bird">
      <span className="cp-bird-sit">
        <Drawing draw={sit} vb={D.BIRD_VB} seed={71} />
      </span>
      <span className="cp-bird-up">
        <Drawing draw={up} vb={D.BIRD_VB} seed={72} />
      </span>
      <span className="cp-bird-down">
        <Drawing draw={down} vb={D.BIRD_VB} seed={73} />
      </span>
    </button>
  );
}
