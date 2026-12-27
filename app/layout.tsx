import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./base-styles.ts";
import { JourneyShell } from "@/patterns/journey-shell.tsx";
import { AtapProvider } from "@/state/provider.tsx";
import { DemoControls } from "./demo-controls.tsx";
import { JourneySteps } from "./journey-steps.tsx";
import { PaymentVeil } from "./payment/payment-veil.tsx";
import { RouteGuard } from "./route-guard.tsx";
import { Splash } from "./splash.tsx";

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
          <Splash />
          <JourneyShell action={<DemoControls />} steps={<JourneySteps />}>
            <PaymentVeil />
            <RouteGuard>{children}</RouteGuard>
          </JourneyShell>
        </AtapProvider>
      </body>
    </html>
  );
}
