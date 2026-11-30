"use client";

import { useMemo, useState } from "react";
import Drawing from "./Drawing";
import * as D from "./drawings";

/** Every drawing on one sheet, at about the size the page shows it. Add
 *  `?draw` to the address to watch each one draw itself. */
export default function Lab() {
  const [n, setN] = useState(0);
  const drawIn = typeof window !== "undefined" && window.location.search.includes("draw") ? 1.6 : 0;
  const s = useMemo(() => D.sprig(31, 96, -0.15), []);
  const cell = (label: string, w: number, node: React.ReactNode) => (
    <figure key={label + n} style={{ margin: 0, width: w }}>
      {node}
      <figcaption style={{ font: "11px ui-monospace, monospace", color: "#8a7f76", marginTop: 6 }}>{label}</figcaption>
    </figure>
  );
  return (
    <main style={{ minHeight: "100vh", background: "#f7f0e4", padding: 28, display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-end" }} onDoubleClick={() => setN(n + 1)}>
      {cell("truck", 340, (
        <div style={{ position: "relative" }}>
          <Drawing draw={D.truckBody("for sam", false)} vb={D.TRUCK_VB} drawIn={drawIn} />
          {[72, 264].map((cx) => (
            <div key={cx} style={{ position: "absolute", left: `${((cx - 22 + 40) / 370) * 100}%`, top: `${((160 - 22) / 190) * 100}%`, width: `${(44 / 370) * 100}%` }}>
              <Drawing draw={D.wheel} vb={D.WHEEL_VB} seed={cx} />
            </div>
          ))}
        </div>
      ))}
      {cell("door", 40, <Drawing draw={D.truckDoor} vb={D.DOOR_VB} />)}
      {cell("box", 190, (
        <div style={{ position: "relative" }}>
          <Drawing draw={D.boxBody(false)} vb={D.BOX_VB} drawIn={drawIn} />
          <div style={{ position: "absolute", inset: 0 }}><Drawing draw={D.boxLid} vb={D.BOX_VB} seed={2} drawIn={drawIn} /></div>
        </div>
      ))}
      {cell("box open", 190, <Drawing draw={D.boxBody(true)} vb={D.BOX_VB} />)}
      {cell("lid", 190, <Drawing draw={D.boxLid} vb={D.BOX_VB} seed={2} />)}
      {cell("dinner", 132, <Drawing draw={D.giftDinner} vb={D.GIFT_VB} seed={3} drawIn={drawIn} />)}
      {cell("tickets", 132, <Drawing draw={D.giftTickets} vb={D.GIFT_VB} seed={4} drawIn={drawIn} />)}
      {cell("record", 132, <Drawing draw={D.giftRecord} vb={D.GIFT_VB} seed={5} drawIn={drawIn} />)}
      {cell("envelope", 132, <Drawing draw={D.giftEnvelope} vb={D.GIFT_VB} seed={6} drawIn={drawIn} />)}
      {cell("flowers", 132, <Drawing draw={D.giftFlowers} vb={D.GIFT_VB} seed={7} drawIn={drawIn} />)}
      {cell("dinner card (lit, poured)", 320, <Drawing draw={D.dinner({ lit: 1, left: 1, right: 1 }, "reserved")} vb={D.DINNER_VB} seed={8} drawIn={drawIn * 1.6} />)}
      {cell("dinner card (as it opens)", 320, <Drawing draw={D.dinner({ lit: 0, left: 0, right: 0 }, "reserved")} vb={D.DINNER_VB} seed={8} />)}
      {cell("sleeve", 210, <Drawing draw={D.sleeve("our own summer", "the black skirts")} vb={D.SLEEVE_VB} seed={9} drawIn={drawIn} />)}
      {cell("vinyl", 198, <Drawing draw={D.vinyl} vb={D.VINYL_VB} seed={10} />)}
      {cell("envelope card", 300, (
        <div style={{ position: "relative" }}>
          <Drawing draw={D.envBack} vb={D.ENV_VB} />
          <div style={{ position: "absolute", inset: 0 }}><Drawing draw={D.envFront} vb={D.ENV_VB} seed={12} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}><Drawing draw={D.envFlap} vb={D.FLAP_VB} seed={13} /></div>
          <div style={{ position: "absolute", left: "50%", top: "56%", width: 46, margin: "-23px 0 0 -23px" }}><Drawing draw={D.sealOnly} vb={D.SEAL_VB} seed={14} /></div>
        </div>
      ))}
      {cell("ticket", 330, (
        <div style={{ display: "flex" }}>
          <div style={{ width: "75.76%" }}><Drawing draw={D.ticketMain("#f0cc70")} vb={D.TICKET_MAIN_VB} seed={15} /></div>
          <div style={{ width: "24.24%" }}><Drawing draw={D.ticketStub("#d76f88")} vb={D.TICKET_STUB_VB} seed={16} /></div>
        </div>
      ))}
      {cell("sprig", 70, <Drawing draw={s.draw} vb={s.vb} seed={17} drawIn={drawIn} />)}
      {cell("petals", 60, <div style={{ display: "flex", gap: 6 }}>{[1, 2, 3].map((i) => <div key={i} style={{ width: 16 }}><Drawing draw={D.petal(i)} vb={D.PETAL_VB} seed={i} /></div>)}</div>)}
      {cell("cloud", 220, <Drawing draw={D.cloud} vb={D.CLOUD_VB} seed={18} />)}
      {cell("shadow", 120, <Drawing draw={D.groundShadow} vb={D.SHADOW_VB} seed={19} />)}
      {cell("bouquet, in the round", 200, <Drawing draw={D.bouquet(0.6)} vb={D.BOUQUET_VB} seed={50} drawIn={drawIn} />)}
      {D.SCENES.map((sc) => cell(`scene: ${sc}`, 230, <div style={{ background: "#f7f0e4", outline: "1px solid #e6dccb" }}><Drawing draw={D.backdrop(390, 720, sc)} vb={[0, 0, 390, 720]} seed={40} /></div>))}
    </main>
  );
}
