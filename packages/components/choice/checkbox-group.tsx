"use client";

import { useId, useRef, useState } from "react";
import { useFormReset } from "../shared/use-form-reset.ts";
import { useIndeterminate } from "./checkbox.tsx";
import type { ChoiceGroupBase } from "./choice.types.ts";
import { Group } from "./group.tsx";
import { Option } from "./option.tsx";

export type CheckboxGroupProps<V extends string> = ChoiceGroupBase<V> & {
  /** The chosen values, if you keep them yourself. */
  value?: readonly V[];
  /** The values that are chosen at first. */
  defaultValue?: readonly V[];
  /** All chosen values, in the order of the options. */
  onChange?: (value: V[]) => void;
  /** Adds one box above the others that chooses them all. These are its words, such as "All countries". */
  allLabel?: string;
};

function All({ id, label, on, some, onPress }: { id: string; label: string; on: boolean; some: boolean; onPress: () => void }) {
  const ref = useIndeterminate(some);
  // Without a name, so it is not sent with the form.
  return <Option ref={ref} id={id} type="checkbox" label={label} checked={on} mixed={some} onChange={onPress} />;
}

/** One question with any number of answers. Guide: checkbox.md */
export function CheckboxGroup<V extends string>({ options, value, defaultValue = [], onChange, allLabel, name, id: ownId, ...rest }: CheckboxGroupProps<V>) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const [own, setOwn] = useState<readonly V[]>(defaultValue);
  const chosen = new Set<string>(value ?? own);

  const start = useRef(defaultValue);
  const place = useRef<HTMLSpanElement>(null);
  useFormReset(place, () => setOwn(start.current));

  const choose = (isOn: (value: V) => boolean) => {
    const next = options.map((option) => option.value).filter(isOn);
    setOwn(next);
    onChange?.(next);
  };
  // What is off keeps its answer, so it does not count.
  const open = options.filter((option) => !option.disabled);
  const count = open.filter((option) => chosen.has(option.value)).length;
  const all = open.length > 0 && count === open.length;
  const invalid = (rest.status === "danger" && Boolean(rest.statusLabel)) || undefined;
  return (
    <Group
      {...rest}
      id={id}
      parent={allLabel && (
        <All
          id={`${id}-all`}
          label={allLabel}
          on={all}
          some={count > 0 && !all}
          onPress={() => choose((v) => (open.some((option) => option.value === v) ? !all : chosen.has(v)))}
        />
      )}
    >
      <span ref={place} hidden />
      {options.map((option, index) => (
        <Option
          key={option.value}
          id={`${id}-${index}`}
          type="checkbox"
          name={name}
          value={option.value}
          label={option.label}
          hint={option.hint}
          disabled={option.disabled}
          checked={chosen.has(option.value)}
          onChange={(event) => {
            const on = event.target.checked;
            choose((v) => (v === option.value ? on : chosen.has(v)));
          }}
          aria-invalid={invalid}
        />
      ))}
    </Group>
  );
}
