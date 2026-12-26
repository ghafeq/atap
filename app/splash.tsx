"use client";

import { useEffect, useState } from "react";
import { useAtap } from "@/state/provider.tsx";
import { safeStore } from "@/state/storage.ts";
import "./splash.css";

/** How long it stays, in milliseconds: five walks of the dog. One takes 2/3 second, as in public/splash-dog.svg. */
const FIVE_WALKS = (5 * 2000) / 3;
const SEEN = "atap:splash";

// Per tab, and it never throws. Nothing touches `window` until an effect.
const store = safeStore(() => window.sessionStorage);

/**
 * The first thing people see. The server draws it, so it is there before any script.
 * Only a picture: screen readers get the page behind it at once. Rules: docs/design-language/motion/rules.md#splash-screen
 */
export function Splash() {
  const isReady = useAtap().state.status === "ready";
  const [phase, setPhase] = useState<"shown" | "leaves" | "gone">("shown");

  useEffect(() => {
    if (phase !== "shown" || !isReady) return;
    const leave = () => {
      store.setItem(SEEN, "1");
      setPhase("leaves");
    };
    const firstPaint = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now();
    const left = store.getItem(SEEN) === null ? Math.max(0, firstPaint + FIVE_WALKS - performance.now()) : 0;
    const timer = setTimeout(leave, left);
    window.addEventListener("pointerdown", leave);
    window.addEventListener("keydown", leave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("keydown", leave);
    };
  }, [phase, isReady]);

  if (phase === "gone") return null;
  return (
    <div
      className="splash"
      aria-hidden="true"
      data-leaves={phase === "leaves" || undefined}
      onTransitionEnd={() => setPhase("gone")}
    >
      <img className="splash-dog" src="/splash-dog.svg" alt="" width={939} height={830} fetchPriority="high" />
    </div>
  );
}
