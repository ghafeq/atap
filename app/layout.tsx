import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../packages/typography/fonts.css";
import "../packages/typography/styles.css";
import "../packages/color/tokens.css";
import "../packages/spacing/tokens.css";
import "../packages/sizing/tokens.css";
import "../packages/icon/tokens.css";
import "../packages/shape/tokens.css";
import "../packages/border/tokens.css";
import "../packages/elevation/tokens.css";
import "../packages/layout/tokens.css";
import "../packages/motion/tokens.css";
import "../packages/accessibility/tokens.css";

export const metadata: Metadata = { title: "Atap" };
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="font-body">{children}</body>
    </html>
  );
}
