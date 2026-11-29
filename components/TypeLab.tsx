"use client";

import { useMemo } from "react";
import Drawing from "./Drawing";
import * as D from "./drawings";

type Dir = {
  key: string; name: string; note: string;
  title: React.CSSProperties; sub: React.CSSProperties; truck: React.CSSProperties; h2: React.CSSProperties; body: React.CSSProperties; aside: React.CSSProperties;
  label: React.CSSProperties; film: React.CSSProperties; letter: React.CSSProperties; btn: React.CSSProperties; caps?: boolean;
};
const ink = "#54463f", soft = "#8a766d", rose = "#d0647f";
const f = (v: string, rest = "sans-serif") => `var(${v}), ${rest}`;

const DIRS: Dir[] = [
  {
    key: "now", name: "0 · now", note: "Send Flowers + Nothing You Could Do + Instrument Serif",
    title: { fontFamily: f("--f-flowers", "cursive"), fontSize: 50, color: rose, lineHeight: 1 },
    sub: { fontFamily: f("--f-nycd", "cursive"), fontSize: 17, color: soft },
    truck: { fontFamily: f("--f-flowers", "cursive"), fontSize: 30, color: rose },
    h2: { fontFamily: f("--f-instrument", "serif"), fontSize: 32, color: "#4a3a35" },
    body: { fontFamily: f("--font-geist-sans"), fontSize: 15, color: "#6f5e57", lineHeight: 1.55 },
    aside: { fontFamily: f("--f-nycd", "cursive"), fontSize: 18, color: rose },
    label: { fontFamily: f("--f-nycd", "cursive"), fontSize: 11, color: soft },
    film: { fontFamily: f("--f-flowers", "cursive"), fontSize: 30, color: rose },
    letter: { fontFamily: f("--f-nycd", "cursive"), fontSize: 16.5, color: "#3f3a52", lineHeight: "24px" },
    btn: { fontFamily: f("--font-geist-sans"), fontSize: 14, fontWeight: 500 },
  },
  {
    key: "a", name: "A · one bold sans", note: "Figtree, lowercase, heavy titles. The only handwriting is the letter (Gaegu).",
    title: { fontFamily: f("--f-figtree"), fontWeight: 800, fontSize: 46, color: ink, letterSpacing: "-0.035em", lineHeight: 1 },
    sub: { fontFamily: f("--f-figtree"), fontWeight: 500, fontSize: 15, color: soft },
    truck: { fontFamily: f("--f-figtree"), fontWeight: 800, fontSize: 27, color: rose, letterSpacing: "-0.03em" },
    h2: { fontFamily: f("--f-figtree"), fontWeight: 800, fontSize: 28, color: ink, letterSpacing: "-0.03em" },
    body: { fontFamily: f("--f-figtree"), fontSize: 15, color: "#6f5e57", lineHeight: 1.5 },
    aside: { fontFamily: f("--f-figtree"), fontWeight: 600, fontSize: 15, color: rose },
    label: { fontFamily: f("--f-figtree"), fontWeight: 600, fontSize: 10, color: soft },
    film: { fontFamily: f("--f-figtree"), fontWeight: 800, fontSize: 25, color: rose, letterSpacing: "-0.03em" },
    letter: { fontFamily: f("--f-gaegu", "cursive"), fontSize: 19, color: "#3f3a52", lineHeight: "24px" },
    btn: { fontFamily: f("--f-figtree"), fontSize: 14, fontWeight: 700 },
  },
  {
    key: "b", name: "B · parcel label", note: "Barlow Condensed caps + DM Mono, like a shipping label. The letter is typed (Courier Prime).",
    title: { fontFamily: f("--f-barlow"), fontWeight: 700, fontSize: 52, color: ink, textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 0.95 },
    sub: { fontFamily: f("--f-dmmono", "monospace"), fontSize: 11.5, color: soft, textTransform: "uppercase", letterSpacing: "0.08em" },
    truck: { fontFamily: f("--f-barlow"), fontWeight: 700, fontSize: 32, color: rose, textTransform: "uppercase", letterSpacing: "0.02em" },
    h2: { fontFamily: f("--f-barlow"), fontWeight: 700, fontSize: 34, color: ink, textTransform: "uppercase", letterSpacing: "0.01em" },
    body: { fontFamily: f("--f-dmmono", "monospace"), fontSize: 12.5, color: "#6f5e57", lineHeight: 1.6 },
    aside: { fontFamily: f("--f-dmmono", "monospace"), fontSize: 12, color: rose, textTransform: "uppercase", letterSpacing: "0.06em" },
    label: { fontFamily: f("--f-dmmono", "monospace"), fontSize: 8.5, color: soft, textTransform: "uppercase", letterSpacing: "0.1em" },
    film: { fontFamily: f("--f-barlow"), fontWeight: 700, fontSize: 30, color: rose, textTransform: "uppercase" },
    letter: { fontFamily: f("--f-courier", "monospace"), fontSize: 13.5, color: "#3f3a52", lineHeight: "24px" },
    btn: { fontFamily: f("--f-dmmono", "monospace"), fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em" }, caps: true,
  },
  {
    key: "c", name: "C · picture book", note: "Newsreader, roman, the way a storybook is set. Small caps for labels; the letter in its italic.",
    title: { fontFamily: f("--f-newsreader", "serif"), fontWeight: 500, fontSize: 48, color: ink, letterSpacing: "-0.02em", lineHeight: 1 },
    sub: { fontFamily: f("--f-newsreader", "serif"), fontStyle: "italic", fontSize: 17, color: soft },
    truck: { fontFamily: f("--f-newsreader", "serif"), fontWeight: 600, fontSize: 28, color: rose, letterSpacing: "-0.01em" },
    h2: { fontFamily: f("--f-newsreader", "serif"), fontWeight: 500, fontSize: 31, color: ink, letterSpacing: "-0.02em" },
    body: { fontFamily: f("--f-newsreader", "serif"), fontSize: 16.5, color: "#6f5e57", lineHeight: 1.45 },
    aside: { fontFamily: f("--f-newsreader", "serif"), fontStyle: "italic", fontSize: 17, color: rose },
    label: { fontFamily: f("--f-newsreader", "serif"), fontSize: 10, color: soft, textTransform: "uppercase", letterSpacing: "0.12em" },
    film: { fontFamily: f("--f-newsreader", "serif"), fontStyle: "italic", fontWeight: 500, fontSize: 27, color: rose },
    letter: { fontFamily: f("--f-newsreader", "serif"), fontStyle: "italic", fontSize: 16.5, color: "#3f3a52", lineHeight: "24px" },
    btn: { fontFamily: f("--f-newsreader", "serif"), fontSize: 16, fontWeight: 500 },
  },
];

export default function TypeLab() {
  const truck = useMemo(() => D.truckBody("", false), []);
  const main = useMemo(() => D.ticketMain("#f0cc70"), []);
  const stub = useMemo(() => D.ticketStub("#dba640"), []);
  return (
    <main style={{ minHeight: "100vh", background: "#f7f0e4", padding: "26px 22px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22, alignItems: "start" }}>
      {DIRS.map((d) => (
        <section key={d.key} style={{ display: "grid", gap: 16 }}>
          <header>
            <div style={{ font: "600 13px ui-monospace, monospace", color: ink }}>{d.name}</div>
            <div style={{ font: "11px/1.4 ui-monospace, monospace", color: soft, marginTop: 3, minHeight: 46 }}>{d.note}</div>
          </header>

          <div style={{ textAlign: "center", padding: "6px 0 2px" }}>
            <div style={d.title}>for sam</div>
            <div style={{ ...d.sub, marginTop: 8 }}>{d.caps ? "a little care package · tap anything" : "a little care package. tap anything."}</div>
          </div>

          <div style={{ position: "relative" }}>
            <Drawing draw={truck} vb={D.TRUCK_VB} seed={20} />
            <div style={{ position: "absolute", left: "13%", width: "56%", top: "30%", textAlign: "center", ...d.truck }}>for sam</div>
            {[72, 264].map((cx) => (
              <div key={cx} style={{ position: "absolute", left: `${((cx - 22 + 40) / 370) * 100}%`, top: `${(138 / 190) * 100}%`, width: `${(44 / 370) * 100}%` }}>
                <Drawing draw={D.wheel} vb={D.WHEEL_VB} seed={cx} />
              </div>
            ))}
          </div>

          <div style={{ background: "#fffaf1", borderRadius: 22, padding: "24px 18px 20px", boxShadow: "0 12px 34px rgba(93,74,67,.13)", textAlign: "center" }}>
            <div style={d.h2}>dinner, on me</div>
            <p style={{ ...d.body, margin: "10px 0 0" }}>one dinner, anywhere you want, whenever you want. i&apos;ll make the reservation, you just show up.</p>
            <p style={{ ...d.aside, margin: "10px 0 0" }}>p.s. dress up. i will too ♡</p>
            <span style={{ display: "inline-block", marginTop: 14, padding: "10px 20px", borderRadius: 999, background: rose, color: "#fff", ...d.btn }}>redeem dinner</span>
          </div>

          <div style={{ display: "flex", position: "relative", filter: "drop-shadow(0 3px 5px rgba(84,70,63,.14))" }}>
            <div style={{ width: "75.76%", position: "relative" }}>
              <Drawing draw={main} vb={D.TICKET_MAIN_VB} seed={17} />
              <div style={{ position: "absolute", inset: 0, padding: "7px 12px 8px 12px", display: "flex", flexDirection: "column", textAlign: "left" }}>
                <div style={{ display: "flex", justifyContent: "space-between", ...d.label }}><span>the picture house</span><span>admit one</span></div>
                <div style={{ ...d.film, lineHeight: 1.1, marginTop: 2 }}>your pick</div>
                <div style={{ display: "flex", gap: 12, marginTop: "auto", ...d.label, color: ink, fontSize: (d.label.fontSize as number) + 2 }}>
                  <span>whenever</span><span>any time</span><span>next to alex</span>
                </div>
              </div>
            </div>
            <div style={{ width: "24.24%", position: "relative" }}>
              <Drawing draw={stub} vb={D.TICKET_STUB_VB} seed={27} />
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", ...d.film, color: "#5d3a45", fontSize: 34 }}>2</div>
            </div>
          </div>

          <div style={{ background: "repeating-linear-gradient(180deg, transparent 0 23px, rgba(120,150,205,.32) 23px 24px), #fffdf8", padding: "30px 16px 22px 40px", boxShadow: "0 8px 18px rgba(93,74,67,.12)", position: "relative", ...d.letter }}>
            <div style={{ position: "absolute", left: 28, top: 0, bottom: 0, width: 1.5, background: "rgba(214,120,132,.55)" }} />
            <div>hi sam,</div>
            <div style={{ textIndent: 14 }}>i wanted to make you something you could open, so here it is. you make ordinary days feel like the good ones.</div>
            <div style={{ textAlign: "right", marginTop: 24 }}>— alex</div>
          </div>
        </section>
      ))}
    </main>
  );
}
