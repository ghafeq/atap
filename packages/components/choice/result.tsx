"use client";

import "../shared/fold.css";
import "../shared/status.css";
import { LoaderMark } from "../loader/loader-mark.tsx";
import type { Status } from "../shared/status.ts";
import { Message, useResult } from "../text-input/message.tsx";
import "../text-input/text-input.css";
import "./choice.css";

/* For use inside our controls only. ToggleSwitch uses it too. */

/** The words under a choice or a switch. The same part as under a text field, with the sign in front of it. */
export function Result({ id, status, words }: { id: string; status?: Status; words?: string }) {
  const last = useResult({ words, status });
  return (
    <div className="choice-result">
      <span className="text-input-mark fold-side status-colors" data-open={last.open || undefined} data-status={last.status}>
        {last.status && <LoaderMark key={last.run} status={last.status} />}
      </span>
      <Message id={id} {...last} />
    </div>
  );
}
