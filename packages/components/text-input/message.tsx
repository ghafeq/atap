"use client";

import "../shared/fold.css";
import "../shared/status.css";
import { type ReactNode, useState } from "react";
import { FlowWords } from "../shared/flow.tsx";
import type { Status } from "../shared/status.ts";
import "../shared/visually-hidden.css";

/* What a field says about its value. For use inside our fields only. */

export interface Result {
  words?: string;
  /** Words without a status mean that work is going on. */
  status?: Status;
}

/** Keeps the last result while its place closes. `run` is new each time it opens, so the mark starts fresh. */
export function useResult({ words, status }: Result) {
  const open = words !== undefined;
  const [last, setLast] = useState({ words, status, open, run: 0 });
  if (last.open !== open || (open && (last.words !== words || last.status !== status))) {
    setLast(open ? { words, status, open, run: last.run + (last.open ? 0 : 1) } : { ...last, open });
  }
  return last;
}

/** The words under the field. Their space opens and closes, and new words follow the old ones. */
export function Message({ id, words, status, open: said, run, elsewhere, children }: ReturnType<typeof useResult> & {
  id: string;
  /** People see the words in another place. A screen reader still hears them here. */
  elsewhere?: boolean;
  /** What shows the words, instead of a line of text. It has the id. */
  children?: ReactNode;
}) {
  const open = said && !elsewhere;
  return (
    <>
      <div className="text-input-message fold" data-open={open || undefined} aria-hidden={!open || undefined}>
        <div>
          {children ?? (words !== undefined && (
            <p key={run} id={id} className="text-input-message-line status-colors" data-status={status}><FlowWords words={words} /></p>
          ))}
        </div>
      </div>
      {/* Both are there from the start, because a region that arrives with its words may be missed. */}
      <span role="status" className="visually-hidden">{said && status !== "danger" ? words : ""}</span>
      <span role="alert" className="visually-hidden">{said && status === "danger" ? words : ""}</span>
    </>
  );
}
