"use client";

import { type MouseEvent, useEffect, useState } from "react";
import { look } from "../button/parts.tsx";
import { SwapIcon } from "../button/swap-icon.tsx";
import { type FieldSize, inField } from "./in-field.ts";
import { NamedButton } from "./named-button.tsx";

interface CopyButtonProps { label: string; done: string; failed: string; size?: FieldSize }

/** Copies the field. It looks as an IconButton, but opens to say how it went, then closes again. */
export function CopyButton({ label, done, failed, size }: CopyButtonProps) {
  const [result, setResult] = useState<{ ok: boolean }>();
  // Keeps its words while it closes.
  const [words, setWords] = useState("");
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), result.ok ? 2000 : 6000);
    return () => clearTimeout(timer);
  }, [result]);
  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    const input = event.currentTarget.closest(".text-input-box")?.querySelector("input");
    if (!input) return;
    let ok = true;
    try {
      await navigator.clipboard.writeText(input.value);
    } catch {
      ok = false;
      input.focus();
      input.select();
    }
    setWords(ok ? done : failed);
    setResult({ ok });
  };
  const button = inField(size, "text-input-copy");
  return (
    <>
      <NamedButton {...look(button)} data-icon-only="" label={label} data-open={result ? "" : undefined} onClick={copy}>
        <SwapIcon name={result?.ok ? "check" : "copy"} size={button.size} />
        <span className="text-input-copy-words" aria-hidden="true"><span>{words}</span></span>
      </NamedButton>
      <span role="status" className="visually-hidden">{result ? words : ""}</span>
    </>
  );
}
