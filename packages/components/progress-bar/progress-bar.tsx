import "../shared/status.css";
import type { Status } from "../shared/status.ts";
import type { ComponentPropsWithRef, CSSProperties } from "react";
import { ProgressWindow } from "./progress-window.tsx";
import "./progress-bar.css";

type Name =
  | { /** What the progress is about, such as "Uploading files". */ "aria-label": string; "aria-labelledby"?: never }
  | { /** The id of the words that say it on the page. */ "aria-labelledby": string; "aria-label"?: never };

type Progress =
  | {
      /** From 0 to 1. Only real progress. */
      value: number;
      /** Work is going on, but nobody knows how much is left, such as while syncing. It then ignores `value`. Default: false. */
      indeterminate?: boolean;
    }
  | { indeterminate: true; value?: undefined };

export type ProgressBarProps = Omit<
  ComponentPropsWithRef<"div">,
  "children" | "style" | "role" | "aria-label" | "aria-labelledby" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext"
> &
  Name &
  Progress & {
    /** Only with `indeterminate`: the piece stops where it is. Set it while the work itself is paused. Default: false. */
    paused?: boolean;
    /** The value in words, such as "5 of 10 files". Without it, a screen reader says a percentage, or that it is busy. */
    valueText?: string;
  } &
  (
    | {
        /** `inverse` is for a strong colour: it takes the text colour there. Default: `default`. */
        variant?: "default";
        /** How the work ended. `success` when it is done. Default: none. */
        status?: Status | undefined;
      }
    | { variant: "inverse"; /** Not on a strong colour, because it would be too weak there. */ status?: undefined }
  );

/** How much of the work is done. Guide: progress-bar.md */
export function ProgressBar({ value = 0, indeterminate = false, paused = false, valueText, variant = "default", status, className, ...rest }: ProgressBarProps) {
  const done = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
  return (
    <div
      {...rest}
      className={`progress-bar status-colors${className ? ` ${className}` : ""}`}
      style={indeterminate ? undefined : ({ "--progress-left": 1 - done } as CSSProperties)}
      data-indeterminate={indeterminate || undefined}
      data-paused={(indeterminate && paused) || undefined}
      data-variant={variant}
      data-status={status}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={indeterminate ? undefined : done}
      aria-valuetext={valueText ?? (indeterminate ? undefined : `${Math.floor(done * 100)}%`)}
    >
      <ProgressWindow indeterminate={indeterminate} />
    </div>
  );
}
