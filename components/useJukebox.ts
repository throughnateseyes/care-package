"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * ONE YouTube player for both songs. It starts on "wind of tomorrow"; opening
 * the record switches it to "our own summer"; closing the record switches it
 * back, to where the first song left off.
 *
 * WHY ONE. The first version ran a player per song. Each is a whole video app
 * in an iframe, and two of them on an iPhone — on top of everything else
 * animating — was enough to take the phone down. One player swapping its
 * video with `loadVideoById` costs half as much and needs no hand-off logic.
 *
 * WHY THE PLAYER IS SOMETIMES UNDER THEIR FINGER. iOS Safari will not start a
 * cross-origin player from a tap on the page around it, so before anything has
 * played, the iframe covers the intro at 0.4% opacity and the first tap lands
 * IN it (CarePackage.tsx: `usePlacement`). Once it has played, iOS lets this frame's
 * API calls through — switching videos and resuming included. The record
 * sleeve gets the same cover while its song is not playing, as a fallback if
 * that ever does not hold. YouTube will not play below 200×200, which is why
 * the sleeve is never drawn smaller than that.
 */

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (o: { videoId: string; startSeconds?: number }) => void;
  seekTo: (s: number, allowSeekAhead: boolean) => void;
  setVolume: (v: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};

type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      width?: number | string;
      height?: number | string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number; target: YTPlayer }) => void;
      };
    },
  ) => YTPlayer;
};

// Read off `window` through a local cast rather than a global declaration.
type YTWindow = { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void };

let loading: Promise<YTNamespace> | null = null;
function loadYT(): Promise<YTNamespace> {
  const w = window as unknown as YTWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (loading) return loading;
  loading = new Promise((resolve) => {
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(w.YT as YTNamespace);
    };
    // app/page.tsx already asks for this script in the HTML, so on a slow
    // phone it downloads beside the page's own code instead of after it.
    // Only add it here if that tag is not there (the lab, a custom page).
    if (document.querySelector('script[src*="youtube.com/iframe_api"]')) return;
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return loading;
}

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;

// pass the objects from care-package.config.ts as they are: they are module constants, so
// the callbacks below keep one identity for the life of the page
type Track = { youtubeId: string; volume: number };
export type Which = "bg" | "song";

/** What the record card needs: "our own summer" only. */
export type Song = {
  playing: boolean;
  time: { t: number; d: number };
  play: () => void;
  pause: () => void;
};

export type Jukebox = ReturnType<typeof useJukebox>;

export function useJukebox(bg: Track, song: Track) {
  const holder = useRef<HTMLDivElement | null>(null);
  const player = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [which, setWhich] = useState<Which>("bg");
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState({ t: 0, d: 0 });
  const whichRef = useRef<Which>("bg");
  const resumeAt = useRef<Record<Which, number>>({ bg: 0, song: 0 });
  const wantPlay = useRef(false);

  const switchTo = useCallback(
    (to: Which) => {
      const p = player.current;
      if (!p) return;
      const from = whichRef.current;
      if (from === to) {
        p.playVideo();
        return;
      }
      resumeAt.current[from] = p.getCurrentTime() || 0;
      whichRef.current = to;
      setWhich(to);
      const t = to === "bg" ? bg : song;
      p.setVolume(Math.round(t.volume * 100));
      p.loadVideoById({ videoId: t.youtubeId, startSeconds: resumeAt.current[to] });
    },
    [bg, song],
  );

  const prepare = useCallback(async () => {
    if (player.current || !holder.current) return;
    const YT = await loadYT();
    if (player.current || !holder.current) return;
    const el = document.createElement("div");
    holder.current.appendChild(el);
    player.current = new YT.Player(el, {
      videoId: bg.youtubeId,
      width: "100%",
      height: "100%",
      playerVars: { autoplay: 0, controls: 0, disablekb: 1, playsinline: 1, rel: 0, fs: 0, iv_load_policy: 3 },
      events: {
        onReady: (e) => {
          e.target.setVolume(Math.round(bg.volume * 100));
          setReady(true);
          if (wantPlay.current) e.target.playVideo();
        },
        // Only a real pause or the end counts as stopped: buffering, and the
        // moment between two videos, must not read as a pause.
        onStateChange: (e) => {
          if (e.data === PLAYING) {
            setPlaying(true);
            setStarted(true);
          } else if (e.data === PAUSED) {
            setPlaying(false);
          } else if (e.data === ENDED) {
            // the first song loops; the record, finished, hands back to it
            if (whichRef.current === "bg") {
              e.target.seekTo(0, true);
              e.target.playVideo();
            } else {
              resumeAt.current.song = 0;
              switchTo("bg");
            }
          }
        },
      },
    });
  }, [bg, switchTo]);

  const playBg = useCallback(() => {
    wantPlay.current = true;
    if (player.current && ready) switchTo("bg");
    else void prepare();
  }, [prepare, ready, switchTo]);

  const playSong = useCallback(() => {
    if (player.current && ready) switchTo("song");
  }, [ready, switchTo]);

  const pause = useCallback(() => {
    wantPlay.current = false;
    player.current?.pauseVideo();
  }, []);

  const toggleMute = useCallback(() => {
    const p = player.current;
    if (!p) return;
    if (muted) p.unMute();
    else p.mute();
    setMuted(!muted);
  }, [muted]);

  // the clock under the record, only while the record plays
  const songOn = playing && which === "song";
  useEffect(() => {
    if (!songOn) return;
    const id = window.setInterval(() => {
      const p = player.current;
      if (p) setTime({ t: p.getCurrentTime() || 0, d: p.getDuration() || 0 });
    }, 500);
    return () => window.clearInterval(id);
  }, [songOn]);

  useEffect(
    () => () => {
      player.current?.destroy();
    },
    [],
  );

  const songView: Song = { playing: songOn, time, play: playSong, pause };

  return { holder, prepare, ready, started, playing, which, songOn, muted, toggleMute, playBg, playSong, pause, songView };
}
