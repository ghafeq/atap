import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@design-system/motion/tokens.css";
import "../../shared/example.css";
import "./sequence.css";

export const metadata: Metadata = { title: "Sequence example" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
