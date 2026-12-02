<p align="center">
  <img src="docs/delivery.gif" width="300" alt="A little truck drives in with a name on its side and drops off a gift box. The box opens, five gifts float out, and the flowers come up close and turn.">
</p>

<h1 align="center">care package</h1>

<p align="center"><strong>A gift you send as a link, drawn in pencil and watercolour.</strong></p>

<p align="center">
  A truck drives in with their name on its side and drops off a box.<br>
  Inside: a letter, their song on a record, flowers, and two coupons they can redeem by text.
</p>

<p align="center">
  <a href="https://care-package-demo.vercel.app"><b>Open the demo →</b></a><br>
  <sub>Best on a phone, sound on.</sub>
</p>

<p align="center"><sub>Make one with <b>Claude Code</b> · <b>Codex</b> · <b>Cursor</b> · any agent that reads <code>AGENTS.md</code>, or by hand in ten minutes. <a href="#make-one">Make one</a></sub></p>

<p align="center">
  <a href="https://care-package-demo.vercel.app"><img src="docs/preview.png" width="100%" alt="Four screens: the open box with its five gifts, the dinner card with the candle lit, two hand-drawn movie tickets, and the letter on lined paper"></a>
</p>

## What's in the box

| | |
|---|---|
| **A letter** | Yours, typed onto lined paper, or photos of one you wrote by hand. It slides out of a sealed envelope. |
| **A song** | A record in a painted sleeve. It plays when they pick it up. |
| **Dinner, on you** | A table for two that they set themselves: tap the candle to light it, tap each glass to pour. Name the restaurant, or leave it up to them. |
| **Movie night** | Two tickets. Tear a stub off and it opens a text to you, already typed. |
| **Flowers** | A bunch of tulips that comes up close and turns slowly. Drag to spin it. |

Everything can be picked up and flung, cards pull down to close, and a tap on bare paper throws a few petals. When the last gift has been opened, the bird flies back, lands on the title's tag, and the tag turns over to show who it's from. Pick the background it's all painted on: a sky, a meadow, dusk, or the seaside. Each has a little life in it: a town on the horizon with a windmill turning, a hot-air balloon drifting over, a bird that lands on the box and waits for it to be opened. Their name hangs at the top on a gift tag. Each drawing draws itself, pencil first and then the paint, the way it would be made by hand.

## Make one

Everything personal is in **one file**, [`care-package.config.ts`](care-package.config.ts): both names, every word, the songs and the letter.

### With an AI agent (easiest)

Open a terminal in an empty folder and give your agent this. Fill in the first line, or leave it off and it will ask:

```text
Their name is ___, our song is ___, and I want to take them to ___.

Make me a care package from https://github.com/throughnateseyes/care-package.
Read its AGENTS.md first and follow it: work in a private copy (never a fork),
ask me whatever else it lists, fill in care-package.config.ts with my answers,
run the check, show me screenshots, and then help me put it online privately.
```

[`AGENTS.md`](AGENTS.md) tells the agent what to ask you, where each answer goes, how to find a song that will play, how to handle photos of a handwritten letter, how to check its work, and how to deploy. It also tells it not to write your letter for you.

> **Don't fork this.** A fork of a public repository is public, and yours will have your letter in it. Use the green **Use this template** button at the top of this page and choose **Private**, or let your agent do it.

### By hand, no coding (about 10 minutes)

You need a free [GitHub](https://github.com/signup) account and a free [Vercel](https://vercel.com/signup) account. Sign up for Vercel with GitHub and the two are already connected.

**1. Copy it and put it online.** Click this:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthroughnateseyes%2Fcare-package&project-name=care-package&repository-name=care-package)

Vercel copies the project into your GitHub as a new repository of your own, not a fork (keep "private" ticked), and gives it a web address. Open it: you'll see a package for "sam" from "alex".

**2. Make it yours.** On GitHub, open your copy, click `care-package.config.ts`, then the pencil (✏️). Change `to` and `from` at the top first, then work down the file; every line has a note beside it. Click **Commit changes**. The new version is online in about a minute.

**3. Send it.** Open it on your own phone first, sound on. Then text them the link. The preview in the message is the little town, the wrapped box, and their name on the tag.

To rename the link, go to Vercel → your project → Settings → Domains and edit the `.vercel.app` address (say, `for-sam.vercel.app`).

### On your computer

Needs [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). It refreshes when you save the config.

```bash
npm run check
```

That reads your config and tells you in plain words what's still a sample, what's missing, and whether your songs can play. (The check itself needs Node 22.18 or newer.)

## The parts people ask about

**Picking a song.** Both songs play from YouTube. The ID is the part after `v=` in a link: in `youtube.com/watch?v=za4N9VsyLPo` it's `za4N9VsyLPo`. Some videos aren't allowed to play on other sites; uploads labelled "Topic" and official audio almost always are. `npm run check` tells you if yours can't.

**Why it starts with "tap anywhere".** Phones don't let a page play sound until it's been touched. The first tap starts the music.

**A handwritten letter.** The best version. Photograph each page straight on in good light, save them as JPEGs in `public/letter/`, and list them in `letter.photos`: `["/letter/page-1.jpg", "/letter/page-2.jpg"]`. Photos replace the typed letter, and they can tap a page to read it full screen.

**The background.** Set `scene` in the config to `"sky"`, `"meadow"`, `"dusk"` or `"seaside"`. To try one without editing anything, add it to the address: `?scene=dusk`. Each scene has something moving in it (a paper plane, butterflies, fireflies and a shooting star when you tap the sky, a boat under sail); `extras: false` keeps the page still.

<p align="center"><img src="docs/scenes.png" width="100%" alt="The same open care package on four painted backgrounds: sky, meadow, dusk and seaside"></p>

**The title.** It hangs on a gift tag by default. `titleStyle` in the config can also be `"ribbon"`, `"cloud"` or `"bare"`; `?title=ribbon` on the address tries one.

**Your own record sleeve.** Put a square picture in `public/` and set `song.cover: "/cover.jpg"`. Left empty, the sleeve is painted for you with the song's title on it.

**Privacy.** The page is hidden from search engines, has no tracking and stores nothing. But your copy of the code holds your letter and maybe your number, so keep that repository private, and never make it by forking this one: a fork of a public repository is public for good.

**A long name.** It fits. The tag and the tickets set a long name smaller so it stays on them, and the truck does the same. A nickname reads bigger.

**Phones.** It's built for a phone held upright and checked from 320px wide up. On a laptop the gifts sit in an arc. If their phone is set to reduce motion, the box is already open when they arrive.

## How it's drawn

Nothing here is an image file. Every drawing is a short function that takes a pen and makes marks in the order a hand would:

```ts
// from the envelope in components/drawings.ts, trimmed
pen.paper(envelope);                          // white things are the paper
pen.line(envelope, { closed: true, twice: true }); // pencil, gone over twice
pen.wash(flap, INK.shade, { a: 0.2 });        // a wash that misses its line a little
seal(pen, 60, 71, 10.5);
```

[`components/marks.ts`](components/marks.ts) is the pen: a graphite line that wobbles, presses harder mid-stroke and skips on the paper's tooth, and a watercolour wash that never quite fills its outline, settles toward the lower right and dries with a darker edge. Every wobble is seeded, so a drawing is identical on every phone. Lines grow and washes spread, which is how a drawing draws itself.

Run it locally and open [`/lab`](http://localhost:3000/lab) to see every drawing on one sheet, or `/lab?draw` to watch them being made. To change one, edit its function in [`components/drawings.ts`](components/drawings.ts); the house rules are at the top of that file. To change every colour at once, edit `INK` in `marks.ts`.

The whole page is set in one typeface, [Newsreader](https://fonts.google.com/specimen/Newsreader), the way a picture book is. Swap it in [`app/page.tsx`](app/page.tsx).

## Credits

Made by [Nate](https://throughnateseyes.com), first for one person, now for anyone.

The idea of drawing by hand in code, marks made in a medium's own order, with texture rubbed in rather than filtered on, owes a lot to the craft notes in [anidoodle](https://github.com/alexgreensh/anidoodle). The engine here is its own small thing, written for this page.

The example songs belong to their artists and play through YouTube's own player. Everything else is MIT licensed: use it, change it, send it.
