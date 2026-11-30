import { Newsreader } from "next/font/google";
import Lab from "@/components/Lab";
import "@/components/care-package.css";

const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", variable: "--font-cp-serif" });

/** /lab — every drawing on one sheet, for judging a change to the art.
 *  Add ?draw to watch each one draw itself. */
export default function Page() {
  return (
    <div className={serif.variable}>
      <Lab />
    </div>
  );
}
