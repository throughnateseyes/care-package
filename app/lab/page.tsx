import { GeistSans } from "geist/font/sans";
import { Instrument_Serif, Nothing_You_Could_Do, Send_Flowers } from "next/font/google";
import Lab from "@/components/Lab";

const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], display: "swap", variable: "--font-cp-serif" });
const script = Send_Flowers({ weight: "400", subsets: ["latin"], display: "block", variable: "--font-cp-script" });
const hand = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], display: "block", variable: "--font-cp-hand" });

/** /lab — every drawing on one sheet, for judging a change to the art. */
export default function Page() {
  return (
    <div className={`${GeistSans.variable} ${serif.variable} ${script.variable} ${hand.variable}`}>
      <Lab />
    </div>
  );
}
