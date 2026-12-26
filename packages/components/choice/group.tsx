import "../shared/status.css";
import "../shared/field-words.css";
import type { ReactNode } from "react";
import type { ChoiceGroupBase } from "./choice.types.ts";
import { Result } from "./result.tsx";
import "./choice.css";

/* The question, its hint and its result, around a set of options. For use inside this folder only. */

type GroupProps = Omit<ChoiceGroupBase<string>, "options" | "name" | "id"> & {
  id: string;
  role?: "radiogroup";
  /** Above the options, which then stand a step in. */
  parent?: ReactNode;
  children: ReactNode;
};

export function Group({ id, role, label, hint, status, statusLabel, direction = "column", variant = "plain", disabled, required, className, parent, children }: GroupProps) {
  const words = (status && statusLabel) || undefined;
  const result = words ? status : undefined;
  const radio = role === "radiogroup";
  return (
    <fieldset
      id={id}
      role={role}
      className={`choice status-colors choice-group font-body${className ? ` ${className}` : ""}`}
      disabled={disabled}
      data-status={result}
      aria-labelledby={`${id}-label`}
      aria-describedby={[hint && `${id}-hint`, words && `${id}-message`].filter(Boolean).join(" ") || undefined}
      // A plain group may not carry these. There, each box says that it is wrong.
      aria-required={(radio && required) || undefined}
      aria-invalid={(radio && result === "danger") || undefined}
    >
      <legend className="field-label fw-medium">
        <span id={`${id}-label`}>{label}</span>
        {required && <span className="field-required" aria-hidden="true"> *</span>}
      </legend>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {parent}
      <div className="choice-options" data-direction={direction} data-variant={variant} data-nested={parent ? true : undefined}>{children}</div>
      <Result id={`${id}-message`} status={result} words={words} />
    </fieldset>
  );
}
