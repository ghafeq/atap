import "../shared/field-words.css";
import type { ComponentPropsWithRef, ReactNode } from "react";
import "../shared/visually-hidden.css";
import { Mark } from "./mark.tsx";

/* One box or circle with its words. For use inside this folder only. */

type OptionProps = Omit<ComponentPropsWithRef<"input">, "children" | "className" | "style" | "size" | "type" | "id"> & {
  type: "checkbox" | "radio";
  id: string;
  label: ReactNode;
  labelHidden?: boolean;
  hint?: string;
  mixed?: boolean;
  star?: boolean;
  /** The id of more words that describe it. */
  describedBy?: string;
};

export function Option({ type, id, label, labelHidden, hint, mixed, star, describedBy, ...rest }: OptionProps) {
  const described = [hint && `${id}-hint`, describedBy].filter(Boolean).join(" ");
  return (
    // The whole row reacts, also the hint. The name is only the label, so a screen reader does not read the hint twice.
    <label className="choice-option press-row" data-alone={labelHidden || undefined}>
      <Mark {...rest} {...{ id, type, mixed }} aria-labelledby={`${id}-label`} aria-describedby={described || undefined} />
      <span className={labelHidden ? "visually-hidden" : "choice-words"}>
        <span id={`${id}-label`}>{label}</span>
        {star && <span className="field-required" aria-hidden="true"> *</span>}
        {hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
      </span>
    </label>
  );
}
