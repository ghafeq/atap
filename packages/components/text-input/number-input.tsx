"use client";

import { type KeyboardEvent, useMemo, useState } from "react";
import { Icon } from "../icon/icon.tsx";
import { Announce } from "./announce.tsx";
import { Field } from "./field.tsx";
import { NamedButton } from "./named-button.tsx";
import { RollingNumber } from "./rolling-number.tsx";
import "../shared/bare.css";
import "../shared/press.css";
import type { FieldBase, FieldStates } from "./text-input.types.ts";

export type NumberInputProps = Omit<FieldBase, "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "leadingIcon"> & FieldStates & {
  /** `null` is an empty field. */
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  /** The buttons and arrow keys stop here. A typed number is not changed: show an error. */
  min?: number;
  max?: number;
  /** Default: 1. */
  step?: number;
  /** Digits after the decimal sign. Default: as many as `step` has. */
  decimals?: number;
  /** Such as "de-DE", for "1.250". Default: the language of the browser. */
  locale?: string;
  /** Where minus and plus stand. `around`: one on each side, for a short field. `end`: next to each other after the number, for a wide one. Default: `around`. */
  buttons?: "around" | "end";
  /** Default: "Decrease". */
  decreaseLabel?: string;
  /** Default: "Increase". */
  increaseLabel?: string;
  /** Shorter words for the tooltip, such as "Remove". Use words from the label. Default: the label. */
  decreaseTip?: string;
  increaseTip?: string;
};

/** Reads and writes numbers as people in a language do. */
function numbers(locale: string | undefined, decimals: number) {
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: decimals });
  const point = new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === "decimal")?.value ?? ".";
  return {
    point,
    write: (value: number | null) => (value === null ? "" : format.format(value)),
    read(text: string) {
      const plain = [...text].filter((sign) => /\d/.test(sign) || sign === point || sign === "-" || sign === "−").join("");
      const value = Number.parseFloat(plain.replace(point, ".").replace("−", "-"));
      return Number.isFinite(value) ? Number(value.toFixed(decimals)) : null;
    },
    allows: (sign: string) => /[\d\s.,'’−-]/.test(sign) || sign === point,
  };
}

const decimalsOf = (step: number) => (String(step).split(".")[1] ?? "").length;

/** A number that people change by one step or type. Guide: text-input.md */
export function NumberInput({
  value, defaultValue, onValueChange, min = -Infinity, max = Infinity, step = 1, decimals = decimalsOf(step), locale,
  buttons = "around", decreaseLabel = "Decrease", increaseLabel = "Increase", decreaseTip, increaseTip, name, onBlur, onKeyDown, ...rest
}: NumberInputProps) {
  const { read, write, allows, point } = useMemo(() => numbers(locale, decimals), [locale, decimals]);
  const [own, setOwn] = useState<number | null>(defaultValue ?? null);
  const now = value === undefined ? own : value;
  /** What people are typing. It becomes a tidy number when they leave. */
  const [draft, setDraft] = useState<string>();
  const [pressed, setPressed] = useState("");
  /** Only a button makes the digits move. Typing and the arrow keys are too frequent for that. */
  const [going, setGoing] = useState<"up" | "down">();

  const change = (next: number | null) => {
    if (next === now) return;
    setOwn(next);
    onValueChange?.(next);
  };
  const go = (next: number) => {
    const inside = Number(Math.min(max, Math.max(min, next)).toFixed(decimals));
    setDraft(undefined);
    change(inside);
    return inside;
  };
  /** From an empty field, the first step goes to 0, or to the nearest number that is allowed. */
  const move = (steps: number) => go(now === null ? 0 : now + steps * step);
  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (steps === undefined || event.defaultPrevented || rest.disabled || rest.readOnly) return;
    event.preventDefault();
    setGoing(undefined);
    move(steps);
  };
  const button = (icon: "minus" | "plus", steps: number, label: string, tip?: string) => {
    const off = rest.disabled || (now !== null && (steps < 0 ? now <= min : now >= max));
    return (
      <NamedButton
        className="bare text-input-step press-row"
        label={label}
        tip={tip}
        off={rest.disabled}
        // The arrow keys do the same, so Tab goes straight to the next field.
        tabIndex={-1}
        aria-disabled={off || undefined}
        // Keeps the focus where it is, and the keyboard of a phone closed.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (off) return;
          setGoing(steps < 0 ? "down" : "up");
          setPressed(write(move(steps)));
        }}
      >
        <Icon className="press-part" name={icon} size={rest.size === "small" ? "small" : "medium"} />
      </NamedButton>
    );
  };
  const text = draft ?? write(now);
  const minus = !rest.readOnly && button("minus", -1, decreaseLabel, decreaseTip);
  const plus = !rest.readOnly && button("plus", 1, increaseLabel, increaseTip);
  const together = buttons === "end";
  return (
    <Field
      inputMode={decimals > 0 ? "decimal" : min < 0 ? undefined : "numeric"}
      autoComplete="off"
      {...rest}
      type="text"
      look={together ? "number-end" : "number"}
      role="spinbutton"
      aria-valuenow={now ?? undefined}
      aria-valuetext={now === null ? undefined : write(now)}
      aria-valuemin={min === -Infinity ? undefined : min}
      aria-valuemax={max === Infinity ? undefined : max}
      value={text}
      ghost={!rest.readOnly && <RollingNumber text={text} point={point} going={going} onDone={() => setGoing(undefined)} />}
      onBeforeInput={(event) => {
        const { data } = event as unknown as { data?: string | null };
        if (data?.length === 1 && !allows(data)) event.preventDefault();
      }}
      onChange={(event) => { setGoing(undefined); setDraft(event.target.value); change(read(event.target.value)); }}
      onBlur={(event) => { setDraft(undefined); onBlur?.(event); }}
      onKeyDown={keys}
      start={!together && minus}
      end={
        <>
          {together && !rest.readOnly ? <span className="text-input-steps">{minus}{plus}</span> : plus}
          {name && <input type="hidden" name={name} value={now ?? ""} disabled={rest.disabled} />}
          <Announce words={pressed} />
        </>
      }
    />
  );
}
