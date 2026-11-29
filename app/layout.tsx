import type { Metadata, Viewport } from "next";
import { config } from "@/care-package.config";

// Where the link preview image is served from. On Vercel this is the
// project's own address; locally, the dev server.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: config.page.title,
  description: config.page.description,
  // A care package is for one person, reached by the link you send. Keep it
  // out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // the browser bar wears the sky's top colour
  themeColor: "#dde6f3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
