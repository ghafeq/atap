"use client";

import { type CSSProperties, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { FieldFrame } from "../text-input/field-frame.tsx";
import { Count, countWords, lengthOf } from "./count.tsx";
import type { TextAreaProps } from "./text-area.types.ts";
import { useGrowth } from "./use-growth.ts";
import "../shared/bare.css";
import "./text-area.css";

export type { TextAreaProps } from "./text-area.types.ts";

/** Several lines of text, with its label, hint and result. Guide: text-area.md */
export function TextArea(props: TextAreaProps) {
  const {
    label, labelPosition, hint, size, leadingIcon, className, status, statusLabel, loading, loadingLabel,
    id: ownId, ref, value, defaultValue = "", rows = 3, maxRows = 10, resize = "auto", limit, limitLabel = countWords, onChange, required, ...rest
  } = props;
  const madeId = useId();
  const id = ownId ?? madeId;
  const field = useRef<HTMLTextAreaElement>(null);
  const copy = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => field.current as HTMLTextAreaElement, []);

  const [typed, setTyped] = useState(defaultValue);
  const text = value ?? typed;
  useEffect(() => {
    const form = field.current?.form;
    // The form empties its fields after this event.
    const onReset = () => setTimeout(() => setTyped(field.current?.value ?? ""));
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, []);

  const left = limit === undefined ? 0 : limit - lengthOf(text);
  const words = limit === undefined ? "" : limitLabel(left);
  const wrong = left < 0;
  // The browser then stops the form too.
  useEffect(() => field.current?.setCustomValidity(wrong ? words : ""), [wrong, words]);
  useGrowth(copy, text, resize === "auto");

  return (
    <FieldFrame
      {...{ id, label, labelPosition, hint, size, leadingIcon, required, status, statusLabel, loading, loadingLabel, wrong }}
      className={`text-area${className ? ` ${className}` : ""}`}
      look="area"
      describedBy={limit === undefined ? undefined : `${id}-count`}
      below={limit !== undefined && <Count id={`${id}-count`} {...{ left, limit, words }} />}
    >
      {({ described, invalid }) => (
        <>
          <textarea
            {...rest}
            {...{ id, required, rows }}
            ref={field}
            className="bare font-body"
            {...(value === undefined ? { defaultValue } : { value })}
            onChange={(event) => { setTyped(event.target.value); onChange?.(event); }}
            data-resize={resize}
            // Keeps a place for the sign, so the text never breaks in another way when it comes.
            data-checked={"status" in props || "loading" in props || undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={described}
          />
          {resize === "auto" && (
            <span
              ref={copy}
              className="text-area-copy font-body"
              style={{ "--text-area-rows": rows, "--text-area-max-rows": Math.max(rows, maxRows) } as CSSProperties}
              aria-hidden="true"
            />
          )}
        </>
      )}
    </FieldFrame>
  );
}
