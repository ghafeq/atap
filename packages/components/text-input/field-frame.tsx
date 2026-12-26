"use client";

import "../shared/fold.css";
import "../shared/status.css";
import "../shared/field-words.css";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Icon } from "../icon/icon.tsx";
import { LoaderMark } from "../loader/loader-mark.tsx";
import type { Status } from "../shared/status.ts";
import { Message, useResult } from "./message.tsx";
import type { FieldBase } from "./text-input.types.ts";
import "./text-input.css";

/* The label, the box, the hint and the result of every field. For use inside our fields only. */

export interface FrameProps extends Pick<FieldBase, "label" | "hint" | "size" | "leadingIcon" | "className" | "required"> {
  id: string;
  /** `inset`: inside the box, above the text. Only a TextArea has room for it. */
  labelPosition?: FieldBase["labelPosition"] | "inset";
  prefix?: string;
  suffix?: string;
  characters?: number;
  monospaced?: boolean;
  status?: Status;
  statusLabel?: string;
  loading?: boolean;
  loadingLabel?: string;
  /** Inside the box, before everything else. */
  start?: ReactNode;
  /** Inside the box, after everything else. */
  end?: ReactNode;
  /** Between the hint and the result. */
  below?: ReactNode;
  /** The id of words elsewhere that describe the field. */
  describedBy?: string;
  /** `number`: the text stands in the middle, between two buttons. `number-end`: a number with both buttons after it. `mask`: always from left to right, as dates and phone numbers are. `area`: several lines. */
  look?: "number" | "number-end" | "mask" | "area";
  /** It is wrong, and other words than `statusLabel` say so, such as a count. */
  wrong?: boolean;
  /** The box holds more than one control, so it has the name of the field too. */
  group?: boolean;
  onLabelClick?: (event: MouseEvent) => void;
  /** The control itself. */
  children: (control: { described?: string; invalid: boolean }) => ReactNode;
}

/** The icon, the prefix and the space around them belong to the field too. A tooltip or a list does not. */
function focusInput(event: MouseEvent<HTMLDivElement>) {
  if (!(event.target as Element).closest("input, textarea, button, [popover]")) event.currentTarget.querySelector<HTMLElement>(".text-input-value > :is(input, textarea)")?.focus();
}

/** An edge with a gap for the label. The gap is a real one, so it works on every background. */
const Frame = ({ label, ring }: { label: string; ring?: boolean }) => (
  <fieldset className="text-input-frame" data-ring={ring || undefined} aria-hidden="true"><legend className="font-body-small fw-medium" data-label={label} /></fieldset>
);

export function FieldFrame({
  id, label, labelPosition = "above", hint, size = "medium", leadingIcon, prefix, suffix, characters, monospaced,
  status, statusLabel, loading, loadingLabel, className, required, start, end, below, describedBy, look, wrong, group, onLabelClick, children,
}: FrameProps) {
  // While it is being checked, the last result is no longer true.
  const words = loading ? loadingLabel : status && statusLabel;
  const result = loading || !words ? undefined : status;
  const last = useResult({ words: words || undefined, status: result });
  const iconSize = size === "small" ? "small" : "medium";
  const described = [prefix && `${id}-prefix`, suffix && `${id}-suffix`, hint && `${id}-hint`, describedBy, words && `${id}-message`]
    .filter(Boolean).join(" ");
  const overlap = labelPosition === "overlap";
  const text = (name: "prefix" | "suffix", value?: string) =>
    // `bdi` keeps "https://" in one piece from right to left.
    value && <bdi id={`${id}-${name}`} className={`text-input-affix ${monospaced ? "font-code" : "font-body"}`}>{value}</bdi>;
  const star = required ? " *" : "";
  return (
    <div className={`text-input font-body${className ? ` ${className}` : ""}`} data-size={size} data-label={labelPosition}>
      <label id={`${id}-label`} className={`field-label fw-medium${labelPosition === "above" ? "" : " font-body-small"}`} htmlFor={id} onClick={onLabelClick}>
        {label}
        {required && <span className="field-required" aria-hidden="true">{star}</span>}
      </label>
      <div
        className="text-input-box"
        role={group ? "group" : undefined}
        aria-labelledby={group ? `${id}-label` : undefined}
        data-status={wrong ? "danger" : result}
        data-look={look}
        dir={look === "mask" ? "ltr" : undefined}
        data-fits={characters !== undefined || undefined}
        style={characters === undefined ? undefined : ({ "--text-input-characters": characters } as CSSProperties)}
        onClick={focusInput}
      >
        {start}
        {leadingIcon && <Icon name={leadingIcon} size={iconSize} className="text-input-icon" />}
        {text("prefix", prefix)}
        <span className="text-input-value">{children({ described: described || undefined, invalid: wrong || result === "danger" })}</span>
        {/* Before the suffix and the buttons, so that they stand still when it comes. */}
        <span className="text-input-mark fold-side status-colors" data-open={last.open || undefined} data-status={last.status}>
          {last.run > 0 || last.open ? <LoaderMark key={last.run} size={iconSize} status={last.status} /> : null}
        </span>
        {text("suffix", suffix)}
        {end}
        {overlap && <Frame label={label + star} />}
        {overlap && <Frame label={label + star} ring />}
      </div>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {below}
      <Message id={`${id}-message`} {...last} />
    </div>
  );
}
