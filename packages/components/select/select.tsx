"use client";

import { useId, useRef } from "react";
import { Icon } from "../icon/icon.tsx";
import { FieldFrame } from "../text-input/field-frame.tsx";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import { flatten } from "./options.ts";
import { Picker } from "./picker.tsx";
import type { Choosing, SearchWords } from "./select.types.ts";
import "../shared/bare.css";

export type { SelectGroup, SelectOption, SelectOptions } from "./select.types.ts";

export type SelectProps<V extends string = string> = Choosing<V> & SearchWords &
  Pick<FieldBase, "label" | "labelPosition" | "hint" | "size" | "leadingIcon" | "className" | "id" | "required"> &
  FieldStates & {
    /** Shows the answer, but the list does not open. Say in the `hint` why. */
    readOnly?: boolean;
  };

/** One answer out of a list that opens. Guide: select.md */
export function Select<V extends string>({
  options, value, defaultValue, onValueChange, name, placeholder, disabled, id: ownId, required, searchLabel, emptyLabel, foundLabel, readOnly, ...frame
}: SelectProps<V>) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const button = useRef<HTMLButtonElement>(null);
  const iconSize = frame.size === "small" ? "small" : "medium";
  return (
    <FieldFrame
      {...frame}
      id={id}
      required={required}
      // A label presses its button, and would open the list. As with every other field, it only gives the focus.
      onLabelClick={readOnly ? undefined : (event) => { event.preventDefault(); button.current?.focus(); }}
      end={<Icon name="expand" size={iconSize} className="select-chevron turn" />}
    >
      {({ described, invalid }) => readOnly ? (
        <>
          {/* An input and not a button: people can still reach, read and copy it, and nothing seems to open. */}
          <input
            {...{ id, disabled, placeholder }}
            readOnly
            className="bare font-body"
            role="combobox"
            aria-expanded={false}
            aria-haspopup="listbox"
            aria-readonly="true"
            aria-describedby={described}
            value={flatten(options).find((option) => option.value === (value ?? defaultValue))?.label ?? ""}
          />
          {name && <input type="hidden" name={name} value={value ?? defaultValue ?? ""} disabled={disabled} />}
        </>
      ) : (
        <Picker
          {...{ id, options, value, defaultValue, onValueChange, name, placeholder, disabled, required, button, invalid, searchLabel, emptyLabel, foundLabel }}
          labelledBy={`${id}-label`}
          describedBy={described}
        />
      )}
    </FieldFrame>
  );
}
