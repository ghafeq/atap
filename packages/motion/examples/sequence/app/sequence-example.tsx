"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Sequence } from "@design-system/motion/sequence";
import { Choice, useSettings } from "../../shared/settings.tsx";
import { useSequenceDemo } from "./use-sequence-demo.ts";

const VARIANTS = [
  { value: "success", label: "Success" },
  { value: "reveal", label: "Reveal" },
] as const;

export function SequenceExample() {
  const [variant, setVariant] = useState<"success" | "reveal">("success");
  const [sweep, setSweep] = useState(false);
  const [opened, setOpened] = useState(0);
  const settings = useSettings(() => demo.stop());
  const { reduced } = settings;
  const { duration } = settings.times;

  // These follow the order of steps in the spec.
  const steps = reduced ? duration.popup : duration.feedback + duration.popup;
  const demo = useSequenceDemo(
    variant === "success"
      ? { enter: steps + (sweep && !reduced ? duration.panel : 0), exit: duration.popupExit }
      : { enter: steps, exit: reduced ? duration.popup : duration.popupExit + duration.popup },
  );
  const { done, transition } = demo;

  const stage = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const onEscape = useEffectEvent(() => {
    // A part that leaves cannot keep focus.
    if (stage.current?.contains(document.activeElement)) toggle.current?.focus();
    demo.reset();
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main>
      <h1>Sequence</h1>

      <div ref={stage} className="stage" {...settings.stage}>
        {variant === "success" ? (
          <Sequence
            variant="success"
            done={done}
            transition={transition}
            sweep={sweep}
            badge={<div className="badge" />}
            message={
              <button type="button" onClick={() => setOpened(opened + 1)}>Setup is complete</button>
            }
            className="success"
          />
        ) : (
          <Sequence
            variant="reveal"
            done={done}
            transition={transition}
            object={<div className="object" />}
            waiting={<p className="text">Getting your card ready</p>}
            details={
              <div className="text">
                <p>Your card is ready</p>
                <button type="button" onClick={() => setOpened(opened + 1)}>Use it</button>
              </div>
            }
          />
        )}
      </div>
      <p role="status">
        {done ? "Done" : "Not done yet"}
        {opened > 0 && `. Button in the grey area pressed: ${opened}`}
      </p>

      <div className="buttons">
        <button ref={toggle} type="button" onClick={demo.toggle}>{done ? "Reset" : "Finish"}</button>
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
          demo.reset();
          setVariant(next);
        }}
      />
      {variant === "success" && (
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={sweep}
            onChange={(event) => {
              demo.stop();
              setSweep(event.target.checked);
            }}
          />
          Light sweep
        </label>
      )}
      {settings.controls}

      <p className="hint">
        Tab moves between controls. Space or Enter presses them. The button in the grey area works
        as soon as you press Finish. Escape resets.
      </p>
    </main>
  );
}
