# care package

A little care package you send as a link. A truck drives in with their name on the side, drops off a box, and when they tap it open there's a handwritten-style letter, a song, flowers, and two coupons (dinner and a movie) they can redeem by text.

**[Open the demo →](https://care-package-demo.vercel.app)** Best on a phone, with the sound on.

[![The care package on a phone: the open box with five gifts, the dinner coupon, the letter, and the song](docs/preview.png)](https://care-package-demo.vercel.app)

Everything you'd want to change is in **one file**, [`care-package.config.ts`](care-package.config.ts): the names, every word, both songs, the letter, and the two people drawn at the dinner table. You don't need to know how to code.

## Make yours (about 10 minutes, no coding)

You need a free [GitHub](https://github.com/signup) account and a free [Vercel](https://vercel.com/signup) account. Sign up for Vercel with GitHub and the two are already connected.

**1. Copy it and put it online.** Click this button:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthroughnateseyes%2Fcare-package&project-name=care-package&repository-name=care-package)

Vercel copies this project into your GitHub and gives it a web address. When it says it's done, open the link: you'll see a package addressed to "sam" from "alex".

**2. Make it yours.** On GitHub, open your copy, click `care-package.config.ts`, then the pencil icon (✏️) to edit it. Change `to` and `from` at the top first; most of the page already uses them. Then go down the file and rewrite anything you like. Click **Commit changes** when you're done. Vercel puts the new version online in about a minute.

**3. Give it a nicer link (optional).** In Vercel, open the project → **Settings** → **Domains**, and edit the `.vercel.app` address to something like `for-sam.vercel.app`.

**4. Send it.** Text them the link. The preview in the message shows the wrapped box with their name over it.

Open it on your own phone first, with the sound on.

## What you can change

All of these are in `care-package.config.ts`, with notes beside each line.

| Part | What's there |
|---|---|
| **Names** | `to` is painted on the truck and becomes the title. `from` signs the letter and goes on the movie ticket. |
| **The letter** | A greeting, as many paragraphs as you want, and a sign-off. It's set on lined paper in a handwriting font. |
| **Dinner** | The title, the offer, a p.s., and a line in a speech bubble over the table. |
| **The two people** | Hair (`short`, `long`, `bun`, `curly` or `bob`), hair colour, skin and shirt colour, for each of you. |
| **Movie night** | The offer, the cinema's name, the film, and the two seats printed on the tickets. |
| **Redeem buttons** | Put your phone number in `redeemTo` and "redeem dinner" opens a text to you with a line already typed. |
| **The songs** | A soft background song from the first tap, and "their" song on the record gift. Both are YouTube videos. |
| **The record sleeve** | Drawn for you with the song's title on it, or use your own square picture. |
| **Flowers** | The note that appears when they tap the bouquet. |

### Picking the songs

Both songs play from YouTube. Find the song on YouTube and copy the ID from the link: in `youtube.com/watch?v=za4N9VsyLPo` the ID is `za4N9VsyLPo`. Put it in `background.youtubeId` or `song.youtubeId`.

Some videos aren't allowed to play on other websites. The auto-generated "Topic" uploads (search for the song plus "topic") and official audio uploads almost always are. If a song doesn't play, try a different upload of it.

Browsers don't let pages play sound on their own, so the music starts on their first tap. That's why the page opens on "tap anywhere."

### Writing the letter by hand instead

A real handwritten page is the best version of this. Write it, take a photo straight on in good light, and crop it to the page.

1. On GitHub, open the `public/letter` folder → **Add file** → **Upload files**, and upload your photos (say `page-1.jpg`, `page-2.jpg`).
2. In `care-package.config.ts`, list them: `photos: ["/letter/page-1.jpg", "/letter/page-2.jpg"]`.

When `photos` has anything in it, the photos are used instead of the typed letter. They can tap a page to read it full screen and zoom in.

### Your own record sleeve

Upload a square picture to `public/` (say `cover.jpg`) and set `song.cover: "/cover.jpg"`. Leave it `""` for the drawn sleeve.

## Running it on your computer

If you'd rather edit in a code editor and see changes instantly, you'll need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). It refreshes every time you save the config.

## Changing the look

- **Colours of the page**: the variables at the top of [`components/care-package.css`](components/care-package.css) (ink, rose accent, paper) and the sky gradient in `.cp-sky`.
- **Colours of the drawings**: each drawing carries its own, in [`components/art.tsx`](components/art.tsx) (truck, box, gifts) and [`components/DinnerScene.tsx`](components/DinnerScene.tsx).
- **Fonts**: [`app/page.tsx`](app/page.tsx). Any [Google Font](https://fonts.google.com) can be swapped in.

The code is commented throughout, including why things are the way they are. [`components/CarePackage.tsx`](components/CarePackage.tsx) reads top to bottom as the delivery's shot list.

## Good to know

- **It's hidden from search engines.** It's meant for one person, reached by the link you send.
- **Made for phones.** It's been tested most on iPhone Safari, which is where it's most likely to be opened. On a laptop it shows the same scene with sky on either side.
- **The truck delivers every time** the page is opened. There's a "watch it arrive again" link once it's open.
- **Respects reduced motion.** If their phone is set to reduce motion, the box is already open when they arrive.
- **No accounts, no database, no tracking.** It's a single static page.

## Credits

Made by [Nate](https://throughnateseyes.com), first for one person, now for anyone.

The fonts are [Send Flowers](https://fonts.google.com/specimen/Send+Flowers), [Nothing You Could Do](https://fonts.google.com/specimen/Nothing+You+Could+Do) and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) from Google Fonts, and [Geist](https://vercel.com/font). The example songs belong to their artists and are played through YouTube's own player. Everything else here is MIT licensed: use it, change it, send it.
