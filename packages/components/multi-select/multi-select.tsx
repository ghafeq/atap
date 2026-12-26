"use client";

import { useId, useMemo, useRef, useState } from "react";
import { IconButton } from "../button/icon-button.tsx";
import { Icon } from "../icon/icon.tsx";
import { ListPicker } from "../select/list-picker.tsx";
import { flatten } from "../select/options.ts";
import type { SearchWords, SelectOptions } from "../select/select.types.ts";
import { useFormReset } from "../shared/use-form-reset.ts";
import { FieldFrame } from "../text-input/field-frame.tsx";
import { inField } from "../text-input/in-field.ts";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import { Chips } from "./chips.tsx";
import "./multi-select.css";

export type { SelectGroup, SelectOption, SelectOptions } from "../select/select.types.ts";

export type MultiSelectProps<V extends string = string> = SearchWords &
  Pick<FieldBase, "label" | "labelPosition" | "hint" | "size" | "leadingIcon" | "className" | "id" | "required" | "disabled" | "name"> &
  FieldStates & {
    options: SelectOptions<V>;
    /** The chosen values, if you keep them yourself. */
    value?: readonly V[];
    /** The values that are chosen at first. */
    defaultValue?: readonly V[];
    /** All chosen values. The newest is the last. */
    onValueChange?: (value: V[]) => void;
    /** Shown while nothing is chosen. Default: "Choose". */
    placeholder?: string;
    /** Adds a button that removes all answers. This is its name, such as "Clear all countries". */
    clearLabel?: string;
    /** The name of the button that removes one answer. Default: "Remove Spain". */
    removeLabel?: (label: string) => string;
  };

const NONE: readonly never[] = [];

/** Any number of answers out of a list that opens. They stand in the field as tags. Guide: multi-select.md */
export function MultiSelect<V extends string>({
  options, value, defaultValue = NONE, onValueChange, placeholder = "Choose", clearLabel, removeLabel = (label) => `Remove ${label}`,
  searchLabel, emptyLabel, foundLabel, name, disabled, id: ownId, required, ...frame
}: MultiSelectProps<V>) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const button = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState<readonly V[]>(defaultValue);
  const chosen = value ?? own;
  useFormReset(button, () => setOwn(defaultValue));

  const set = (next: V[]) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const remove = (gone: string) => set(chosen.filter((item) => item !== gone));
  const all = useMemo(() => flatten(options), [options]);
  // What is off keeps its answer.
  const fixed = chosen.filter((item) => all.find((option) => option.value === item)?.disabled);
  const chips = useMemo(() => chosen.flatMap((item) => {
    const option = all.find((one) => one.value === item);
    return option ? [{ value: item, label: option.short ?? option.label, fixed: option.disabled }] : [];
  }), [all, chosen]);
  const some = chosen.length > 0;
  return (
    <FieldFrame
      {...frame}
      id={id}
      required={required}
      className={`multi-select${frame.className ? ` ${frame.className}` : ""}`}
      // A label presses its button, and would open the list. As with every other field, it only gives the focus.
      onLabelClick={(event) => { event.preventDefault(); button.current?.focus(); }}
      end={(
        <>
          {clearLabel && !disabled && (
            <IconButton
              {...inField(frame.size, `multi-clear${chosen.length > fixed.length ? "" : " multi-clear-off"}`)}
              icon="clear" aria-label={clearLabel}
              // The button goes away with the answers, so the focus moves first.
              onClick={() => { button.current?.focus(); set([...fixed]); }}
            />
          )}
          <Icon name="expand" size={frame.size === "small" ? "small" : "medium"} className="select-chevron turn" />
        </>
      )}
    >
      {({ described, invalid }) => (
        <>
          <ListPicker
            {...{ id, options, chosen, disabled, required, invalid, button, searchLabel, emptyLabel, foundLabel }}
            multiple
            words={some ? chips.map((chip) => chip.label).join(", ") : placeholder}
            wordsHidden={some}
            empty={!some}
            labelledBy={`${id}-label`}
            describedBy={described}
            onChoose={(option) => (chosen.includes(option.value) ? remove(option.value) : set([...chosen, option.value]))}
            onRemoveLast={() => { const last = [...chosen].reverse().find((item) => !fixed.includes(item)); if (last) remove(last); }}
          >
            {some && <Chips {...{ chips, removeLabel, disabled }} onRemove={remove} />}
          </ListPicker>
          {name && <span hidden>{chosen.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)}</span>}
        </>
      )}
    </FieldFrame>
  );
}
