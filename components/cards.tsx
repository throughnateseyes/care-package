"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { config } from "@/care-package.config";
import DinnerScene from "./DinnerScene";
import { DrawnSleeve, Handbag, INK, SprigG, WaxSeal } from "./art";
import type { Song } from "./useJukebox";

const SPRING = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 } as const;

function smsHref(text: string) {
  return `sms:${config.redeemTo}?&body=${encodeURIComponent(text)}`;
}

/**
 * The card every gift opens into. It grows out of the gift it came from:
 * `from` is that gift's centre, and the card starts there, small, and springs
 * to the middle of the screen — so it reads as the object opening up, not as
 * a dialog arriving.
 */
export function Card({
  label,
  from,
  onClose,
  onSettled,
  children,
  wide,
}: {
  label: string;
  from: { x: number; y: number };
  onClose: () => void;
  onSettled?: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [o, setO] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    setO({ x: from.x - window.innerWidth / 2, y: from.y - window.innerHeight / 2 });
  }, [from.x, from.y]);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div className="cp-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.28 } }} onClick={onClose}>
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        className={`cp-card ${wide ? "wide" : ""}`}
        initial={{ x: o.x, y: o.y, scale: 0.28, opacity: 0, rotate: -4 }}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
        exit={{ x: o.x, y: o.y, scale: 0.3, opacity: 0, rotate: 3, transition: { duration: 0.32, ease: [0.4, 0, 0.7, 0.2] } }}
        transition={SPRING}
        onAnimationComplete={onSettled}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="cp-close" onClick={onClose} aria-label="close">
          <svg viewBox="0 0 12 12" aria-hidden>
            <path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />
          </svg>
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Content inside a card arrives just after the card does, line by line. */
const rise = (i: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.22 + i * 0.08, duration: 0.5, ease: [0.22, 0.8, 0.2, 1] as [number, number, number, number] },
});

/* ------------------------------------------------------------- dinner */

export function DinnerCard() {
  const c = config.dinner;
  return (
    <>
      <motion.h2 className="cp-card-title" {...rise(0)}>
        {c.title}
      </motion.h2>
      <motion.div className="cp-dinner-frame" {...rise(1)}>
        <DinnerScene />
      </motion.div>
      <motion.p className="cp-card-body" {...rise(2)}>
        {c.body}
      </motion.p>
      {c.ps && (
        <motion.div className="cp-ps" {...rise(3)}>
          <Handbag />
          <span>{c.ps}</span>
        </motion.div>
      )}
      <motion.a className="cp-redeem" href={smsHref(c.redeemText)} {...rise(4)}>
        {c.redeem}
      </motion.a>
    </>
  );
}

/* -------------------------------------------------------------- movie */

function Ticket({ seat, no }: { seat: string; no: string }) {
  const c = config.movie;
  return (
    <div className="cp-ticket">
      <div className="cp-ticket-main">
        <div className="cp-ticket-top">
          <span>{c.cinema}</span>
          <span>admit one</span>
        </div>
        <div className="cp-ticket-film">{c.film}</div>
        <div className="cp-ticket-fields">
          <div>
            <i>date</i>whenever
          </div>
          <div>
            <i>time</i>any
          </div>
          <div>
            <i>seat</i>
            {seat}
          </div>
        </div>
        <div className="cp-ticket-code" aria-hidden>
          {Array.from({ length: 34 }, (_, i) => (
            <b key={i} style={{ width: [1, 2, 1, 3, 1, 1, 2][i % 7] }} />
          ))}
        </div>
      </div>
      <div className="cp-ticket-stub">
        <span className="cp-stub-label">cinema</span>
        <span className="cp-stub-big">{no}</span>
        <span className="cp-stub-label">no expiry</span>
      </div>
    </div>
  );
}

export function MovieCard() {
  const c = config.movie;
  return (
    <>
      <motion.h2 className="cp-card-title" {...rise(0)}>
        {c.title}
      </motion.h2>
      <div className="cp-tickets">
        <motion.div
          className="cp-ticket-wrap back"
          initial={{ y: 30, rotate: 0, opacity: 0 }}
          animate={{ y: 0, rotate: -3, opacity: 1 }}
          transition={{ ...SPRING, delay: 0.42 }}
        >
          <Ticket seat={c.seats[0]} no="1" />
        </motion.div>
        <motion.div
          className="cp-ticket-wrap front"
          initial={{ y: -10, rotate: 0, opacity: 0 }}
          animate={{ y: 0, rotate: 2, opacity: 1 }}
          transition={{ ...SPRING, delay: 0.24 }}
        >
          <Ticket seat={c.seats[1]} no="2" />
        </motion.div>
      </div>
      <motion.p className="cp-card-body" {...rise(3)}>
        {c.body}
      </motion.p>
      <motion.a className="cp-redeem" href={smsHref(c.redeemText)} {...rise(4)}>
        {c.redeem}
      </motion.a>
    </>
  );
}

/* -------------------------------------------------------------- music */

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function MusicCard({ song, dock }: { song: Song; dock: (el: HTMLElement | null) => void }) {
  const c = config.song;
  const sleeve = useRef<HTMLDivElement>(null);
  const [nudge, setNudge] = useState(false);

  // If a tap on our button did not start it within a beat, say where to tap.
  const tryPlay = useCallback(() => {
    song.play();
    window.setTimeout(() => setNudge(true), 1400);
  }, [song]);

  useEffect(() => {
    if (song.playing) setNudge(false);
  }, [song.playing]);

  useEffect(() => {
    const el = sleeve.current;
    dock(el);
    return () => dock(null);
  }, [dock]);

  const pct = song.time.d ? (song.time.t / song.time.d) * 100 : 0;

  return (
    <>
      <motion.p className="cp-hand cp-music-note" {...rise(0)}>
        {c.note}
      </motion.p>
      <motion.div className="cp-record" data-playing={song.playing} {...rise(1)}>
        <div className="cp-vinyl" aria-hidden>
          <svg viewBox="-50 -50 100 100">
            <circle r={49} fill="#2b2425" />
            {[44, 40, 36, 32, 28, 24].map((r) => (
              <circle key={r} r={r} fill="none" stroke="#3d3435" strokeWidth={0.8} />
            ))}
            <path d="M-30 -30 A42 42 0 0 1 -4 -42" stroke="#6e6264" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            <path d="M30 30 A42 42 0 0 1 4 42" stroke="#4e4446" strokeWidth={2} fill="none" strokeLinecap="round" />
            <circle r={16} fill="#f2b4bf" />
            <g transform="translate(0 4) scale(0.7)">
              <SprigG seed={88} h={22} x={0} y={0} />
            </g>
            <circle r={1.6} fill="#2b2425" />
          </svg>
        </div>
        <div className="cp-sleeve" ref={sleeve}>
          {c.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.cover} alt={`${c.title} — ${c.artist}`} draggable={false} />
          ) : (
            <svg viewBox="0 0 100 100" role="img" aria-label={`${c.title} — ${c.artist}`}>
              <DrawnSleeve />
            </svg>
          )}
          <AnimatePresence>
            {!song.playing && (
              <motion.span className="cp-sleeve-play" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                <svg viewBox="0 0 20 20" aria-hidden>
                  <path d="M7 5 L15 10 L7 15 Z" fill="currentColor" />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.div className="cp-player" {...rise(2)}>
        <button
          type="button"
          className="cp-playbtn"
          onClick={song.playing ? song.pause : tryPlay}
          aria-label={song.playing ? `pause ${c.title}` : `play ${c.title}`}
        >
          {song.playing ? (
            <svg viewBox="0 0 20 20" aria-hidden>
              <rect x={5} y={4} width={3.4} height={12} rx={1} fill="currentColor" />
              <rect x={11.6} y={4} width={3.4} height={12} rx={1} fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" aria-hidden>
              <path d="M7 4.5 L16 10 L7 15.5 Z" fill="currentColor" />
            </svg>
          )}
        </button>
        <div className="cp-track">
          <div className="cp-track-name">
            {c.title} <span>· {c.artist}</span>
          </div>
          <div className="cp-bar">
            <i style={{ width: `${pct}%` }} />
          </div>
          <div className="cp-times">
            <span>{fmt(song.time.t)}</span>
            <span>{song.time.d ? fmt(song.time.d) : c.length}</span>
          </div>
        </div>
      </motion.div>
      <p className="cp-credit" aria-live="polite">
        {nudge && !song.playing ? "tap the record sleeve to start it ♡" : c.credit}
      </p>
    </>
  );
}

/* ------------------------------------------------------------- letter */

/**
 * The letter comes out of its envelope in one movement. Sealed; the seal
 * pops and the flap lifts; the first page slides up out of the pocket (it is
 * IN the envelope — clipped at the envelope's bottom edge and behind its
 * front, so only what has cleared the top shows); then it lifts free and
 * grows to the width of the card while the envelope drops away. The page is
 * the same element throughout — `layoutId` carries it from inside the
 * envelope to the reading position, so nothing swaps under the reader's eye.
 *
 * Two kinds of page, from care-package.config.ts:
 *  - TYPED (the default): the paragraphs set on lined paper in the
 *    handwriting face. Every size on the page is a fraction of its width
 *    (container query units), so the small page in the envelope and the big
 *    one in the card wrap identically and the grow is one smooth scale.
 *  - PHOTOS: pictures of a real handwritten letter. Handwriting is small at
 *    phone width, so a tap opens a page full-screen, where a tap zooms in to
 *    where it lands and pinching works as usual.
 */

/** The pocket: two side flaps that overlap past the middle, and the bottom
 *  flap over both, so no seam is left for the page to show through. */
function EnvelopeFront() {
  return (
    <svg className="cp-env-front" viewBox="0 0 300 190" preserveAspectRatio="none" aria-hidden>
      <path d="M2 4 L160 106 L2 188 Z" fill="#fff6ea" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M298 4 L140 106 L298 188 Z" fill="#fff6ea" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M2 188 L150 92 L298 188 Z" fill="#fbefdf" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

/** The typed letter, on a sheet of lined notebook paper. */
function TypedPage({ className }: { className: string }) {
  const c = config.letter;
  return (
    <div className={`cp-paper ${className}`}>
      <div className="cp-paper-text cp-hand">
        {c.date && <p className="cp-paper-date">{c.date}</p>}
        <p>{c.greeting}</p>
        {c.paragraphs.map((p, i) => (
          <p key={i} className="cp-paper-para">
            {p}
          </p>
        ))}
        <p className="cp-paper-sign">{c.signoff}</p>
      </div>
    </div>
  );
}

export function LetterCard() {
  const c = config.letter;
  const photos = c.photos;
  const first = photos[0];
  // 0 sealed · 1 flap up · 2 paper sliding out · 3 reading
  const [stage, setStage] = useState(0);
  const [viewing, setViewing] = useState<string | null>(null);

  useEffect(() => {
    const next = [1000, 650, 1500][stage];
    if (next === undefined) return;
    const id = window.setTimeout(() => setStage((s) => s + 1), next);
    return () => window.clearTimeout(id);
  }, [stage]);

  const layout = { layout: { type: "spring", stiffness: 140, damping: 22, mass: 1 } } as const;
  const paper = (inside: boolean) =>
    first ? (
      <motion.img
        layoutId="cp-letter-page"
        src={first}
        alt={inside ? "" : `a handwritten letter from ${config.from}, page 1`}
        draggable={false}
        className={inside ? "cp-env-page" : "cp-letter-img"}
        transition={layout}
      />
    ) : (
      <motion.div layoutId="cp-letter-page" transition={layout} className={inside ? "cp-env-page" : "cp-letter-typed"}>
        <TypedPage className={inside ? "" : "big"} />
      </motion.div>
    );

  return (
    <>
      {/* steps aside while the page rises through where it sits */}
      <motion.h2 className="cp-card-title" initial={{ opacity: 0, y: 10 }} animate={{ opacity: stage === 2 ? 0 : 1, y: 0 }} transition={{ duration: 0.45 }}>
        {c.title}
      </motion.h2>
      {stage < 3 ? (
        <motion.div className="cp-env" data-stage={stage} onClick={() => setStage((s) => Math.max(s, 1))} {...rise(1)}>
          <div className="cp-env-back" />
          <div className="cp-env-pocket">{paper(true)}</div>
          <EnvelopeFront />
          <div className="cp-env-flap">
            <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden>
              <path d="M2 2 L150 112 L298 2 Z" fill="#f8e7d2" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            </svg>
          </div>
          <div className="cp-env-seal">
            <svg viewBox="-14 -14 28 28" aria-hidden>
              <WaxSeal cx={0} cy={0} r={12} />
            </svg>
          </div>
        </motion.div>
      ) : (
        <div className="cp-letter">
          <motion.div className="cp-env-gone" initial={{ y: 0, opacity: 1 }} animate={{ y: 90, opacity: 0 }} transition={{ duration: 0.55, ease: [0.4, 0, 1, 1] }} aria-hidden>
            <div className="cp-env-back" />
            <EnvelopeFront />
          </motion.div>
          {first ? (
            <>
              <button type="button" className="cp-letter-btn" onClick={() => setViewing(first)} aria-label="read page 1 up close">
                {paper(false)}
              </button>
              {photos.slice(1).map((src, i) => (
                <motion.button
                  key={src}
                  type="button"
                  className="cp-letter-btn more"
                  onClick={() => setViewing(src)}
                  aria-label={`read page ${i + 2} up close`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.15, duration: 0.6 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`a handwritten letter from ${config.from}, page ${i + 2}`} className="cp-letter-img" draggable={false} />
                </motion.button>
              ))}
              <motion.p className="cp-hand cp-letter-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
                tap to read it up close ♡
              </motion.p>
            </>
          ) : (
            paper(false)
          )}
        </div>
      )}

      <AnimatePresence>{viewing && <LetterViewer src={viewing} onClose={() => setViewing(null)} />}</AnimatePresence>
    </>
  );
}

/** Full-screen reading for a photographed page. A tap toggles between fitting
 *  the screen and 2.2×, zooming toward wherever it landed; native pinch still
 *  works on top. */
function LetterViewer({ src, onClose }: { src: string; onClose: () => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const Z = 2.2;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = scroller.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const fx = (e.clientX - r.left + el.scrollLeft) / el.scrollWidth;
    const fy = (e.clientY - r.top + el.scrollTop) / el.scrollHeight;
    const next = !zoomed;
    setZoomed(next);
    requestAnimationFrame(() => {
      el.scrollLeft = fx * el.scrollWidth - (e.clientX - r.left);
      el.scrollTop = fy * el.scrollHeight - (e.clientY - r.top);
    });
  };

  return (
    <motion.div className="cp-viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div ref={scroller} className="cp-viewer-scroll">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`a handwritten letter from ${config.from}`} onClick={toggle} style={{ width: zoomed ? `${Z * 100}%` : "100%" }} draggable={false} />
      </div>
      <button type="button" className="cp-close cp-viewer-close" onClick={onClose} aria-label="close the letter">
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />
        </svg>
      </button>
      <p className="cp-hand cp-viewer-hint">{zoomed ? "tap to see the whole page" : "tap to zoom in"}</p>
    </motion.div>
  );
}
