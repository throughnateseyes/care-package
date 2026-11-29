import { GeistSans } from "geist/font/sans";
import { Instrument_Serif, Nothing_You_Could_Do, Send_Flowers } from "next/font/google";
import CarePackage from "@/components/CarePackage";
import "@/components/care-package.css";

// The page's four faces. care-package.css reads them by these variable names.
//   Send Flowers          the name, on the truck and then the title
//   Nothing You Could Do  everything that's "handwritten"
//   Instrument Serif      card titles, the drawn record sleeve
//   Geist Sans            body text and the small print on the tickets
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], display: "swap", variable: "--font-cp-serif" });
const script = Send_Flowers({ weight: "400", subsets: ["latin"], display: "block", variable: "--font-cp-script" });
const hand = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], display: "block", variable: "--font-cp-hand" });

export default function Page() {
  return (
    <div className={`${GeistSans.variable} ${serif.variable} ${script.variable} ${hand.variable}`}>
      <CarePackage />
    </div>
  );
}
