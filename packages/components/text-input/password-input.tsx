"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconButton } from "../button/icon-button.tsx";
import { Field } from "./field.tsx";
import { inField } from "./in-field.ts";
import { type PasswordRule, Strength, type StrengthLabels } from "./strength.tsx";
import type { FieldBase, FieldStates } from "./text-input.types.ts";

export type { PasswordRule, StrengthLabels } from "./strength.tsx";

export type PasswordInputProps = Omit<FieldBase, "autoComplete" | "value" | "defaultValue"> & FieldStates & {
  /** `new-password` lets the browser suggest one. `current-password` fills in the one people have. */
  autoComplete: "current-password" | "new-password";
  value?: string;
  defaultValue?: string;
  /** What a new password needs. Adds a bar with its strength, and a list that ticks off while people type. */
  rules?: readonly PasswordRule[];
  /** The words for the strength, in your language. */
  strengthLabels?: StrengthLabels;
  /** The name of the eye button. Default: "Show password". */
  showLabel?: string;
  /** Its name while the password can be read. Default: "Hide password". */
  hideLabel?: string;
};

/** A password, with a button to read it. With `rules`, it also shows how strong it is. Guide: text-input.md */
export function PasswordInput({
  rules, strengthLabels, showLabel = "Show password", hideLabel = "Hide password", value, defaultValue, onChange, ...rest
}: PasswordInputProps) {
  const listId = useId();
  const [shown, setShown] = useState(false);
  const [typed, setTyped] = useState(defaultValue ?? "");
  const button = useRef<HTMLButtonElement>(null);
  // Hidden again before it is sent, so the browser does not remember it as normal text.
  useEffect(() => {
    const form = button.current?.form;
    const hide = () => setShown(false);
    form?.addEventListener("submit", hide);
    return () => form?.removeEventListener("submit", hide);
  }, []);
  return (
    <Field
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...rest}
      {...(value === undefined ? { defaultValue } : { value })}
      type={shown ? "text" : "password"}
      onChange={(event) => { setTyped(event.target.value); onChange?.(event); }}
      describedBy={rules && listId}
      below={rules && <Strength id={listId} value={value ?? typed} rules={rules} labels={strengthLabels} />}
      end={
        <IconButton {...inField(rest.size)} ref={button} icon={shown ? "hide" : "show"} aria-label={shown ? hideLabel : showLabel} disabled={rest.disabled} onClick={() => setShown(!shown)} />
      }
    />
  );
}
