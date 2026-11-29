import { GeistSans } from "geist/font/sans";
import { Barlow_Condensed, Courier_Prime, DM_Mono, Figtree, Gaegu, Instrument_Serif, Newsreader, Nothing_You_Could_Do, Send_Flowers } from "next/font/google";
import TypeLab from "@/components/TypeLab";

const f1 = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--f-instrument" });
const f2 = Send_Flowers({ weight: "400", subsets: ["latin"], variable: "--f-flowers" });
const f3 = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], variable: "--f-nycd" });
const f4 = Figtree({ subsets: ["latin"], variable: "--f-figtree" });
const f5 = Gaegu({ weight: ["400", "700"], subsets: ["latin"], variable: "--f-gaegu" });
const f6 = Barlow_Condensed({ weight: ["500", "600", "700"], subsets: ["latin"], variable: "--f-barlow" });
const f7 = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--f-dmmono" });
const f8 = Courier_Prime({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-courier" });
const f9 = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-newsreader" });

/** /lab/type — type directions side by side, for choosing the page's faces. */
export default function Page() {
  return (
    <div className={[GeistSans, f1, f2, f3, f4, f5, f6, f7, f8, f9].map((f) => f.variable).join(" ")}>
      <TypeLab />
    </div>
  );
}
