/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  YOUR CARE PACKAGE. This is the only file you need to edit.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Every word on the page, both songs and the letter live here. Change what's between the quotes, save, and the page
 *  updates. Lowercase looks best: the whole page is written that way.
 *
 *  Start with `to` and `from` just below. Most other lines use them, so the page
 *  already reads right once those two are set.
 */

/** Their name, or what you call them. It's painted on the truck and becomes the title. */
const to = "sam";
/** Your name, as you'd sign a note. */
const from = "nate";

export const config = {
  to,
  from,

  /* ── the background ─────────────────────────────────────────────────────
     What the page is painted on. One of:
       "sky"      a pale blue sky and clouds
       "meadow"   sky, a sun, and green hills with flowers
       "dusk"     lilac, rose and gold, with a moon and the first stars
       "seaside"  the sea, a little sailboat, and sand */
  scene: "sky" as "sky" | "meadow" | "dusk" | "seaside",
  // What the title at the top sits on, so it reads against any background:
  //   "tag"     a gift tag hanging on a string
  //   "ribbon"  a ribbon with two tails
  //   "cloud"   a cloud
  //   "bare"    a patch of paper the sky was not painted over
  titleStyle: "tag" as "tag" | "ribbon" | "cloud" | "bare",
  // The small things that move in the background: a hot-air balloon, a bird
  // that lands on the box, butterflies, fireflies, a sailing boat. `false`
  // leaves the page still.
  extras: true,

  /* ── the link preview ───────────────────────────────────────────────────
     What shows when you paste the link into a message. */
  page: {
    title: `for ${to}`,
    description: "a little care package. tap to open.",
  },

  /* ── the delivery ───────────────────────────────────────────────────────
     A line waits on screen, they tap, a truck brings the box. */
  intro: {
    line: "a little delivery is on its way",
    tap: "tap anywhere",
  },
  truck: {
    side: `for ${to}`, // painted on the truck; keep it short (about 12 letters)
    honk: "beep beep ♡",
  },
  box: {
    openIt: "open it",
    title: `for ${to}`, // writes itself at the top once the truck has left
    // A second, smaller line under the name. Left empty on purpose: the name
    // is enough, and nobody needs telling that gifts can be tapped.
    afterOpen: "",
    replay: "watch it arrive again",
  },

  /* ── the ending ─────────────────────────────────────────────────────────
     Once all five gifts have been opened, the title's tag turns over. This
     is what is written on its back. Set `sign` to "" to leave the ending out. */
  ending: {
    sign: `love, ${from}`, // no ♡ here: at this size it falls back to another font
    line: "that's everything, for now",
  },

  /* ── the redeem buttons ─────────────────────────────────────────────────
     "redeem dinner" and "redeem movie night" open Messages with a line already
     typed. Put your number here (e.g. "+15551234567") so it goes to you, or
     leave it "" and they pick who to send it to. */
  redeemTo: "",

  /* ── gift 1: dinner ───────────────────────────────────────────────────── */
  dinner: {
    label: "dinner, on me", // read out by screen readers when the gift is tapped
    title: "dinner, on me",
    // The restaurant, if you have one in mind: "lucia's", "that ramen place".
    // It is written under the title as "at lucia's". "" leaves it open.
    place: "",
    body: "one dinner, anywhere you want, whenever you want. i'll make the reservation, you just show up.",
    ps: "p.s. dress up. i will too ♡", // "" hides it
    redeem: "redeem dinner",
    redeemText: "i'm redeeming my dinner 🍝",

    // The card is a table for two that they set themselves: tap the candle
    // to light it, tap each glass to pour. These are the words along the way.
    table: {
      reserved: "reserved", // lettered on the little card on the table
      light: "light the candle",
      pour: "now pour two glasses",
      toast: "to us ♡",
    },
  },

  /* ── gift 2: movie night ─────────────────────────────────────────────── */
  movie: {
    label: "movie night tickets",
    title: "movie night",
    body: "two tickets, any movie, any night. they don't expire. the other seat's mine.",
    redeem: "redeem movie night",
    redeemText: "movie night? 🎬",
    // hand-lettered on the two tickets
    cinema: "the picture house",
    film: "your pick", // or the film you want to see together
    seats: [`next to ${from}`, `next to ${to}`],
  },

  /* ── music ──────────────────────────────────────────────────────────────
     Both songs play from YouTube. The ID is the part after "v=" in a YouTube
     link: youtube.com/watch?v=za4N9VsyLPo → "za4N9VsyLPo". Pick a video that
     allows embedding (most "Topic" uploads and official audio do).

     `background` plays softly from their first tap. `song` is the record gift:
     it plays when they open it and pauses the background until it's closed. */
  background: {
    youtubeId: "za4N9VsyLPo", // Wind of Tomorrow · Sunset Rollercoaster
    volume: 0.4, // 0 to 1
  },

  /* ── gift 3: a song ──────────────────────────────────────────────────── */
  song: {
    label: "a song",
    note: "this song reminded me of you this morning on my walk.",
    title: "our own summer",
    artist: "the black skirts",
    youtubeId: "LwtgRAge4B4", // Our Own Summer · The Black Skirts
    volume: 0.7,
    length: "5:08", // shown until the real length loads
    credit: "turn your sound up",
    // A square picture for the record sleeve, e.g. "/cover.jpg" for a file you
    // put in /public. Leave it "" for a painted sleeve with the title on it.
    cover: "",
  },

  /* ── gift 4: the letter ─────────────────────────────────────────────────
     Two ways to write it. Type it here and it's set on lined paper in a
     handwriting font. Or write it by hand, photograph each page, put the
     photos in /public/letter/ and list them in `photos`: photos win. */
  letter: {
    label: "a letter",
    title: `for ${to}'s eyes only`,
    date: "", // e.g. "nov 29" — "" leaves it off
    greeting: `hi ${to},`,
    paragraphs: [
      "i wanted to make you something you could open, so here it is. a little box, a few things inside, and this.",
      "you make ordinary days feel like the good ones. thank you for being exactly who you are.",
      "everything in here is real, so tap redeem whenever you want them.",
    ],
    signoff: `— ${from}`,
    // e.g. ["/letter/page-1.jpg", "/letter/page-2.jpg"]
    photos: [] as string[],
  },

  /* ── gift 5: flowers ────────────────────────────────────────────────────
     Tapping the bouquet brings it up close, turning slowly; they can spin
     it with a finger. */
  flowers: {
    label: "flowers",
    note: "these are for you ♡",
    turn: "drag to turn", // the hint under them; "" hides it
  },
};

/* ── nothing to edit below here ─────────────────────────────────────────── */

export type GiftId = "dinner" | "movie" | "music" | "letter" | "flowers";
