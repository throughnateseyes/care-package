// Checks care-package.config.ts before you send the link.
//
//   npm run check
//
// It reads the config and tells you, in plain words, what would look wrong or
// not work: a name still set to the sample, a letter photo that isn't in the
// folder, a YouTube video that can't be played on other sites. It changes
// nothing. Exit code 1 means something must be fixed; warnings are your call.
import { existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let config;
try {
  ({ config } = await import(join(root, "care-package.config.ts")));
} catch (e) {
  console.error("Could not read care-package.config.ts.");
  console.error(String(e?.message ?? e).split("\n")[0]);
  console.error("\nIf this says it does not understand .ts files, your Node is older than 22.18. Update Node, or skip this check: the site itself builds on Node 20.9+.");
  process.exit(1);
}

const problems = [];
const warnings = [];
const notes = [];
const inPublic = (p) => join(root, "public", p.replace(/^\//, ""));

// names
if (config.to === "sam") warnings.push('`to` is still "sam". Set it to their name.');
if (config.from === "nate") warnings.push('`from` is still "nate", the sample name. Set it to yours.');
if (config.truck.side.length > 16) warnings.push(`The truck says "${config.truck.side}" (${config.truck.side.length} letters). It shrinks to fit, but past about 16 it gets small.`);

if (config.box.title.length > 20) notes.push(`The title is "${config.box.title}" (${config.box.title.length} letters). It shrinks to fit a phone; shorter reads bigger.`);
for (const seat of config.movie.seats) if (seat.length > 22) notes.push(`The ticket seat "${seat}" is long. It is set smaller so it fits; a nickname would read better.`);

// background
if (!["sky", "meadow", "dusk", "seaside"].includes(config.scene)) problems.push(`scene is "${config.scene}". It must be one of "sky", "meadow", "dusk", "seaside".`);

if (!["bare", "ribbon", "tag", "cloud"].includes(config.titleStyle)) problems.push(`titleStyle is "${config.titleStyle}". It must be one of "bare", "ribbon", "tag", "cloud".`);
if (typeof config.extras !== "boolean") problems.push("`extras` must be true or false.");

if (config.ending.sign.length > 22) warnings.push(`ending.sign is "${config.ending.sign}" (${config.ending.sign.length} letters). It is set as large as the title, so keep it short.`);

// letter
const L = config.letter;
if (L.photos.length) {
  for (const p of L.photos) {
    if (!p.startsWith("/")) problems.push(`Letter photo "${p}" must start with "/" (e.g. "/letter/page-1.jpg").`);
    else if (!existsSync(inPublic(p))) problems.push(`Letter photo ${p} is listed but public${p} does not exist.`);
    else if (statSync(inPublic(p)).size > 1_500_000) warnings.push(`Letter photo ${p} is ${(statSync(inPublic(p)).size / 1e6).toFixed(1)} MB. Resize it to about 1600px wide so it loads fast on a phone.`);
    if (/\.hei[cf]$/i.test(p)) problems.push(`Letter photo ${p} is HEIC, which most browsers cannot show. Convert it to .jpg.`);
  }
} else {
  if (L.paragraphs.some((p) => p.includes("i wanted to make you something you could open"))) warnings.push("The letter is still the sample text. Write your own in `letter.paragraphs`, or add photos of a handwritten one.");
  const words = L.paragraphs.join(" ").split(/\s+/).length;
  if (words > 260) notes.push(`The typed letter is ${words} words. It scrolls inside its card; that is fine, just know it is long.`);
}

// record sleeve
if (config.song.cover) {
  if (!existsSync(inPublic(config.song.cover))) problems.push(`song.cover is "${config.song.cover}" but public${config.song.cover} does not exist.`);
}

// redeem number
if (!config.redeemTo) notes.push("`redeemTo` is empty, so the redeem buttons open a text with no recipient picked. Put your number there to have it addressed to you.");
else if (!/^\+?\d{7,15}$/.test(config.redeemTo)) warnings.push(`redeemTo "${config.redeemTo}" does not look like a phone number. Use digits only, with the country code: "+15551234567".`);

// songs
for (const [key, id] of [["background", config.background.youtubeId], ["song", config.song.youtubeId]]) {
  if (!/^[\w-]{11}$/.test(id)) {
    problems.push(`${key}.youtubeId "${id}" is not a YouTube ID. It is the 11 characters after "v=" in the link.`);
    continue;
  }
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) notes.push(`${key}: "${(await r.json()).title}"`);
    else if (r.status === 401 || r.status === 403) problems.push(`${key}.youtubeId ${id} exists but its owner does not allow it to play on other sites. Pick another upload of the song.`);
    else if (r.status === 404 || r.status === 400) problems.push(`${key}.youtubeId ${id} was not found on YouTube.`);
    else notes.push(`${key}: could not check ${id} (YouTube answered ${r.status}).`);
  } catch {
    notes.push(`${key}: could not reach YouTube to check ${id}. Open the page and listen.`);
  }
}

const say = (mark, list) => list.forEach((t) => console.log(`${mark} ${t}`));
say("✗", problems);
say("!", warnings);
say("·", notes);
console.log(problems.length ? `\n${problems.length} thing${problems.length > 1 ? "s" : ""} to fix.` : warnings.length ? "\nNothing broken. Read the ! lines before you send it." : "\nLooks ready.");
process.exit(problems.length ? 1 : 0);
