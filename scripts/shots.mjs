// Screenshots of every part of the page, to LOOK at a change before sending it.
//
//   npm run dev                      (in one terminal)
//   npm run shots                    (in another)
//   npm run shots -- http://localhost:3001 --only=dinner,letter
//
// Writes PNGs to .frames/ at three sizes: a small phone (320×568), a phone
// (390×844) and a laptop (1440×900). The music is not loaded, so it is quick
// and silent. Needs Playwright's browser once: npx playwright install chromium
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.argv.find((a) => a.startsWith("http")) ?? "http://localhost:3000";
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const out = ".frames";
mkdirSync(out, { recursive: true });

const sizes = [["small", 320, 568], ["phone", 390, 844], ["laptop", 1440, 900]];
const gifts = [["dinner", 2600], ["movie", 1800], ["music", 2000], ["letter", 5200]];

const b = await chromium.launch();
for (const [name, width, height] of sizes) {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  p.on("pageerror", (e) => console.log(`${name}: page error: ${e.message}`));
  await p.route(/youtube|ytimg|googlevideo/, (r) => r.abort());
  await p.goto(base, { waitUntil: "load" });
  await p.waitForTimeout(6200); // the intro waits for the music player before it takes a tap
  if (!only) await p.screenshot({ path: `${out}/${name}-intro.png` });
  await p.mouse.click(width / 2, height / 2);
  await p.waitForTimeout(3000);
  if (!only) await p.screenshot({ path: `${out}/${name}-open.png` });
  for (const [id, wait] of gifts) {
    if (only && !only.includes(id)) continue;
    await p.locator(`[data-gift="${id}"]`).click({ force: true });
    await p.waitForTimeout(wait);
    await p.screenshot({ path: `${out}/${name}-${id}.png` });
    if (id === "dinner") {
      // set the table: candle, then both glasses
      for (const label of ["light the candle", "pour the first glass", "pour the second glass"]) {
        await p.getByRole("button", { name: label }).click({ force: true });
        await p.waitForTimeout(350);
      }
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${out}/${name}-dinner-set.png` });
    }
    await p.keyboard.press("Escape");
    await p.waitForTimeout(700);
  }
  await p.close();
}
await b.close();
console.log(`saved to ${out}/`);
