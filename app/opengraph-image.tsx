import { ImageResponse } from "next/og";
import { config } from "@/care-package.config";
import { BOX_VB, boxClosed } from "@/components/drawings";
import { toSvg } from "@/components/marks";

/**
 * The picture a link to the page unfurls into in a message: the wrapped box,
 * still closed, with their name over it. It's the present before it's a page.
 *
 * The box is the page's own drawing (drawings.ts), made by the same pen. There
 * is no canvas on the server, so the pen writes it out as an SVG instead
 * (`toSvg` in marks.ts) and that is placed in the image.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A blue gift box tied with a cream bow, drawn in pencil and watercolour.";

async function loadFont(family: string, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`;
  const css = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } }).then((r) => r.text());
  const src = css.match(/src: url\((.+?)\)/)?.[1];
  if (!src) throw new Error(`no font source for ${family}`);
  return fetch(src).then((r) => r.arrayBuffer());
}

export default async function Image() {
  const title = config.box.title;
  // If Google Fonts can't be reached at build time, fall back to the default
  // face rather than fail the build.
  const font = await loadFont("Newsreader:wght@500", title).catch(() => null);
  const box = toSvg(boxClosed, BOX_VB, [380, 380]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#f7f0e4",
        }}
      >
        <div style={{ display: "flex", fontFamily: font ? "Newsreader" : undefined, fontSize: 84, letterSpacing: -2, color: "#54463f", marginBottom: -34 }}>{title}</div>
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(box)}`} width={380} height={380} alt="" />
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Newsreader", data: font, style: "normal", weight: 500 }] : [] },
  );
}
