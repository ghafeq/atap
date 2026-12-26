"use client";

import "../shared/bare.css";
import "../shared/field-words.css";
import { type ComponentPropsWithRef, type Ref, useCallback, useId, useRef, useState } from "react";
import type { ChoiceResult } from "../choice/choice.types.ts";
import { Result } from "../choice/result.tsx";
import { LoaderMark } from "../loader/loader-mark.tsx";
import { Flow, FlowWords } from "../shared/flow.tsx";
import { useFormReset } from "../shared/use-form-reset.ts";
import "../shared/press.css";
import "../shared/visually-hidden.css";
import "./toggle-switch.css";

type ElementProps = Omit<
  ComponentPropsWithRef<"input">,
  | "children" | "style" | "size" | "type" | "role" | "onChange" | "checked" | "defaultChecked" | "required" | "readOnly"
  | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-describedby" | "aria-checked" | "aria-busy"
>;

type Work =
  | { loading?: undefined; loadingLabel?: undefined }
  | {
      /** The change is being saved. Presses do nothing, and the focus stays. */
      loading: boolean;
      /** Such as "Saving". Shown in the place of "On" and "Off", and announced. */
      loadingLabel: string;
    };

export type ToggleSwitchProps = ElementProps & ChoiceResult & Work & {
  /** What it turns on, such as "Email reminders". The words never change with the state. */
  label: string;
  /** Extra words under the label. */
  hint?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Save the change here, at once. */
  onChange?: (checked: boolean) => void;
  /** Default: "On". */
  onLabel?: string;
  /** Default: "Off". */
  offLabel?: string;
  /** `start`: the switch stands before its label. Default: `end`, on the other side of the row. */
  position?: "start" | "end";
  /** To place it. Never to change its look. */
  className?: string;
};

/** A setting that works at once. For something that waits for a Save button, use Checkbox. Guide: toggle-switch.md */
export function ToggleSwitch({
  label, hint, checked, defaultChecked = false, onChange, loading, loadingLabel, status, statusLabel, onLabel = "On", offLabel = "Off",
  position = "end", className, id: ownId, ref, onClick, ...rest
}: ToggleSwitchProps) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const [own, setOwn] = useState(defaultChecked);
  const [start] = useState(defaultChecked);
  const on = checked ?? own;

  const input = useRef<HTMLInputElement>(null);
  const place = usePlace(input, ref);
  useFormReset(input, () => setOwn(start));

  // While it is being saved, the last result is no longer true.
  const words = (!loading && status && statusLabel) || undefined;
  const result = words ? status : undefined;
  const state = loading ? loadingLabel : on ? onLabel : offLabel;
  return (
    <div className={`toggle-switch font-body${className ? ` ${className}` : ""}`} data-position={position}>
      {/* The whole row reacts. The name is only the label, and the browser itself says "on" or "off". */}
      <label className="toggle-switch-row press-row">
        <span className="toggle-switch-words">
          <span id={`${id}-label`} className="fw-medium">{label}</span>
          {hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
        </span>
        <span className="toggle-switch-side">
          <span className="toggle-switch-state" aria-hidden="true">
            <Flow on={state} atEnd={position === "end"}><FlowWords words={state} atEnd={position === "end"} /></Flow>
          </span>
          <span className="toggle-switch-track press-part">
            <input
              {...rest}
              className="bare"
              ref={place}
              id={id}
              type="checkbox"
              role="switch"
              checked={on}
              onClick={loading ? undefined : onClick}
              onChange={(event) => {
                // React then puts it back by itself. Cancelling the press would leave it turned the wrong way.
                if (loading) return;
                setOwn(event.target.checked);
                onChange?.(event.target.checked);
              }}
              aria-labelledby={`${id}-label`}
              aria-describedby={[hint && `${id}-hint`, words && `${id}-message`].filter(Boolean).join(" ") || undefined}
              aria-invalid={result === "danger" || undefined}
              aria-disabled={loading || undefined}
            />
            <span className="toggle-switch-knob" data-loading={loading || undefined}>
              {loading !== undefined && <LoaderMark />}
            </span>
          </span>
        </span>
      </label>
      {loading !== undefined && <span role="status" className="visually-hidden">{loading ? loadingLabel : ""}</span>}
      <Result id={`${id}-message`} status={result} words={words} />
    </div>
  );
}

/** Keeps the input for us, and also gives it to the `ref` of the product. */
function usePlace(own: { current: HTMLInputElement | null }, ref?: Ref<HTMLInputElement>) {
  return useCallback((element: HTMLInputElement | null) => {
    own.current = element;
    if (typeof ref === "function") return ref(element);
    if (ref) ref.current = element;
  }, [own, ref]);
}
