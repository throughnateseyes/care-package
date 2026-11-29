// Screenshots of every part of the page, for checking a change.
//   npm run dev            (in one terminal)
//   node scripts/shots.mjs [http://localhost:3000] [--only=dinner,letter]
// Writes PNGs to .frames/ at phone (390×844) and laptop (1440×900) sizes.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.argv.find((a) => a.startsWith("http")) ?? "http://localhost:3000";
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const out = ".frames";
mkdirSync(out, { recursive: true });

const gifts = [
  ["dinner", 1800],
  ["movie", 1800],
  ["music", 1800],
  ["letter", 5200],
];
const b = await chromium.launch();
for (const [name, vp] of [["phone", { width: 390, height: 844 }], ["laptop", { width: 1440, height: 900 }]]) {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await p.route(/youtube|ytimg|googlevideo/, (r) => r.abort());
  await p.goto(base, { waitUntil: "load" });
  await p.waitForTimeout(6000);
  await p.mouse.click(vp.width / 2, vp.height / 2);
  await p.waitForTimeout(3000);
  if (!only) await p.screenshot({ path: `${out}/${name}-open.png` });
  for (const [id, wait] of gifts) {
    if (only && !only.includes(id)) continue;
    await p.locator(`[data-gift="${id}"]`).click({ force: true });
    await p.waitForTimeout(wait);
    await p.screenshot({ path: `${out}/${name}-${id}.png` });
    await p.keyboard.press("Escape");
    await p.waitForTimeout(700);
  }
  await p.close();
}
await b.close();
console.log(`saved to ${out}/`);
