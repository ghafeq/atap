"use client";

import type { ChangeEvent } from "react";
import { TextInput } from "@kit/text-input/text-input.tsx";
import type { FieldBase, FieldStates } from "@kit/text-input/text-input.types.ts";
import { groupPounds, parsePounds } from "@/lib/format.ts";

export type AmountInputProps = Pick<FieldBase, "id" | "name" | "label" | "hint" | "size"> & FieldStates & {
  /** About how long the amount is, as in TextInput. */
  characters?: number;
  value: string;
  onValueChange: (value: string) => void;
};

/** An amount in pounds. The commas come while people type: 180000 becomes 180,000. */
export function AmountInput({ value, onValueChange, ...rest }: AmountInputProps) {
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const { inputType } = event.nativeEvent as InputEvent;
    const typed = input.value;
    // Someone who pastes "1,50" may mean 1.50. We do not guess: it stays as it is, and gets an error.
    const next = inputType === "insertFromPaste" && parsePounds(typed) === null ? typed : groupPounds(typed);
    if (next !== typed) {
      // The caret stays after the same digit. Set here, before React, or it jumps to the end.
      const before = typed.slice(0, input.selectionStart ?? typed.length).replaceAll(",", "").length;
      let caret = 0;
      for (let signs = 0; signs < before && caret < next.length; caret += 1) if (next[caret] !== ",") signs += 1;
      // Delete in front of a comma goes past it, or it would stay there forever.
      if (inputType === "deleteContentForward" && next[caret] === ",") caret += 1;
      input.value = next;
      input.setSelectionRange(caret, caret);
    }
    onValueChange(next);
  };
  return <TextInput {...rest} prefix="£" inputMode="decimal" autoComplete="off" value={groupPounds(value)} onChange={change} />;
}
