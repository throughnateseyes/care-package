import { ImageResponse } from "next/og";
import { config } from "@/care-package.config";

/**
 * The picture a link to the page unfurls into in a message: the wrapped box,
 * still closed, with their name over it. It's the present before it's a page.
 *
 * The box is redrawn here as a string rather than imported from
 * components/art.tsx: that file is a client module, and a client module
 * imported into a server route arrives as a reference, not a drawing. Same
 * paths, same colours, with the baby's breath placed by hand.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A pale blue gift box tied with a cream bow and baby's breath.";

const INK = "#5d4a43";
const florets = [
  [62, 30], [68, 22], [56, 22], [74, 30], [60, 14], [50, 28], [70, 12],
  [108, 26], [116, 20], [112, 32], [122, 28], [104, 16], [118, 10],
];
const flor = florets
  .map(
    ([x, y]) =>
      `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4]
        .map((i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          return `<circle cx="${(Math.cos(a) * 1.9).toFixed(2)}" cy="${(Math.sin(a) * 1.9).toFixed(2)}" r="1.9" fill="#fffdf8" stroke="#ddd5c8" stroke-width="0.4"/>`;
        })
        .join("")}<circle r="1.1" fill="#d9d39a"/></g>`,
  )
  .join("");

const BOX_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 170" width="340" height="340">
<g fill="none" stroke="#9bb08f" stroke-width="0.9" stroke-linecap="round"><path d="M74 46 Q66 36 62 30 M70 40 Q70 28 68 22 M66 38 Q58 30 56 22 M100 44 Q108 34 108 26 M104 40 Q114 28 116 20 M102 38 Q112 34 122 28"/></g>
${flor}
<path d="M24 74 L38 64 H150 L136 74 Z" fill="#9fb4e0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M136 74 L150 64 V150 L136 160 Z" fill="#9fb4e0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<rect x="24" y="74" width="112" height="86" rx="5" fill="#bccdee" stroke="${INK}" stroke-width="2.4"/>
<path d="M28 146 H132 V152 Q132 156 128 156 H32 Q28 156 28 152 Z" fill="#aabfe8"/>
<rect x="72" y="74" width="16" height="86" fill="#fff5e6" stroke="${INK}" stroke-width="1.8"/>
<path d="M18 50 L32 40 H156 L142 50 Z" fill="#cad8f2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M142 50 L156 40 V64 L142 76 Z" fill="#9fb4e0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<rect x="18" y="50" width="124" height="26" rx="4" fill="#bccdee" stroke="${INK}" stroke-width="2.4"/>
<path d="M72 50 L86 40 H102 L88 50 Z" fill="#fff5e6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
<rect x="72" y="50" width="16" height="26" fill="#fff5e6" stroke="${INK}" stroke-width="1.8"/>
<path d="M64 70 L70 52 L76 56 Z M108 70 L100 52 L94 56 Z" fill="#fff5e6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M86 46 C70 24 50 26 54 40 C56 50 74 50 86 46 Z" fill="#fff5e6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M86 46 C102 24 122 26 118 40 C116 50 98 50 86 46 Z" fill="#fff5e6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<ellipse cx="86" cy="46" rx="7" ry="6" fill="#fff5e6" stroke="${INK}" stroke-width="2.4"/>
</svg>`;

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
  const font = await loadFont("Send+Flowers", title).catch(() => null);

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
          background: "linear-gradient(180deg, #dde6f3 0%, #ece9f2 40%, #f8efec 75%, #fbf3ea 100%)",
        }}
      >
        <div style={{ display: "flex", fontFamily: font ? "Send Flowers" : undefined, fontSize: 92, color: "#cf6f86", marginBottom: -6 }}>{title}</div>
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(BOX_SVG)}`} width={340} height={340} alt="" />
        <div style={{ display: "flex", width: 320, height: 34, marginTop: -26, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(93,74,67,0.18) 0%, rgba(93,74,67,0) 100%)" }} />
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Send Flowers", data: font, style: "normal", weight: 400 }] : [] },
  );
}
