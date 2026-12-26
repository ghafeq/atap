"use client";

import { useId } from "react";
import type { ChoiceGroupBase } from "./choice.types.ts";
import { Group } from "./group.tsx";
import { Option } from "./option.tsx";

export type RadioGroupProps<V extends string> = ChoiceGroupBase<V> & {
  /** The chosen value, if you keep it yourself. `null`: nothing is chosen yet. */
  value?: V | null;
  /** The value that is chosen at first. */
  defaultValue?: V;
  onChange?: (value: V) => void;
};

/** One question with one answer. There is no Radio alone. Guide: radio.md */
export function RadioGroup<V extends string>({ options, value, defaultValue, onChange, name, id: ownId, required, ...rest }: RadioGroupProps<V>) {
  const madeId = useId();
  const id = ownId ?? madeId;
  return (
    <Group {...rest} id={id} role="radiogroup" required={required}>
      {options.map((option, index) => (
        <Option
          key={option.value}
          id={`${id}-${index}`}
          type="radio"
          // The browser needs a name to know which circles belong together.
          name={name ?? id}
          value={option.value}
          label={option.label}
          hint={option.hint}
          disabled={option.disabled}
          required={required}
          {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
          onChange={() => onChange?.(option.value)}
        />
      ))}
    </Group>
  );
}
