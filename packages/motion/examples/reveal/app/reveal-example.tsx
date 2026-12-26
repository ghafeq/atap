"use client";

import { type MouseEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { Reveal, type RevealOrigin } from "@design-system/motion/reveal";
import { Choice, useSettings } from "../../shared/settings.tsx";
import { useRevealDemo } from "./use-reveal-demo.ts";

const VARIANTS = [
  { value: "wipe", label: "Wipe" },
  { value: "dust", label: "Dust" },
] as const;

/** Both variants start fast: about half is done after this part of the time. */
const HALF_DONE = 0.15;

export function RevealExample() {
  const [variant, setVariant] = useState<"wipe" | "dust">("wipe");
  const settings = useSettings(() => demo.stop());
  const { panel, panelExit } = settings.times.duration;
  const demo = useRevealDemo({
    open: panel,
    close: variant === "dust" ? panel : panelExit,
    halfway: panel * HALF_DONE,
  });
  const { revealed, transition } = demo;

  const frame = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const second = useRef<HTMLButtonElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const focusWasInside = useRef(false);

  // A scene that is covered cannot keep the focus. Hand it to the other scene.
  useEffect(() => {
    if (!focusWasInside.current) return;
    focusWasInside.current = false;
    const next = revealed ? second.current : (first.current ?? toggle.current);
    next?.focus({ preventScroll: true });
  }, [revealed]);
  const noteFocus = () => {
    focusWasInside.current = frame.current?.contains(document.activeElement) ?? false;
  };

  const onEscape = useEffectEvent(() => {
    noteFocus();
    demo.escape();
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const scene = (
    <button
      ref={second}
      type="button"
      className="scene new"
      onClick={() => {
        noteFocus();
        demo.hide();
      }}
    >
      Second scene
    </button>
  );

  return (
    <main>
      <h1>Reveal</h1>

      <div ref={frame} className="stage" {...settings.stage}>
        {variant === "wipe" ? (
          <Reveal
            variant="wipe"
            revealed={revealed}
            transition={transition}
            origin={demo.origin}
            className="frame"
            from={
              <button
                ref={first}
                type="button"
                className="scene old"
                onClick={(event) => {
                  noteFocus();
                  demo.show(placeOf(event));
                }}
              >
                First scene. Tap anywhere.
              </button>
            }
          >
            {scene}
          </Reveal>
        ) : (
          <Reveal
            variant="dust"
            revealed={revealed}
            transition={transition}
            src="/picture.svg"
            alt="A grey circle and a grey square"
            className="frame"
          >
            {scene}
          </Reveal>
        )}
      </div>

      <div className="buttons">
        <button ref={toggle} type="button" onClick={() => (revealed ? demo.hide() : demo.show())}>
          {revealed ? "Go back" : "Reveal"}
        </button>
        <button type="button" onClick={demo.round ? demo.stop : demo.repeat}>
          {demo.round ? `Stop (${demo.round} of ${demo.repeats})` : `Repeat ${demo.repeats} times`}
        </button>
        <button type="button" onClick={demo.cancelMidway}>Cancel midway</button>
      </div>

      <Choice
        legend="Variant"
        options={VARIANTS}
        value={variant}
        onChange={(next) => {
          demo.escape();
          setVariant(next);
        }}
      />
      {settings.controls}

      <p className="hint">
        The wipe opens from the place you tap. With the keyboard it opens from the center. Tap the
        second scene to go back, or press Escape.
      </p>
    </main>
  );
}

/** Where in the scene the tap was. A key press has no place, so it gives the center. */
function placeOf(event: MouseEvent<HTMLElement>): RevealOrigin | undefined {
  if (event.detail === 0) return undefined;
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  return { x: (event.clientX - left) / width, y: (event.clientY - top) / height };
}
