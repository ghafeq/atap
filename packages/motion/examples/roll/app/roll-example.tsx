"use client";

import { type KeyboardEvent, useState } from "react";
import { Roll } from "@design-system/motion/roll";
import { Choice, useSettings } from "../../shared/settings.tsx";
import { useRollDemo } from "./use-roll-demo.ts";

const VALUES = [
  { amount: "$95", shape: "circle" },
  { amount: "$125", shape: "square" },
  { amount: "$130", shape: "triangle" },
  { amount: "$1,250", shape: "diamond" },
  { amount: "$12,500", shape: "bar" },
] as const;

const VARIANTS = [
  { value: "digits", label: "Digits" },
  { value: "item", label: "Item" },
] as const;

export function RollExample() {
  const [variant, setVariant] = useState<"digits" | "item">("digits");
  const settings = useSettings(() => demo.stop());
  const { duration } = settings.times;
  // With reduced motion an item crossfades in `feedback`, because `move` is 0.
  const demo = useRollDemo(VALUES.length, variant === "item" && duration.move ? duration.move : duration.feedback);
  const { index, direction, transition } = demo;
  const { amount, shape } = VALUES[index] ?? VALUES[0];

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowUp") demo.step(1, "none");
    else if (event.key === "ArrowDown") demo.step(-1, "none");
    else return;
    event.preventDefault();
  };

  return (
    <main onKeyDown={(event) => event.key === "Escape" && demo.cancel()}>
      <h1>Roll</h1>

      <div
        className="stage"
        {...settings.stage}
        role="spinbutton"
        tabIndex={0}
        aria-label={variant === "digits" ? "Amount" : "Shape"}
        aria-valuemin={1}
        aria-valuemax={VALUES.length}
        aria-valuenow={index + 1}
        aria-valuetext={variant === "digits" ? amount : shape}
        onKeyDown={onKeyDown}
      >
        {variant === "digits" ? (
          <span className="amount">
            <Roll variant="digits" value={amount} direction={direction} transition={transition} />
          </span>
        ) : (
          <Roll variant="item" itemKey={shape} direction={direction} transition={transition}>
            <span className={`shape ${shape}`} />
          </Roll>
        )}
      </div>

      <div className="buttons">
        <button type="button" aria-disabled={index === 0} onClick={() => demo.step(-1)}>Down</button>
        <button type="button" aria-disabled={index === VALUES.length - 1} onClick={() => demo.step(1)}>
          Up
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
          demo.stop();
          setVariant(next);
        }}
      />
      {settings.controls}

      <p className="hint">
        Tab moves between controls. With the grey area focused, the up and down arrows change the
        value at once, with no motion. Escape puts the old value back.
      </p>
    </main>
  );
}
