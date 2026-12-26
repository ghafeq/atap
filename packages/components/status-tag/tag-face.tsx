"use client";

import "../shared/tag-shape.css";
import "../shared/status.css";
import { type ComponentPropsWithRef, type ReactNode, useState } from "react";
import { LoaderMark } from "../loader/loader-mark.tsx";
import { Flow, FlowWords } from "../shared/flow.tsx";
import type { Status } from "../shared/status.ts";
import "./status-tag.css";

/* What StatusTag and TagSelect share. Not for use outside our components. */

export type TagSize = "small" | "medium" | "large";
export type TagStatus = "neutral" | "info" | Status;

export type StatusTagProps = Omit<ComponentPropsWithRef<"span">, "children" | "style" | "role" | "aria-busy"> & {
  /** One or two words, such as "Paid". They say the status, because colour alone is not enough. */
  children: string;
  /** Default: `neutral`. Neutral and info have no sign. */
  status?: TagStatus;
  /** Default: `medium`. `small` is for dense tables, `large` for next to a page title. */
  size?: TagSize;
  /**
   * Work is going on, so the tag is neutral and its circle turns. Say it in the words too, such as "Checking payment".
   * Pass `false`, not nothing, before the work starts. Screen readers then hear every change of this tag.
   */
  loading?: boolean;
  /** To place it. Never to change its look. */
  className?: string;
};

type Sign = "loading" | Status | undefined;
interface Layer { run: number; sign: Sign; words: string }

/** One sign can become the other: the ring closes, or gives way. Everything else fades. */
const continues = (from: Sign, to: Sign) => from === to || (from !== undefined && to !== undefined && (from === "loading" || to === "loading"));

export function TagFace({ children: words, status = "neutral", size = "medium", loading, className, end, ...rest }: StatusTagProps & { role?: "status"; end?: ReactNode }) {
  const sign: Sign = loading ? "loading" : status === "neutral" || status === "info" ? undefined : status;
  const [{ now, before }, setLayers] = useState<{ now: Layer; before?: Layer }>({ now: { run: 0, sign, words } });
  if (now.sign !== sign || now.words !== words) {
    setLayers(continues(now.sign, sign)
      ? { now: { run: now.run, sign, words }, before }
      : { now: { run: now.run + 1, sign, words }, before: now });
  }
  return (
    <span
      {...rest}
      className={`tag-shape status-tag status-colors ${size === "large" ? "font-body" : "font-body-small"} fw-medium${className ? ` ${className}` : ""}`}
      data-size={size}
      data-status={loading ? "neutral" : status}
    >
      <Flow on={`${sign ?? ""}|${words}`}>
        {[before, now].map((layer) => layer && (
          <span
            key={layer.run}
            className="status-tag-content"
            data-off={layer === before || undefined}
            data-arrives={layer.run > 0 || undefined}
            aria-hidden={layer === before || undefined}
          >
            {layer.sign && <LoaderMark size={size === "large" ? "medium" : "small"} status={layer.sign === "loading" ? undefined : layer.sign} />}
            <FlowWords words={layer.words} />
          </span>
        ))}
      </Flow>
      {end}
    </span>
  );
}
