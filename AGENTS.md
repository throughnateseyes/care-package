# Notes for coding agents

This is a one-page Next.js app: a care package sent as a link.

- **Customizing it for someone means editing `care-package.config.ts` only.** Every word, name, song, letter paragraph and the dinner figures' looks live there. Don't hard-code text in components.
- `components/CarePackage.tsx` is the page and the delivery choreography (read top to bottom as a shot list). `cards.tsx` holds what each gift opens into, `art.tsx` the drawings, `DinnerScene.tsx` the dinner card's scene, `useJukebox.ts` the one YouTube player both songs share.
- Read the comment above a block before changing it: several record things that broke on iPhone (two YouTube players crashed Safari; per-frame React state lagged the page; iOS ignores `playVideo()` from a tap outside the iframe).
- Styles are plain CSS in `components/care-package.css`, every class prefixed `cp-`.
- Verify visually: `npm run dev`, then `node scripts/shots.mjs http://localhost:3000` writes phone and laptop screenshots of every card to `.frames/`. Check at 390×844 as well as desktop.
