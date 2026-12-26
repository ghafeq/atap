"use client";

import { type ChangeEvent, type ReactNode, useState } from "react";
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
export function MaskedField({ mask, value, defaultValue, onValueChange, onChange, placeholder, ...rest }: MaskedInputProps & Inside) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const text = applyMask(unmask(value ?? own, mask), mask);
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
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
      value={text}
      onChange={change}
      placeholder={placeholder}
      ghost={placeholder && text && <><span className="text-input-typed">{text}</span>{placeholder.slice(text.length)}</>}
    />
  );
}
