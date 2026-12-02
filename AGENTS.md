# Making a care package for someone: instructions for an AI agent

You are helping a person make a small gift page for someone they care about and
send it as a link. A truck drives in with the recipient's name on it and drops
off a box. Inside are a letter, a song, flowers, and two coupons (dinner and a
movie) that open a text message to redeem.

**Everything personal lives in one file: `care-package.config.ts`.** Your job is
to interview the person, fill that file in with their words, check it, show
them, and help them put it online. You should not need to touch any other file.

## 0. Start from a private copy. Never fork.

**A fork of a public repository is public, and it cannot be made private.** This
repository will hold a personal letter and maybe a phone number, so do not fork
it and do not push to a public repository.

If you are already inside a clone of `throughnateseyes/care-package`, carry on
and sort this out before the first push (step 6). If you are starting fresh,
make a new private repository from the template:

```bash
gh repo create for-them --template throughnateseyes/care-package --private --clone
```

Name it anything (`for-them` is a placeholder; avoid the recipient's full name
in a repository name). Without the GitHub CLI: clone this repository, delete
its `.git` folder, run `git init`, and push to a new **private** repository
only when the person says to.

## 1. Ask first (one round of questions)

Ask these together, in plain words. Offer the default in brackets so they can
just say "fine".

1. **Their name**, as it should be painted on the truck, and **your name**, as
   you'd sign a note. → `to`, `from`
2. **The letter.** This is the heart of it. Ask them to write it themselves, a
   few short paragraphs, or to send photos of a handwritten page. → `letter`
3. **Their song**: the one that goes on the record. Title, artist, and one line
   about why. → `song` (and optionally a softer background song → `background`)
4. **Dinner and a movie.** Is there a restaurant you have in mind, and a film
   you want to see together? [anywhere they like; their pick] →
   `dinner.place`, `movie.film`. They can also change what the two coupons
   promise. → `dinner.body`, `movie.body`
5. **One thing only the two of you would get**: an inside joke, a nickname,
   a line from that one night. Optional. → wherever it fits best: `dinner.ps`,
   `song.note`, `truck.honk`, `flowers.note` or `ending.line`
6. **Your phone number**, so "redeem" opens a text addressed to you. Optional.
   → `redeemTo`

Do not ask about anything else up front. The rest has good defaults. If they
already told you some of this when they started ("her name is…, our song
is…, the ramen place on 5th"), use it and ask only for what is missing.

One thing worth offering once they have seen it: the background. `scene` can
be `"sky"`, `"meadow"`, `"dusk"` or `"seaside"`. Adding `?scene=dusk` to the
address previews one without editing the config, and `docs/scenes.png` shows
all four. `extras: false` removes the small moving things in the background
(the balloon, the bird on the box, butterflies, fireflies, the boat).

## 2. Rules for the words

- **Use their words, not yours.** Fix typos if asked. Do not rewrite, polish or
  lengthen the letter, and never write it for them unprompted. If they ask for
  help, offer a draft and say plainly that it is a draft to make their own.
- **Lowercase**, the way the whole page is written. Keep lines short.
- Keep the config's keys and structure exactly as they are. Change values only.
- `truck.side` fits about 16 letters before it gets small. A long name on the
  title's tag or a ticket's seat line is set smaller so it fits; a nickname
  reads bigger.
- `dinner.place` is written under the dinner card's title as "at …", so give
  it the way you would say it: `"lucia's"`, `"that ramen place"`.
- `ending.sign` is the back of the title's tag, shown once every gift has been
  opened. Keep it as short as a sign-off (set it to `""` to leave the ending out).
- Leave a value `""` to hide it where the file's comments say that is allowed.

## 3. The songs

Both play from YouTube. The ID is the 11 characters after `v=` in a link.

- Search YouTube for the song plus `topic` or `official audio`. Auto-generated
  "Topic" uploads almost always allow playing on other sites.
- Put the ID in `song.youtubeId` (and `background.youtubeId`), and set
  `song.title`, `song.artist` and `song.length` to match.
- `npm run check` tells you if a video does not exist or cannot be embedded.

## 4. A handwritten letter (photos)

If they send photos of a real letter, use them: it is the best version.

- Convert HEIC to JPEG. Straighten and crop to the page. Resize to about
  1600px wide and keep each under 1.5 MB.
- **Strip location data** from the photos (phone photos carry GPS).
  On a Mac: `sips -s format jpeg -Z 1600 in.heic --out public/letter/page-1.jpg`
  writes a clean copy without the original's metadata.
- Save them in `public/letter/` and list them in `letter.photos`, in order:
  `["/letter/page-1.jpg", "/letter/page-2.jpg"]`. Photos replace the typed letter.
- Do not transcribe or quote the letter anywhere. It is private.

## 5. Check it, then look at it

```bash
npm install
npm run check
npm run dev
```

`npm run check` reads the config and lists anything broken (✗) or worth a
second look (!). Fix every ✗.

Then look at the page, on a phone-sized screen, the way the recipient will.
`npm run shots` (with `npm run dev` running; first time, run
`npx playwright install chromium`) saves a screenshot of every card at three
sizes to `.frames/`. Open them and check: the name on the truck, the letter,
the record sleeve, both tickets. Show the person before publishing.

## 6. Put it online

Ask before you publish anything. Then, either:

- **Vercel CLI**: `npx vercel` to preview, `npx vercel --prod` for the real link.
  This needs no GitHub repository at all, which is the most private way.
- **GitHub + Vercel**: push to a **private** repository of theirs and import it
  at vercel.com/new.

**The repository must be private, and must not be a fork** (see step 0). It
holds a personal letter and maybe a phone number. Before any push, check where
it is going: `git remote -v` must not point at `throughnateseyes/care-package`,
and `gh repo view --json visibility,isFork` must say `PRIVATE` and `false`. The
page itself is already hidden from search engines.

A nicer link: in Vercel, Project → Settings → Domains, rename the
`.vercel.app` address (for example `for-sam.vercel.app`).

Tell them to open the link on their own phone first, sound on, before sending.

## If they want to change how it looks

| To change | Edit |
|---|---|
| Any word, name, song, or the letter | `care-package.config.ts` |
| What the title sits on | `titleStyle` in `care-package.config.ts` (`?title=ribbon` previews one) |
| The background | `scene` in `care-package.config.ts` (to paint a new one, add it to `backdrop` in `components/drawings.ts`) |
| What moves in the background | `components/World.tsx`, and "the world" at the end of `components/care-package.css` |
| A drawing (the truck, the box, a gift, the dinner table) | `components/drawings.ts` |
| The colours everything is painted with | `INK` in `components/marks.ts` |
| The typeface | `app/page.tsx` (one Google Font, needs an italic) |
| Layout, sizes, motion | `components/care-package.css` |
| The order of the delivery, or a gesture | `components/CarePackage.tsx`, `components/cards.tsx` |

How the drawings work, in one paragraph: a drawing is a function that takes a
`pen` and makes pencil lines (`pen.line`) and watercolour washes (`pen.wash`)
in the order a hand would. `components/marks.ts` is the pen; read its header
and the house rules at the top of `components/drawings.ts` before drawing
anything new. `/lab` (while `npm run dev` is running) shows every drawing on
one sheet; `/lab?draw` shows each one drawing itself. Judge a change there
first.

Read the comment above any block before changing it. Several record things
that broke on a real iPhone: two YouTube players at once crashed Safari, state
set every frame made the page lag, and iOS ignores a play request that does
not come from a tap inside the player.
