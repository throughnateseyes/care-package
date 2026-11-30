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
      <CarePackage />
    </div>
  );
}
