"use client";

import { useId, useRef } from "react";
import { Icon } from "../icon/icon.tsx";
import { FieldFrame } from "../text-input/field-frame.tsx";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import { Picker } from "./picker.tsx";
import type { Choosing, SearchWords } from "./select.types.ts";

export type { SelectGroup, SelectOption, SelectOptions } from "./select.types.ts";

export type SelectProps<V extends string = string> = Choosing<V> & SearchWords &
  Pick<FieldBase, "label" | "labelPosition" | "hint" | "size" | "leadingIcon" | "className" | "id" | "required"> &
  FieldStates;

/** One answer out of a list that opens. Guide: select.md */
export function Select<V extends string>({
  options, value, defaultValue, onValueChange, name, placeholder, disabled, id: ownId, required, searchLabel, emptyLabel, foundLabel, ...frame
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
      onLabelClick={(event) => { event.preventDefault(); button.current?.focus(); }}
      end={<Icon name="expand" size={iconSize} className="select-chevron turn" />}
    >
      {({ described, invalid }) => (
        <Picker
          {...{ id, options, value, defaultValue, onValueChange, name, placeholder, disabled, required, button, invalid, searchLabel, emptyLabel, foundLabel }}
          labelledBy={`${id}-label`}
          describedBy={described}
        />
      )}
    </FieldFrame>
  );
}
