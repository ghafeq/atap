"use client";

import { type ChangeEvent, type ReactNode, useState } from "react";
import { LogoPlace } from "../shared/logo-place.tsx";
import { Field } from "./field.tsx";
import { applyMask, slotCount, unmask } from "./mask.ts";
import type { MaskedInputProps } from "./masked-input.tsx";

/** Only for our own fields. */
interface Inside {
  /** Inside the box, after the text. */
  end?: ReactNode;
  below?: ReactNode;
}

/** The part that MaskedInput and DateInput share. */
export function MaskedField({ mask: maskOrRule, value, defaultValue, onValueChange, onChange, placeholder, logo, ...rest }: MaskedInputProps & Inside) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const maskOf = (content: string) => (typeof maskOrRule === "function" ? maskOrRule(content) : maskOrRule);
  const mask = maskOf(value ?? own);
  const text = applyMask(unmask(value ?? own, mask), mask);
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    // The mask of the new text. The one on the page may be shorter, and would cut off the end of what people paste.
    const mask = maskOf(input.value);
    const typed = unmask(input.value, mask);
    const before = unmask(input.value.slice(0, input.selectionStart ?? input.value.length), mask);
    const next = applyMask(typed, mask);
    // Written here and not on the next render, so the cursor stays where people type.
    input.value = next;
    const caret = applyMask(before, mask).length;
    input.setSelectionRange(caret, caret);
    setOwn(typed);
    onValueChange?.(typed, typed.length === slotCount(mask));
    onChange?.(event);
  };
  return (
    <Field
      inputMode={/[A*]/.test(mask) ? undefined : "numeric"}
      {...rest}
      type="text"
      look="mask"
      start={logo !== undefined && <LogoPlace logo={logo} />}
      value={text}
      onChange={change}
      placeholder={placeholder}
      // Only a pattern as long as the mask can stay behind the text. An example goes away.
      ghost={placeholder?.length === mask.length && text && <><span className="text-input-typed">{text}</span>{placeholder.slice(text.length)}</>}
    />
  );
}
