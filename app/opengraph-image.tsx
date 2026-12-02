import { ImageResponse } from "next/og";
import { config } from "@/care-package.config";
import { BALLOON_VB, BOX_VB, SAILS_VB, backdrop, balloon, boxClosed, sails, titlePlate, windmillSpot } from "@/components/drawings";
import { toSvg } from "@/components/marks";

/**
 * The picture a link to the page unfurls into in a message: the page itself,
 * before it is opened. The sky and the little town, their name on the gift
 * tag, and the wrapped box waiting under it.
 *
 * Every part is the page's own drawing (drawings.ts), made by the same pen.
 * There is no canvas on the server, so the pen writes each one out as an SVG
 * instead (`toSvg` in marks.ts) and they are laid over one another here. Only
 * the name is type.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A gift tag with a name on it hangs over a wrapped blue box, in front of a small painted town.";

async function loadFont(family: string, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`;
  const css = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } }).then((r) => r.text());
  const src = css.match(/src: url\((.+?)\)/)?.[1];
  if (!src) throw new Error(`no font source for ${family}`);
  return fetch(src).then((r) => r.arrayBuffer());
}

const img = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export default async function Image() {
  const title = config.box.title;
  // If Google Fonts can't be reached at build time, fall back to the default
  // face rather than fail the build.
  const font = await loadFont("Newsreader:wght@500", title).catch(() => null);

  const W = size.width, H = size.height;
  // the tag is cut to the name: a long one is set smaller, not wider than the picture
  const type = Math.min(64, 560 / (Math.max(title.length, 4) * 0.47));
  const tagW = Math.round(Math.max(type * 6.4, title.length * type * 0.47 + 130));
  const tagH = Math.round(type * 1.2 + 78);
  const tagTop = 12;
  // drawn at half size and shown at full, so the pencil is as heavy here as on a phone
  const land = toSvg(backdrop(W / 2, H / 2, config.scene), [0, 0, W / 2, H / 2], [W, H]);
  const tag = toSvg(titlePlate("tag", tagW / 2, tagH / 2, config.scene), [0, 0, tagW / 2, tagH / 2], [tagW, tagH]);
  const box = toSvg(boxClosed, BOX_VB, [330, 330]);
  const air = toSvg(balloon, BALLOON_VB, [84, 126]);
  // the windmill is painted into the land without its sails (on the page they turn)
  const mill = windmillSpot(W / 2, H / 2, config.scene);
  const sail = mill ? 96 * mill.u : 0;
  const blades = toSvg(sails, SAILS_VB, [sail, sail]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#f7f0e4" }}>
        <img src={img(land)} width={W} height={H} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <img src={img(air)} width={84} height={126} alt="" style={{ position: "absolute", left: 1010, top: 26 }} />
        {mill && <img src={img(blades)} width={sail} height={sail} alt="" style={{ position: "absolute", left: mill.x * 2 - sail / 2, top: mill.top * 2 - sail / 2 }} />}
        {/* the string the tag hangs on */}
        <div style={{ position: "absolute", left: W / 2 - 1.5, top: 0, width: 3, height: tagTop + 30, background: "#8a766d" }} />
        <img src={img(tag)} width={tagW} height={tagH} alt="" style={{ position: "absolute", left: (W - tagW) / 2, top: tagTop }} />
        <div
          style={{
            position: "absolute",
            left: (W - tagW) / 2,
            top: tagTop + 32,
            width: tagW,
            height: tagH - 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: font ? "Newsreader" : undefined,
            fontSize: type,
            letterSpacing: -2,
            color: "#54463f",
          }}
        >
          {title}
        </div>
        <img src={img(box)} width={330} height={330} alt="" style={{ position: "absolute", left: (W - 330) / 2, top: H - 330 - 22 }} />
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Newsreader", data: font, style: "normal", weight: 500 }] : [] },
  );
}
