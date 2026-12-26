"use client";

import { Children, isValidElement, type ReactNode, useState } from "react";
import { LoaderMark } from "../loader/loader-mark.tsx";
import { Flow, FlowWords } from "../shared/flow.tsx";
import type { Status } from "../shared/status.ts";
import "../shared/visually-hidden.css";
import type { ButtonSize } from "./button.types.ts";

/* What Button and IconButton show while they work, and after it. Not for use outside this folder. */

type Phase = "rest" | "loading" | Status;

export const STATUS_WORDS: Record<Status, string> = { success: "Done", warning: "Check this", danger: "Failed" };

/** Only the words of the content, such as "3 files" for `{count} files`. */
export const textOf = (content: ReactNode): string =>
  Children.toArray(content)
    .map((part) => (isValidElement<{ children?: ReactNode }>(part) ? textOf(part.props.children) : String(part)))
    .join("");

interface WorkContentProps {
  /** The content at rest. */
  children: ReactNode;
  /** The words at rest. The width flows when they change. */
  restWords?: string;
  size?: ButtonSize;
  loading?: boolean;
  status?: Status;
  /** Nothing means that only the mark is seen. */
  loadingWords?: string;
  statusWords?: string;
  /** Stays after the words while loading. */
  trailing?: ReactNode;
  /** The mark stands after the words, in the place of a trailing icon. */
  atEnd?: boolean;
}

/**
 * Two layers in the same place: the content at rest, and the work. Only the one that is on takes room,
 * so the button is as wide as what it says now. The first one stays, unseen, so the button keeps its name while it loads.
 */
export function WorkContent({ children, restWords = "", size, loading, status, loadingWords, statusWords, trailing, atEnd }: WorkContentProps) {
  const phase: Phase = loading ? "loading" : (status ?? "rest");
  const words = phase === "loading" ? loadingWords : phase === "rest" ? undefined : statusWords;
  // The work stays as it was while it fades out. `run` gives each new work a fresh layer.
  const [work, setWork] = useState({ phase, shown: phase, words, run: 0 });
  if (work.phase !== phase || (phase !== "rest" && work.words !== words)) {
    const starts = work.phase === "rest";
    setWork({ phase, ...(phase === "rest" ? { shown: work.shown, words: work.words } : { shown: phase, words }), run: work.run + (starts ? 1 : 0) });
  }
  const off = phase === "rest";
  const ended = work.shown === "loading" || work.shown === "rest" ? undefined : work.shown;
  const mark = <LoaderMark size={size === "small" ? "small" : "medium"} status={ended} />;
  // A button that says "Saved" is also called that, so people can name what they see.
  const saysResult = !loading && status !== undefined && statusWords !== undefined;
  return (
    <Flow on={`${phase}|${words ?? ""}|${restWords}`} atEnd={atEnd}>
      <span className="button-content" data-off={!off || undefined} aria-hidden={saysResult || undefined}>
        {children}
      </span>
      {work.shown !== "rest" && (
        <span
          key={work.run}
          className="button-content button-work"
          data-off={off || undefined}
          // Work that was there from the start is old news, so it does not fade in.
          data-arrives={work.run > 0 || undefined}
          aria-hidden={!saysResult || undefined}
        >
          {!atEnd && mark}
          {work.words !== undefined && <FlowWords words={work.words} atEnd={atEnd} />}
          {work.shown === "loading" && trailing}
          {atEnd && mark}
        </span>
      )}
    </Flow>
  );
}

interface WorkStatusProps {
  loading?: boolean;
  label?: string;
  status?: Status;
  statusLabel: string;
}

/**
 * Says that work started, and how it ended. It stands beside the button, because a message inside one
 * may not be read. It is there before the work starts, for every button that can load.
 * A failure is urgent, so it interrupts. The rest waits for a pause.
 */
export function WorkStatus({ loading, label = "Loading", status, statusLabel }: WorkStatusProps) {
  if (loading === undefined && status === undefined) return null;
  const failed = !loading && status === "danger";
  return (
    <>
      <span role="status" className="visually-hidden">{loading ? label : status && !failed ? statusLabel : ""}</span>
      <span role="alert" className="visually-hidden">{failed ? statusLabel : ""}</span>
    </>
  );
}
