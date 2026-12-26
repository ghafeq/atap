"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Loop, type LoopProps } from "@design-system/motion/loop";
import { Choice, useSettings } from "../../shared/settings.tsx";
import { useLoopDemo } from "./use-loop-demo.ts";

/** The page owns these. loop.css has a light and a dark set. */
const GREYS: LoopProps["colors"] = ["var(--grey-1)", "var(--grey-2)", "var(--grey-3)"];

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const WORDS = {
  ready: "Nothing is running.",
  working: "Working…",
  done: "Done.",
  cancelled: "Cancelled.",
};

export function LoopExample() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const settings = useSettings((setting) =>
    setting === "speed" ? demo.restart() : demo.stop(),
  );
  const demo = useLoopDemo(settings.times.duration.panel);
  const working = demo.work === "working";

  const onEscape = useEffectEvent(demo.cancel);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main>
      <h1>Loop</h1>

      <div className="stage" data-theme={theme} {...settings.stage}>
        <Loop active={working} paused={demo.paused} colors={GREYS} className="shape">
          <button type="button" onClick={working ? demo.finish : demo.start}>
            {working ? "Finish" : "Start"}
          </button>
        </Loop>
      </div>

      <p role="status">
        {WORDS[demo.work]}
        {working && demo.paused && " The motion is paused."}
      </p>

      <div className="buttons">
        <button type="button" aria-pressed={demo.paused} onClick={demo.togglePause}>
          Pause motion
        </button>
        <button type="button" onClick={demo.round ? demo.stop : demo.repeat}>
          {demo.round ? `Stop (${demo.round} of ${demo.repeats})` : `Repeat ${demo.repeats} times`}
        </button>
        <button type="button" onClick={demo.cancelMidway}>Cancel midway</button>
      </div>

      <Choice legend="Theme of the shape" options={THEMES} value={theme} onChange={setTheme} />
      {settings.controls}

      <p className="hint">
        Tap the shape to start the work, and again to finish it. One round of the colors takes 12
        seconds, so watch for a while. Escape cancels the work.
      </p>
    </main>
  );
}
