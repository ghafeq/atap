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
import "./globals.css";
import { SiteHeader } from "@/patterns/site-header.tsx";
import { AtapProvider } from "@/state/provider.tsx";
import { DemoControls } from "./demo-controls.tsx";
import { RouteGuard } from "./route-guard.tsx";

const description =
  "A demo for buying small business insurance online, from the first question to an active policy. Fictional data only.";

export const metadata: Metadata = {
  title: { default: "Atap", template: "%s | Atap" },
  description,
  openGraph: { title: "Atap", description },
  // Search engines must not show a demo as a real insurer.
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="font-body">
        <AtapProvider>
          <SiteHeader action={<DemoControls />} />
          <RouteGuard>{children}</RouteGuard>
        </AtapProvider>
      </body>
    </html>
  );
}
