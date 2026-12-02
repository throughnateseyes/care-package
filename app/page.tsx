import { Newsreader } from "next/font/google";
import CarePackage from "@/components/CarePackage";
import "@/components/care-package.css";

// The page's one typeface: Newsreader, the way a picture book is set. Roman
// for titles and reading, italic for asides and the letter. care-package.css
// and the drawings read it by this variable name. To try another face, swap
// it here for any Google Font that has an italic.
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", variable: "--font-cp-serif" });

export default function Page() {
  return (
    <div className={serif.variable}>
      {/* The music comes from YouTube, and "tap anywhere" waits for its
          player. Opening the connections and fetching the player's script
          from the HTML, before the page's own code has run, is what gets a
          slow phone to that tap sooner. React moves these into <head>. */}
      <link rel="preconnect" href="https://www.youtube.com" />
      <link rel="preconnect" href="https://i.ytimg.com" />
      <script async src="https://www.youtube.com/iframe_api" />
      <CarePackage />
    </div>
  );
}
