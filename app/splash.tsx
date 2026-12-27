"use client";

import { useEffect, useState } from "react";
import { motionTime } from "../packages/motion/components/page-settings.ts";
import { useAtap } from "@/state/provider.tsx";
import { safeStore } from "@/state/storage.ts";
import { SplashLogo } from "./splash-logo.tsx";
import "./splash.css";

/** How long the finished logo stays, in milliseconds. */
const SHORT_LOOK = 400;
/** Two morphs, and a short rest before each: see splash.css. With reduced motion it is 0. */
const morphTime = () => 3.2 * motionTime(document.body, "bounce");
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
    const left = store.getItem(SEEN) === null ? Math.max(0, firstPaint + morphTime() + SHORT_LOOK - performance.now()) : 0;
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
      className="splash no-print"
      aria-hidden="true"
      data-leaves={phase === "leaves" || undefined}
      onTransitionEnd={() => setPhase("gone")}
    >
      <SplashLogo />
    </div>
  );
}
