"use client";

import "../shared/status.css";
import { type ComponentPropsWithRef, type ReactNode, type Ref, useCallback, useEffect, useId, useRef } from "react";
import type { ChoiceResult } from "./choice.types.ts";
import { Option } from "./option.tsx";
import { Result } from "./result.tsx";

type ElementProps = Omit<
  ComponentPropsWithRef<"input">,
  "children" | "style" | "size" | "type" | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-describedby"
>;

export type CheckboxProps = ElementProps & ChoiceResult & {
  /** Always there. It may hold a link, such as to the terms. */
  label: ReactNode;
  /** Only for a place that already says it, such as a row of a table. Screen readers still read it. */
  labelHidden?: boolean;
  /** Extra words under the label. */
  hint?: string;
  /** Some of what it stands for is chosen, but not all. It only changes the look: `checked` stays yours. */
  indeterminate?: boolean;
  /** To place it. Never to change its look. */
  className?: string;
};

/** The browser only knows `indeterminate` as a property, and takes it away after every press. */
export function useIndeterminate(on: boolean, ref?: Ref<HTMLInputElement>) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.indeterminate = on;
  });
  return useCallback((element: HTMLInputElement | null) => {
    input.current = element;
    if (typeof ref === "function") return ref(element);
    if (ref) ref.current = element;
  }, [ref]);
}

/** One yes or no. For more than one, use CheckboxGroup. Guide: checkbox.md */
export function Checkbox({ label, labelHidden, hint, indeterminate = false, status, statusLabel, className, id: ownId, ref, required, ...rest }: CheckboxProps) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const input = useIndeterminate(indeterminate, ref);
  const words = (status && statusLabel) || undefined;
  const result = words ? status : undefined;
  return (
    <div className={`choice status-colors font-body${className ? ` ${className}` : ""}`} data-status={result}>
      <Option
        {...rest}
        {...{ id, label, labelHidden, hint, required }}
        ref={input}
        type="checkbox"
        mixed={indeterminate}
        star={required}
        describedBy={words && `${id}-message`}
        aria-invalid={result === "danger" || undefined}
      />
      <Result id={`${id}-message`} status={result} words={words} />
    </div>
  );
}
