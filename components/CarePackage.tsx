"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { config, type GiftId } from "@/care-package.config";
import { Bloom, DriftingPetals, Sprig } from "./Breath";
import { Backdrop, BoxBody, BoxLid, Clouds, DinnerGift, EnvelopeGift, FlowersGift, MusicGift, Shadow, TicketsGift, TitlePlate, Truck, useScene } from "./art";
import Drawing from "./Drawing";
import { HEART_VB, TITLE_STYLES, heartMark, road, type Scene, type TitleStyle } from "./drawings";
import { Card, DinnerCard, LetterCard, MovieCard, MusicCard } from "./cards";
import FlowerMoment from "./FlowerMoment";
import World, { Bird, ShootingStar } from "./World";
import { useJukebox } from "./useJukebox";
import { sfx } from "./sfx";

/**
 * The care package: it arrives by truck.
 *
 * The order of things: one quiet line, they tap, a little truck with their
 * name on the side drives in, the back door swings open and a box hops out
 * toward them, the truck honks and leaves. They tap the box; the lid pops off,
 * petals spill out, and five gifts float up and settle around it.
 * Each one opens into a card. The truck delivers on EVERY visit: remembering
 * the box was opened and skipping to it reads as the truck being broken.
 *
 * Every word comes from care-package.config.ts.
 *
 * Positions are fractions of the STAGE — a phone-shaped column, at most 500px
 * wide, the height of the screen — so a laptop shows the same composition as
 * a phone, with sky either side. Choreography is motion values driven by
 * `animate()`, awaited step by step: it reads top to bottom as a shot list.
 */

type Phase = "intro" | "deliver" | "arrived" | "opening" | "open";

/**
 * TWO COMPOSITIONS, not one stretched. A phone held upright gets the tall one:
 * gifts in two rows above the box. Anything wider than it is tall (a laptop,
 * a phone on its side) gets the wide one: the gifts in an arc over the box,
 * symmetric about the middle. Every size is capped by BOTH dimensions — the
 * first version sized from width alone, and a short laptop window pushed the
 * top row off the screen.
 */
type Slot = { x: number; y: number };
/** Once the lid is off it lies to the box's left, so the open box moves this
 *  far right (× its size) to keep the pair, together, on the centre line. */
const OPEN_SHIFT = 0.3;

type Layout = { slots: Record<GiftId, Slot>; boxY: number; roadY: number; boxS: number; giftS: number; truckW: number };

/** How far under the title a gift keeps: it floats up 9px and its drawing
 *  pokes a little past its square, and then there is some air. */
const UNDER_TITLE = 18;

/**
 * `titleEnd` is where the title's tag really ends, in px from the top of the
 * stage, MEASURED once it is on screen (Title, below). It used to be guessed
 * from the screen's height, and the guess went stale the day the tag grew: on
 * every phone the top two gifts floated up behind it, worst in an in-app
 * browser, where the screen is shorter. Before the tag exists (the intro, the
 * delivery) the guess stands in; nothing is placed from it by then.
 */
function layoutFor(W: number, H: number, wide: boolean, titleEnd: number | null): Layout {
  if (wide) {
    const g = Math.min(H * 0.21, W * 0.14, 160);
    // the three gifts in the middle of the arc pass under the title: on a
    // short window (a phone on its side) they start below it
    const top = titleEnd === null ? 0 : (titleEnd + UNDER_TITLE + g / 2) / H;
    const mid = Math.max(0.39, top);
    return {
      slots: {
        music: { x: 0.16, y: 0.62 },
        dinner: { x: 0.31, y: mid + 0.04 },
        letter: { x: 0.5, y: mid },
        movie: { x: 0.69, y: mid + 0.04 },
        flowers: { x: 0.84, y: 0.62 },
      },
      boxY: 0.76,
      roadY: 0.55,
      boxS: Math.min(H * 0.27, W * 0.2, 200),
      giftS: g,
      truckW: Math.min(W * 0.4, H * 0.6, 380),
    };
  }
  // The rows of gifts start below the title's tag and close up a little on a
  // short phone, never under it.
  const g = Math.min(W * 0.3, H * 0.15, 140);
  const tag = titleEnd ?? Math.max(28, H * 0.054) + 118;
  const y1 = Math.max(0.262, (tag + UNDER_TITLE + g / 2) / H);
  const y2 = Math.max(0.45, y1 + (g * 0.98) / H);
  const y3 = Math.max(0.575, y2 + (g * 0.72) / H);
  return {
    slots: {
      // mirrored pairs: each left gift has a right twin at 1 − x, same y
      dinner: { x: 0.26, y: y1 },
      movie: { x: 0.74, y: y1 },
      letter: { x: 0.5, y: y2 },
      music: { x: 0.235, y: y3 },
      flowers: { x: 0.765, y: y3 },
    },
    boxY: 0.75,
    roadY: 0.52,
    boxS: Math.min(W * 0.44, H * 0.24, 196),
    giftS: g,
    truckW: Math.min(W * 0.72, H * 0.42, 340),
  };
}
const ORDER: GiftId[] = ["letter", "dinner", "movie", "music", "flowers"];
const LABEL: Record<GiftId, string> = {
  dinner: config.dinner.label,
  movie: config.movie.label,
  music: config.song.label,
  letter: config.letter.label,
  flowers: config.flowers.label,
};
const ART: Record<GiftId, () => React.JSX.Element> = {
  dinner: DinnerGift,
  movie: TicketsGift,
  music: MusicGift,
  letter: EnvelopeGift,
  flowers: FlowersGift,
};


function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 390, h: 760, wide: false });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // which composition is decided by the WINDOW's shape (the same test as the
    // stage's width rule in care-package.css), not the stage's
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight, wide: window.innerWidth > window.innerHeight * 1.05 });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, ...size };
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
const buzz = (ms = 10) => {
  try {
    navigator.vibrate?.(ms);
  } catch {}
};

export default function CarePackage() {
  const stage = useStage();
  const { w: W, h: H } = stage;
  const [titleEnd, setTitleEnd] = useState<number | null>(null);
  const L = layoutFor(W, H, stage.wide, titleEnd);
  const [phase, setPhase] = useState<Phase>("intro");
  const [instant, setInstant] = useState(false);
  const [run, setRun] = useState(0);
  const [card, setCard] = useState<{ id: GiftId; from: { x: number; y: number } } | null>(null);
  const [opened, setOpened] = useState<Set<GiftId>>(new Set());
  const [blooms, setBlooms] = useState<{ id: number; x: number; y: number; n: number }[]>([]);
  const reduced = useRef(false);
  const scene = useScene();
  // THE ENDING. When the last of the five gifts has been opened and its card
  // put away, the title's tag turns over to show who it is from, and the bird
  // comes back to sit on it (Title, below). Nothing else on the page moves.
  const [ended, setEnded] = useState(false);
  const [stars, setStars] = useState<{ id: number; x: number; y: number }[]>([]);

  // One player, two songs (useSong.ts says why one): "wind of tomorrow" from
  // their first tap, "our own summer" while the record is open.
  const jb = useJukebox(config.background, config.song);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const bloomAt = useCallback((x: number, y: number, n = 22) => {
    const id = Date.now() + Math.random();
    setBlooms((b) => [...b.slice(-5), { id, x, y, n }]);
    window.setTimeout(() => setBlooms((b) => b.filter((i) => i.id !== id)), 7000);
  }, []);

  // Build the player straight away, so the tap that opens the package can
  // start it without waiting on a network round trip.
  useEffect(() => {
    void jb.prepare();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // THE INTRO ONLY ASKS FOR THE TAP ONCE THE PLAYER CAN TAKE IT. The player
  // says it is ready a beat before it will actually start from a tap: an
  // early tap landed in it, did nothing, and left the intro stuck. And a tap
  // that reaches the page instead cannot start the sound on an iPhone at all.
  // So "tap anywhere" appears, and taps count, once the player has settled —
  // or after 4s regardless, so a blocked YouTube never strands them (the
  // package still opens, just without the music).
  const [settled, setSettled] = useState(false);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    if (!jb.ready) return;
    const id = window.setTimeout(() => setSettled(true), 1200);
    return () => window.clearTimeout(id);
  }, [jb.ready]);
  useEffect(() => {
    const id = window.setTimeout(() => setWaited(true), 4000);
    return () => window.clearTimeout(id);
  }, []);
  const tapReady = settled || waited;

  // and if the music has not started a moment after the intro opens, ask again
  const playingRef = useRef(jb.playing);
  playingRef.current = jb.playing;
  const playBgRef = useRef(jb.playBg);
  playBgRef.current = jb.playBg;

  const begin = useCallback(() => {
    if (phase !== "intro") return;
    sfx.unlock();
    if (!jb.playing) jb.playBg();
    for (const ms of [1500, 4000]) window.setTimeout(() => !playingRef.current && playBgRef.current(), ms);
    if (reduced.current) {
      setInstant(true);
      setPhase("open");
    } else {
      setPhase("deliver");
    }
  }, [phase, jb]);

  // ON iOS THE FIRST TAP LANDS IN THE PLAYER ITSELF, not on our button: until
  // it has played once, its iframe covers the intro (see placeAt), because iOS
  // will not start a cross-origin player from a tap on the page around it. So
  // the intro also opens when the player starts, or when focus moves into it.
  const beginRef = useRef(begin);
  beginRef.current = begin;
  useEffect(() => {
    if (phase === "intro" && jb.playing) beginRef.current();
  }, [phase, jb.playing]);
  useEffect(() => {
    if (phase !== "intro") return;
    const onBlur = () =>
      window.setTimeout(() => {
        if (document.activeElement?.tagName === "IFRAME") beginRef.current();
      }, 0);
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [phase]);

  useEffect(() => {
    if (ended || phase !== "open" || card || opened.size < ORDER.length || !config.ending.sign) return;
    const id = window.setTimeout(() => setEnded(true), 1500);
    return () => window.clearTimeout(id);
  }, [ended, phase, card, opened]);

  const replay = useCallback(() => {
    setCard(null);
    setInstant(false);
    setRun((r) => r + 1);
    setPhase("deliver");
  }, []);

  const openGift = useCallback(
    (id: GiftId, el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const from = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      buzz(8);
      if (id === "flowers") {
        // the flowers do not open into a card: they are handed over
        sfx.sparkle();
        bloomAt(from.x, from.y);
      } else {
        // the record starts the moment they pick it up; no play button
        if (id === "music") jb.playSong();
        sfx.open();
      }
      setCard({ id, from });
      setOpened((s) => new Set(s).add(id));
    },
    [bloomAt, jb],
  );

  const closeCard = useCallback(() => {
    // "our own summer" belongs to its card: closing it hands back to the
    // first song, from where that one left off
    if (card?.id === "music") jb.playBg();
    setCard(null);
  }, [card, jb]);

  // where the player sits: over the intro, over the record sleeve while its
  // song is not playing, or parked
  const [sleeveEl, setSleeveEl] = useState<HTMLElement | null>(null);
  const place = phase === "intro" && settled && !jb.started ? "intro" : sleeveEl && !jb.songOn ? "sleeve" : "park";
  usePlacement(jb.holder, place, sleeveEl);

  return (
    <main
      className="cp-root"
      data-card={card ? card.id : undefined}
      // a tap on bare paper, once the box is open, throws a few petals
      onPointerDown={(e) => {
        if (phase !== "open" || card) return;
        if ((e.target as HTMLElement).closest("button, a, .cp-gift, .cp-box")) return;
        sfx.tick();
        // at dusk, a tap on the sky is a shooting star
        if (scene === "dusk" && config.extras && e.clientY < window.innerHeight * 0.36) {
          const id = Date.now();
          setStars((s) => [...s.slice(-3), { id, x: e.clientX, y: e.clientY }]);
          window.setTimeout(() => setStars((s) => s.filter((i) => i.id !== id)), 1600);
          return;
        }
        bloomAt(e.clientX, e.clientY, 7);
      }}
    >
      <Backdrop scene={scene} />
      <Clouds />
      {config.extras && <World scene={scene} />}
      {stars.map((s) => (
        <ShootingStar key={s.id} x={s.x} y={s.y} />
      ))}
      <DriftingPetals />

      <div className="cp-stage" ref={stage.ref}>
        <Title phase={phase} ready={tapReady} onBegin={begin} scene={scene} ended={ended} still={reduced.current} onTurned={bloomAt} onPlaced={setTitleEnd} />

        <Delivery
          key={run}
          W={W}
          H={H}
          L={L}
          phase={phase}
          instant={instant}
          setPhase={setPhase}
          onOpened={bloomAt}
        />

        {phase === "open" &&
          ORDER.map((id, i) => (
            <Gift
              key={`${run}-${id}`}
              id={id}
              i={i}
              W={W}
              H={H}
              L={L}
              instant={instant}
              opened={opened.has(id)}
              onOpen={openGift}
            />
          ))}

        <AnimatePresence>
          {phase === "open" && (
            <motion.button
              type="button"
              className="cp-replay cp-cue"
              onClick={replay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: instant ? 1.2 : 3.2, duration: 0.8 } }}
              exit={{ opacity: 0 }}
            >
              {config.box.replay} ↺
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {blooms.map((b) => (
        <Bloom key={b.id} {...b} />
      ))}

      <AnimatePresence>
        {card?.id === "flowers" && <FlowerMoment key="flowers" from={card.from} onClose={closeCard} />}
        {card && card.id !== "flowers" && (
          <Card key={card.id} label={LABEL[card.id]} from={card.from} onClose={closeCard} wide={card.id === "dinner" || card.id === "letter"}>
            {card.id === "dinner" && <DinnerCard onToast={bloomAt} />}
            {card.id === "movie" && <MovieCard />}
            {card.id === "music" && <MusicCard song={jb.songView} dock={setSleeveEl} />}
            {card.id === "letter" && <LetterCard />}
          </Card>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase !== "intro" && (
          <motion.button
            type="button"
            className="cp-sound"
            data-on={jb.playing && !jb.muted}
            onClick={jb.playing ? jb.toggleMute : jb.playBg}
            aria-label={jb.playing && !jb.muted ? "mute the music" : "play the music"}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1, transition: { delay: 0.8 } }}
            exit={{ opacity: 0 }}
          >
            <svg viewBox="0 0 20 20" aria-hidden>
              <path d="M8 14.5 V4.5 L15 3 V13" stroke="currentColor" strokeWidth={1.6} fill="none" strokeLinejoin="round" />
              <ellipse cx={6.2} cy={14.6} rx={2.2} ry={1.7} fill="currentColor" />
              <ellipse cx={13.2} cy={13.1} rx={2.2} ry={1.7} fill="currentColor" />
              <path className="cp-sound-off" d="M3 3 L17 17" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      <div className="cp-yt" ref={jb.holder} aria-hidden />
    </main>
  );
}

/**
 * Puts the player where it needs to be, by writing its style directly — never
 * through React state. The first version set state on every animation frame
 * while it followed a bobbing gift, which re-rendered the whole page sixty
 * times a second for as long as the box was open; that was most of the lag.
 *
 *  - intro: over the whole screen, 120px past it at both ends so YouTube's
 *    title bar and links sit off-screen; what is under their finger is the
 *    video, and a tap there plays it.
 *  - sleeve: over the record sleeve, followed each frame while the card is
 *    open (it springs in, and it can scroll), at least 200×200.
 *  - park: out of the way.
 */
function usePlacement(holder: React.RefObject<HTMLDivElement | null>, place: "intro" | "sleeve" | "park", sleeve: HTMLElement | null) {
  useEffect(() => {
    const h = holder.current;
    if (!h) return;
    const set = (s: Partial<CSSStyleDeclaration>) => Object.assign(h.style, s);
    if (place === "intro") {
      set({ left: "0px", top: "-120px", width: "100vw", height: "calc(100dvh + 240px)", opacity: "0.004", pointerEvents: "auto", zIndex: "26" });
      return;
    }
    if (place === "park" || !sleeve) {
      set({ left: "0px", top: "0px", width: "200px", height: "200px", opacity: "0", pointerEvents: "none", zIndex: "-1" });
      return;
    }
    set({ opacity: "0.004", pointerEvents: "auto", zIndex: "80" });
    let raf = 0;
    let last = "";
    const tick = () => {
      const r = sleeve.getBoundingClientRect();
      const k = `${r.left | 0},${r.top | 0},${r.width | 0}`;
      if (k !== last) {
        last = k;
        set({ left: `${r.left}px`, top: `${r.top}px`, width: `${Math.max(200, r.width)}px`, height: `${Math.max(200, r.height)}px` });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [holder, place, sleeve]);
}

/* ---------------------------------------------------------------- title */

/**
 * Two things, never at once. Before the tap: one quiet line saying something
 * is coming. The name is NOT here — the truck brings it, painted on its side,
 * and only once the truck has driven off does the name write itself across
 * the top of the page, where it stays. Saying it twice in the first ten
 * seconds made both of them smaller.
 */
function Title({
  phase,
  ready,
  onBegin,
  scene,
  ended,
  still,
  onTurned,
  onPlaced,
}: {
  phase: Phase;
  ready: boolean;
  onBegin: () => void;
  scene: Scene;
  ended: boolean;
  still: boolean;
  onTurned: (x: number, y: number) => void;
  /** where the title's plate ends, in px from the top of the stage */
  onPlaced: (bottom: number) => void;
}) {
  // ?title=tag on the address tries a treatment without editing the config
  const [kind, setKind] = useState<TitleStyle>(config.titleStyle);
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("title") as TitleStyle | null;
    if (want && TITLE_STYLES.includes(want)) setKind(want);
  }, []);

  // THE TAG HAS A BACK. At the ending it turns over: it narrows to nothing,
  // the words are changed while it is edge on, and it widens again. A squash
  // across, not a 3D rotation, because that is all a flat tag turning on its
  // string looks like from the front. After that, a tap turns it either way.
  const face = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState<"front" | "back">("front");
  const turning = useRef(false);
  const turn = useCallback(
    async (to: "front" | "back", celebrate = false) => {
      const el = face.current;
      if (turning.current) return;
      if (!el || still) return void setSide(to);
      turning.current = true;
      sfx.tick();
      await animate(el, { scaleX: 0 }, { duration: 0.2, ease: [0.5, 0, 1, 0.6] });
      setSide(to);
      await animate(el, { scaleX: 1 }, { duration: 0.34, ease: [0.2, 0.9, 0.3, 1.25] });
      turning.current = false;
      if (celebrate) {
        const r = el.getBoundingClientRect();
        sfx.sparkle();
        onTurned(r.left + r.width / 2, r.top + r.height * 0.5);
      }
    },
    [still, onTurned],
  );
  // the bird comes first, and the tag turns as it lands
  const [bird, setBird] = useState<"coming" | "sitting" | null>(null);
  const did = useRef(false);
  useEffect(() => {
    if (!ended || did.current) return;
    did.current = true;
    if (still) {
      setBird("sitting");
      setSide("back");
      return;
    }
    setBird("coming");
  }, [ended, still]);

  const intro = phase === "intro";
  const header = phase === "arrived" || phase === "opening" || phase === "open";

  // TELL THE PAGE WHERE THE TITLE ENDS, so the gifts can start below it
  // (layoutFor). Read from the layout boxes, not getBoundingClientRect: the
  // tag sways and turns over, and neither should move a gift. Read again
  // whenever the tag or the window changes size.
  const head = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = face.current;
    const top = head.current;
    if (!header || !el || !top) return;
    const read = () => {
      let y = el.offsetHeight;
      for (let n: HTMLElement | null = el; n && n !== top.offsetParent; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      onPlaced(Math.round(y));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    window.addEventListener("resize", read);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [header, kind, onPlaced]);

  const back = side === "back";
  const canTurn = ended && phase === "open";
  const line = back ? config.ending.line : config.box.afterOpen;
  return (
    <>
      <AnimatePresence>
        {intro && (
          <motion.button
            type="button"
            className="cp-begin"
            onClick={() => ready && onBegin()}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            aria-label="open your care package"
          >
            <Sprig seed={31} height={96} lean={-0.15} grow delay={0.4} className="cp-begin-sprig" />
            <span className="cp-hand cp-begin-line">{config.intro.line}</span>
            {ready && <span className="cp-cue cp-begin-label">{config.intro.tap}</span>}
          </motion.button>
        )}
      </AnimatePresence>

      {header && (
        <header ref={head} className="cp-header" data-title={kind} style={{ "--cp-chars": Math.max(config.box.title.length, config.ending.sign.length, 6) } as React.CSSProperties}>
          <div className="cp-title-box">
            <div
              ref={face}
              className="cp-title-face"
              data-turns={canTurn}
              role={canTurn ? "button" : undefined}
              tabIndex={canTurn ? 0 : undefined}
              aria-label={canTurn ? "turn the tag over" : undefined}
              onClick={() => canTurn && void turn(back ? "front" : "back")}
              onKeyDown={(e) => canTurn && (e.key === "Enter" || e.key === " ") && void turn(back ? "front" : "back")}
            >
              <TitlePlate kind={kind} scene={scene} bleed={kind === "bare" ? 20 : kind === "cloud" ? 14 : 0} />
              <div className="cp-title">
                {kind === "bare" && <Sprig seed={31} height={80} lean={-0.5} grow delay={0.7} className="cp-title-sprig l" />}
                <h1 className="cp-title-word" aria-live="polite">
                  {back ? config.ending.sign : config.box.title}
                </h1>
                {kind === "bare" && <Sprig seed={44} height={70} lean={0.55} grow delay={0.95} className="cp-title-sprig r" />}
              </div>
              {/* the second line: the last word on the back; on the front only
                  if the config gives one. The tag keeps room for it either
                  way (care-package.css), so it never changes size. */}
              <AnimatePresence>
                {phase === "open" && line && (
                  <motion.p key={side} className="cp-hand cp-subhead" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: back ? 0.12 : 1.1, duration: 0.7 } }}>
                    {line}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            {bird && (
              <motion.div
                className="cp-tag-bird"
                initial={still ? false : { x: "55vw", y: "-16vh", opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 1.9, ease: [0.2, 0.7, 0.3, 1] }}
                onAnimationComplete={() => {
                  if (bird !== "coming") return;
                  setBird("sitting");
                  sfx.chirp();
                  void turn("back", true);
                }}
              >
                <Bird
                  state={bird}
                  onPoke={() => {
                    sfx.chirp();
                    buzz(6);
                  }}
                />
              </motion.div>
            )}
          </div>
        </header>
      )}
    </>
  );
}

/* ------------------------------------------------------------- delivery */

/**
 * The truck and the box. One component, because the box is IN the truck
 * until it isn't: it starts behind the cargo wall at the rear, slides out the
 * open door, hops down to the road, then hops forward toward the viewer — growing as
 * it comes closer — and lands where it will be opened.
 */
function Delivery({
  W,
  H,
  L,
  phase,
  instant,
  setPhase,
  onOpened,
}: {
  W: number;
  H: number;
  L: Layout;
  phase: Phase;
  instant: boolean;
  setPhase: (p: Phase) => void;
  onOpened: (x: number, y: number) => void;
}) {
  const truckW = L.truckW;
  const truckH = (truckW * 190) / 370;
  const vb = (x: number) => ((x + 40) / 370) * truckW; // truck viewBox x → px from its left
  const truckY = H * L.roadY - (truckH * 179) / 190;
  // it parks with its back door a third of the way in, so the box has room
  // to hop down on the left without leaving the screen
  const stopX = W * 0.32 - vb(8);

  const boxS = L.boxS;
  const boxX = W / 2;
  const boxY = H * L.boxY;

  // The stage is a phone-width column; on a laptop there is sky either side
  // of it. The truck has to start and finish beyond the WINDOW's edges, not
  // the column's, or it waits in plain view on a wide screen.
  const side = () => Math.max(0, (window.innerWidth - W) / 2);
  const tx = useMotionValue(-9999);
  const bx = useMotionValue(boxX);
  const by = useMotionValue(boxY);
  const bs = useMotionValue(1);
  const lx = useMotionValue(0);
  const ly = useMotionValue(0);
  const lr = useMotionValue(0);
  const glow = useMotionValue(0);

  const truckRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const [truckOn, setTruckOn] = useState(false);
  const [moving, setMoving] = useState(false);
  const [braking, setBraking] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [boxFront, setBoxFront] = useState(true);
  const [boxShown, setBoxShown] = useState(instant);
  const [open, setOpen] = useState(instant);
  const [honk, setHonk] = useState(false);
  const [puff, setPuff] = useState(0);
  // the bird: it comes once the box has landed and leaves when it is opened
  const [bird, setBird] = useState<"coming" | "sitting" | "going" | null>(null);
  useEffect(() => {
    if (phase !== "arrived") return;
    const id = window.setTimeout(() => setBird("coming"), 900);
    return () => window.clearTimeout(id);
  }, [phase]);
  const alive = useRef(true);

  // the wheels roll exactly as far as the truck travels
  useEffect(() => {
    const r = (19 / 370) * truckW;
    return tx.on("change", (v) => {
      const deg = ((v / r) * 180) / Math.PI;
      truckRef.current?.querySelectorAll<HTMLElement>(".cp-wheel").forEach((el) => (el.style.transform = `rotate(${deg}deg)`));
    });
  }, [tx, truckW]);

  const squash = useCallback(async (hard = 1) => {
    const el = artRef.current;
    if (!el) return;
    await animate(
      el,
      { scaleY: [1, 1 - 0.2 * hard, 1 + 0.07 * hard, 1], scaleX: [1, 1 + 0.14 * hard, 1 - 0.04 * hard, 1] },
      { duration: 0.42, ease: "easeOut" },
    );
  }, []);

  // the delivery, as a shot list
  useEffect(() => {
    alive.current = true;
    if (instant) {
      bx.set(boxX + boxS * OPEN_SHIFT);
      by.set(boxY);
      lx.set(-boxS * 0.66);
      ly.set(boxS * 0.47);
      lr.set(-9);
      glow.set(0.55);
      setBoxShown(true);
      setOpen(true);
      return;
    }
    if (phase !== "deliver") return;
    const go = async () => {
      const inX = tx.get();
      void inX;
      // 1. the truck rolls in and brakes
      const from = -side() - truckW - 30;
      tx.set(from);
      setTruckOn(true);
      setMoving(true);
      await animate(tx, stopX, { duration: 1.6 + (stopX - from) / 1400, ease: [0.18, 0.7, 0.28, 1] });
      if (!alive.current) return;
      setMoving(false);
      setBraking(true);
      await wait(420);
      // 2. the back door swings open
      setDoorOpen(true);
      sfx.thunk();
      await wait(380);
      if (!alive.current) return;
      // 3. the box slides out of the back…
      const cargoH = (126 / 190) * truckH;
      const s0 = (cargoH * 0.78) / (boxS * 0.56);
      const startX = stopX + vb(70);
      const startY = truckY + (82 / 190) * truckH;
      const rearX = stopX + vb(8) - boxS * s0 * 0.42;
      bx.set(startX);
      by.set(startY);
      bs.set(s0);
      setBoxFront(false);
      setBoxShown(true);
      await animate(bx, rearX, { duration: 0.5, ease: [0.5, 0, 0.9, 0.6] });
      if (!alive.current) return;
      // 4. …hops down to the road…
      setBoxFront(true);
      const s1 = s0 * 1.1;
      const x1 = rearX - W * 0.025;
      const y1 = H * L.roadY + 8 - boxS * s1 * 0.44 + boxS * s1 * 0.0;
      await Promise.all([
        animate(bx, x1, { duration: 0.5, ease: "linear" }),
        animate(by, [startY, startY - 34, y1], { duration: 0.5, times: [0, 0.38, 1], ease: ["easeOut", "easeIn"] }),
        animate(bs, s1, { duration: 0.5 }),
      ]);
      sfx.thud(0.6);
      buzz(8);
      setDoorOpen(false);
      await squash(0.8);
      if (!alive.current) return;
      // 5. …and hops forward to them, getting bigger as it comes
      setHonk(true);
      sfx.honk();
      await Promise.all([
        animate(bx, boxX, { duration: 0.78, ease: [0.3, 0, 0.5, 1] }),
        animate(by, [y1, Math.min(y1, boxY) - H * 0.11, boxY], { duration: 0.78, times: [0, 0.42, 1], ease: ["easeOut", "easeIn"] }),
        animate(bs, 1, { duration: 0.78, ease: "easeInOut" }),
      ]);
      sfx.thud(1);
      buzz(14);
      setPuff((p) => p + 1);
      void squash(1.15);
      await wait(380);
      if (!alive.current) return;
      // 6. the truck leaves
      setBraking(false);
      setMoving(true);
      const to = W + side() + 40;
      await animate(tx, to, { duration: 1.1 + (to - stopX) / 1400, ease: [0.5, 0, 0.9, 0.5] });
      setMoving(false);
      setHonk(false);
      setTruckOn(false);
      if (alive.current) setPhase("arrived");
    };
    void go();
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === "deliver", instant]);

  const openBox = useCallback(async () => {
    if (phase !== "arrived") return;
    setPhase("opening");
    setBird((b) => (b ? "going" : null));
    sfx.unlock();
    buzz(10);
    const el = artRef.current;
    if (el) await animate(el, { rotate: [0, -5, 5, -4, 3, -1, 0] }, { duration: 0.55, ease: "easeInOut" });
    // the lid pops, turns over in the air, and lands against the box
    sfx.pop();
    buzz(16);
    setOpen(true);
    animate(glow, [0, 1, 0.55], { duration: 1.6, times: [0, 0.25, 1] });
    const r = el?.getBoundingClientRect();
    if (r) onOpened(r.left + r.width / 2, r.top + r.height * 0.4);
    await Promise.all([
      animate(bx, boxX + boxS * OPEN_SHIFT, { duration: 0.95, ease: [0.3, 0, 0.3, 1] }),
      animate(lx, [0, -boxS * 0.2, -boxS * 0.66], { duration: 0.95, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] }),
      animate(ly, [0, -boxS * 0.95, boxS * 0.47], { duration: 0.95, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] }),
      animate(lr, [0, -38, -9], { duration: 0.95, times: [0, 0.5, 1], ease: "easeOut" }),
    ]);
    sfx.thud(0.5);
    sfx.sparkle();
    setPhase("open");
  }, [phase, setPhase, bx, lx, ly, lr, glow, boxX, boxS, onOpened]);

  // a resize or a turned phone after the box has landed: put it back where
  // the new layout says it goes (mid-animation, the shot list owns it)
  useEffect(() => {
    if (phase === "arrived") {
      bx.set(boxX);
      by.set(boxY);
      bs.set(1);
    } else if (phase === "open") {
      bx.set(boxX + boxS * OPEN_SHIFT);
      by.set(boxY);
      lx.set(-boxS * 0.66);
      ly.set(boxS * 0.47);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxX, boxY, boxS]);

  const visible = phase !== "intro";

  return (
    <div className="cp-delivery" data-visible={visible}>
      {/* a road, only for as long as there is a truck on it */}
      <AnimatePresence>
        {truckOn && (
          <motion.div className="cp-road" style={{ top: H * L.roadY - 2 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.9 } }} transition={{ duration: 0.5 }} aria-hidden>
            <Road />
          </motion.div>
        )}
      </AnimatePresence>
      {/* the road: only a soft line of shade, where the truck's shadow lives */}
      {truckOn && (
        <motion.div className="cp-truck-shadow" style={{ x: tx, top: H * L.roadY - truckW * 0.022, width: truckW * 0.86, left: truckW * 0.1 }} aria-hidden>
          <Shadow seed={31} long />
        </motion.div>
      )}
      {truckOn && (
        <motion.div
          ref={truckRef}
          className="cp-truck"
          data-moving={moving}
          data-braking={braking}
          style={{ x: tx, top: truckY, width: truckW, zIndex: 3 }}
          aria-hidden
          // press the truck and it honks
          onPointerDown={() => {
            sfx.honk();
            setHonk(true);
          }}
        >
          <Truck doorOpen={doorOpen} />
          <AnimatePresence>
            {honk && (
              <motion.span
                className="cp-honk cp-hand"
                initial={{ opacity: 0, y: 8, scale: 0.8, rotate: -6 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: -4 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
              >
                {config.truck.honk}
              </motion.span>
            )}
          </AnimatePresence>
          {moving && (
            <span className="cp-exhaust" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          )}
        </motion.div>
      )}

      <motion.div
        className="cp-box"
        style={{
          x: bx,
          y: by,
          scale: bs,
          width: boxS,
          height: boxS,
          marginLeft: -boxS / 2,
          marginTop: -boxS / 2,
          zIndex: boxFront ? 4 : 2,
          opacity: boxShown ? 1 : 0,
        }}
      >
        <div className="cp-box-shadow" aria-hidden>
          <Shadow seed={32} />
        </div>
        <motion.div className="cp-box-lid-shadow" style={{ x: lx, opacity: open ? 1 : 0 }} aria-hidden>
          <Shadow seed={33} />
        </motion.div>
        <div ref={artRef} className="cp-box-art">
          <motion.div className="cp-box-glow" style={{ opacity: glow }} aria-hidden />
          <BoxBody open={open} />
        </div>
        <motion.div className="cp-box-lid" style={{ x: lx, y: ly, rotate: lr }}>
          <BoxLid />
        </motion.div>
        {puff > 0 && (
          <span key={puff} className="cp-dust" aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
        {config.extras && !instant && bird && (
          <motion.div
            className="cp-bird-flight"
            initial={{ x: W * 0.55, y: -H * 0.42, opacity: 0 }}
            animate={bird === "going" ? { x: -W * 0.7, y: -H * 0.5, opacity: [1, 1, 0] } : { x: 0, y: 0, opacity: 1 }}
            transition={bird === "going" ? { duration: 1.5, ease: [0.4, 0, 0.8, 0.6] } : { duration: 1.7, ease: [0.2, 0.7, 0.3, 1] }}
            onAnimationComplete={() => setBird((b) => (b === "coming" ? "sitting" : b === "going" ? null : b))}
          >
            <Bird
              state={bird}
              onPoke={() => {
                sfx.chirp();
                buzz(6);
              }}
            />
          </motion.div>
        )}
        <button
          type="button"
          className="cp-box-hit"
          onClick={openBox}
          disabled={phase !== "arrived"}
          aria-label="open the box"
          data-wiggle={phase === "arrived"}
        />
      </motion.div>

      <AnimatePresence>
        {phase === "arrived" && (
          <motion.p
            className="cp-cue cp-open-hint"
            style={{ top: boxY + boxS * 0.5 + 8 }}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.3 } }}
            exit={{ opacity: 0 }}
          >
            {config.box.openIt}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Road() {
  const [w] = useState(() => (typeof window === "undefined" ? 400 : window.innerWidth));
  const draw = useMemo(() => road(w), [w]);
  return <Drawing draw={draw} vb={[0, -8, w, 24]} seed={46} />;
}

/* ----------------------------------------------------------------- gift */

function Gift({
  id,
  i,
  W,
  H,
  L,
  instant,
  opened,
  onOpen,
}: {
  id: GiftId;
  i: number;
  W: number;
  H: number;
  L: Layout;
  instant: boolean;
  opened: boolean;
  onOpen: (id: GiftId, el: HTMLElement) => void;
}) {
  const size = L.giftS;
  const slot = L.slots[id];
  const sx = slot.x * W;
  const sy = slot.y * H;
  // where it comes from: the mouth of the box
  // The flight out of the box is worked out ONCE, when the gift appears. If
  // it were recomputed every render, a resize (or iOS's toolbar moving) would
  // hand framer new keyframes and every gift would fly out of the box again.
  const [{ dx, dy, rise }] = useState(() => ({
    dx: W / 2 + L.boxS * OPEN_SHIFT - sx,
    dy: H * L.boxY - L.boxS * 0.12 - sy,
    rise: H * 0.07,
  }));
  const Art = ART[id];
  const Tag = "button";
  const dragged = useRef(false);

  return (
    <motion.div
      className="cp-gift"
      style={{ left: sx, top: sy, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
      initial={instant ? { opacity: 0, y: 14, scale: 0.92 } : { x: dx, y: dy, scale: 0.18, opacity: 0, rotate: 0 }}
      animate={
        instant
          ? { opacity: 1, y: 0, scale: 1 }
          : { x: [dx, dx * 0.55, 0], y: [dy, dy * 0.28 - rise, 0], scale: [0.18, 0.9, 1], opacity: [0, 1, 1], rotate: [0, i % 2 ? 8 : -8, 0] }
      }
      transition={
        instant
          ? { delay: 0.25 + i * 0.09, duration: 0.6, ease: [0.22, 0.8, 0.2, 1] }
          : { delay: 0.05 + i * 0.16, duration: 1.05, times: [0, 0.45, 1], ease: ["easeOut", [0.25, 0.7, 0.35, 1.18]] }
      }
    >
      <div className="cp-gift-shadow" style={{ animationDelay: `${-i * 0.9}s` }} aria-hidden>
        <Shadow seed={34 + i} />
      </div>
      {/* It can be picked up and flung; it comes back on a spring. A drag is
          not a tap, so letting go never opens it by accident. */}
      <motion.div
        className="cp-gift-hold"
        drag
        dragSnapToOrigin
        dragElastic={0.5}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 16 }}
        whileDrag={{ scale: 1.1, rotate: i % 2 ? 6 : -6, zIndex: 9 }}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={() => window.setTimeout(() => (dragged.current = false), 60)}
      >
      <Tag type="button" className="cp-gift-btn" data-gift={id} style={{ animationDelay: `${-i * 0.9}s` }} onClick={(e) => !dragged.current && onOpen(id, e.currentTarget)} aria-label={LABEL[id]}>
        <Art />
        {opened && (
          <motion.span
            className="cp-gift-heart"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
            aria-hidden
          >
            <Drawing draw={heartMark} vb={HEART_VB} seed={61 + i} />
          </motion.span>
        )}
      </Tag>
      </motion.div>
    </motion.div>
  );
}
