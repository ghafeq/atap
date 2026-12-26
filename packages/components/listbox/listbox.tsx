"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flatten, search, step } from "../select/options.ts";
import { Rows } from "../select/rows.tsx";
import type { SelectOptions } from "../select/select.types.ts";
import { useFormReset } from "../shared/use-form-reset.ts";
import { FieldFrame } from "../text-input/field-frame.tsx";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import "./listbox.css";

export type { SelectGroup, SelectOption, SelectOptions } from "../select/select.types.ts";

type One<V extends string> = {
  multiple?: false;
  /** The chosen value, if you keep it yourself. `null`: nothing is chosen yet. */
  value?: V | null;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
};

type Many<V extends string> = {
  /** Any number of answers. */
  multiple: true;
  value?: readonly V[];
  defaultValue?: readonly V[];
  /** All chosen values. The newest is the last. */
  onValueChange?: (value: V[]) => void;
};

export type ListboxProps<V extends string = string> = (One<V> | Many<V>) &
  Pick<FieldBase, "label" | "hint" | "className" | "id" | "required" | "disabled" | "name"> &
  FieldStates & { options: SelectOptions<V> };

const asList = <V extends string>(value: V | readonly V[] | null | undefined): readonly V[] =>
  value === null || value === undefined ? [] : typeof value === "string" ? [value] : value;

/** A list that is always open, for one answer or more. It scrolls when it is long. Guide: listbox.md */
export function Listbox<V extends string>(props: ListboxProps<V>) {
  const { options, multiple, value, defaultValue, onValueChange, name, disabled, id: ownId, required, className, ...frame } = props;
  const madeId = useId();
  const id = ownId ?? madeId;
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined });
  const [own, setOwn] = useState<readonly V[]>(asList<V>(defaultValue));
  const chosen = value === undefined ? own : asList<V>(value);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [over, setOver] = useState(-1);
  const [keys, setKeys] = useState(false);
  useFormReset(list, () => setOwn(asList<V>(defaultValue)));

  const all = flatten(options);
  const first = all.findIndex((option) => chosen.includes(option.value));

  const choose = (index: number) => {
    const option = all[index];
    if (!option || option.disabled || disabled) return;
    setActive(index);
    const on = chosen.includes(option.value);
    if (!props.multiple && on) return;
    const next = props.multiple ? (on ? chosen.filter((item) => item !== option.value) : [...chosen, option.value]) : [option.value];
    setOwn(next);
    if (props.multiple) props.onValueChange?.(next);
    else props.onValueChange?.(option.value);
  };

  useLayoutEffect(() => {
    if (keys) list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [active, keys]);
  useEffect(() => () => clearTimeout(typed.current.timer), []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    const { key } = event;
    const go = (index: number) => { event.preventDefault(); setActive(index); setKeys(true); setOver(-1); };
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && (key !== " " || typed.current.text !== "")) {
      clearTimeout(typed.current.timer);
      typed.current.text += key;
      typed.current.timer = setTimeout(() => { typed.current.text = ""; }, 500);
      const found = search(all, active, typed.current.text);
      return go(found < 0 ? active : found);
    }
    if (key === "Home") return go(step(all, -1, 1));
    if (key === "End") return go(step(all, all.length, -1));
    const steps = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[key];
    if (steps) return go(step(all, active < 0 && steps < 0 ? all.length : active, steps));
    if (key === "Enter" || key === " ") { event.preventDefault(); setKeys(true); choose(active); }
  };
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "touch") setOver(Number((event.target as Element).closest<HTMLElement>("[data-index]")?.dataset.index ?? -1));
  };

  return (
    <FieldFrame
      {...frame}
      id={id}
      required={required}
      className={`listbox-field${className ? ` ${className}` : ""}`}
      onLabelClick={() => list.current?.focus()}
    >
      {({ described, invalid }) => (
        <>
          <div
            ref={list}
            id={id}
            role="listbox"
            className="listbox font-body"
            tabIndex={disabled ? undefined : 0}
            aria-labelledby={`${id}-label`}
            aria-describedby={described}
            aria-multiselectable={multiple || undefined}
            aria-required={required || undefined}
            aria-invalid={invalid || undefined}
            aria-disabled={disabled || undefined}
            aria-activedescendant={focused && active >= 0 ? `${id}-${active}` : undefined}
            onFocus={(event) => {
              setFocused(true);
              // A press sets it by itself.
              if (event.currentTarget.matches(":focus-visible")) { setKeys(true); setActive(active >= 0 ? active : first >= 0 ? first : step(all, -1, 1)); }
            }}
            onBlur={() => { setFocused(false); setKeys(false); }}
            onKeyDown={onKeyDown}
            onPointerDown={() => setKeys(false)}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setOver(-1)}
          >
            <Rows
              {...{ id, options, chosen, disabled }} multiple={multiple}
              active={over >= 0 ? over : focused && keys ? active : -1} by={over >= 0 ? "pointer" : "keys"} onChoose={choose}
            />
          </div>
          {name && <span hidden>{chosen.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)}</span>}
        </>
      )}
    </FieldFrame>
  );
}
