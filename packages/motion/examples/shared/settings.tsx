"use client";

import { type CSSProperties, type ReactNode, useState, useSyncExternalStore } from "react";
import { duration, reducedMotion, stagger } from "@design-system/motion/tokens";

/** Each speed multiplies the time tokens. */
const SPEEDS = [
  { value: "1", label: "Normal" },
  { value: "10", label: "One tenth" },
  { value: "0", label: "0 ms" },
] as const;

/**
 * The speed control and the reduced-motion switch that every example has.
 * `onChange` runs before a setting changes, so the example can stop a repeat. It says which one.
 */
export function useSettings(onChange: (setting: "speed" | "reducedMotion") => void) {
  const [speed, setSpeed] = useState<string>("1");
  const [reducedHere, setReducedHere] = useState(false);
  const reducedBySystem = useSystemReducedMotion();
  const reduced = reducedHere || reducedBySystem;
  const factor = Number(speed);

  const times = {
    duration: scaled(reduced ? { ...duration, ...reducedMotion.duration } : duration, factor),
    stagger: scaled(reduced ? reducedMotion.stagger : stagger, factor),
  };

  return {
    reduced,
    /** Every time is multiplied by this. */
    factor,
    /** The time tokens in use now, in milliseconds. */
    times,
    /** Goes on the element around the motion. */
    stage: {
      "data-reduced-motion": reduced,
      // At normal speed nothing is overridden: you see the real tokens.
      style: factor === 1 ? undefined : { ...asVariables(times), "--motion-time-scale": factor },
    },
    controls: (
      <>
        <Choice
          legend="Speed"
          options={SPEEDS}
          value={speed}
          onChange={(next) => {
            onChange("speed");
            setSpeed(next);
          }}
        />
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={reduced}
            disabled={reducedBySystem}
            onChange={(event) => {
              onChange("reducedMotion");
              setReducedHere(event.target.checked);
            }}
          />
          Reduced motion{reducedBySystem && " (on in your system settings)"}
        </label>
      </>
    ),
  };
}

interface ChoiceProps<T extends string> {
  legend: ReactNode;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Choice<T extends string>({ legend, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={String(legend)}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

const scaled = <K extends string>(tokens: Record<K, number>, factor: number) =>
  Object.fromEntries(
    Object.entries<number>(tokens).map(([name, ms]) => [name, ms * factor]),
  ) as Record<K, number>;

const asVariables = (groups: Record<string, Record<string, number>>) =>
  Object.fromEntries(
    Object.entries(groups).flatMap(([group, tokens]) =>
      Object.entries(tokens).map(([name, ms]) => [
        `--motion-${group}-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
        `${ms}ms`,
      ]),
    ),
  ) as CSSProperties;

const QUERY = "(prefers-reduced-motion: reduce)";

function useSystemReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(QUERY);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
