"use client";

import { type RefObject, useId, useRef, useState } from "react";
import { useFormReset } from "../shared/use-form-reset.ts";
import { ListPicker } from "./list-picker.tsx";
import { flatten } from "./options.ts";
import type { Choosing, SearchWords } from "./select.types.ts";

/* One answer out of a list. Select and the text fields use it. Not for use outside our components. */

interface PickerProps<V extends string> extends Choosing<V>, SearchWords {
  id?: string;
  /** Inside a text field: at its start or end. Without it, the button fills a field of its own. */
  at?: "start" | "end";
  /** The name, if there are no visible words for it. */
  label?: string;
  /** The id of the visible words that name it. */
  labelledBy?: string;
  describedBy?: string;
  invalid?: boolean;
  required?: boolean;
  /** Shows the words only. */
  readOnly?: boolean;
  small?: boolean;
  button?: RefObject<HTMLButtonElement | null>;
}

export function Picker<V extends string>({
  id: ownId, options, value, defaultValue, onValueChange, name, placeholder = "Choose", readOnly, button: ownButton, ...rest
}: PickerProps<V>) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const madeButton = useRef<HTMLButtonElement>(null);
  const button = ownButton ?? madeButton;
  const [own, setOwn] = useState<V | null>(defaultValue ?? null);
  const now = value === undefined ? own : value;
  useFormReset(button, () => setOwn(defaultValue ?? null));

  const option = flatten(options).find((item) => item.value === now);
  const words = option ? (option.short ?? option.label) : placeholder;
  return (
    <>
      {readOnly ? <span id={id} className="text-input-affix font-body">{words}</span> : (
        <ListPicker
          {...rest}
          {...{ id, options, words, button }}
          chosen={now === null ? [] : [now]}
          empty={!option}
          onChoose={(next) => { setOwn(next.value); onValueChange?.(next.value); }}
        />
      )}
      {/* Apart, so that nothing takes it for the text of the field. */}
      {name && <span hidden><input type="hidden" name={name} value={now ?? ""} disabled={rest.disabled} /></span>}
    </>
  );
}
