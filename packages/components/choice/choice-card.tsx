import type { ComponentPropsWithRef } from "react";
import { Mark } from "./mark.tsx";
import "../shared/field-words.css";
import "./choice-card.css";

/* One answer in a card. CheckboxGroup and RadioGroup make it with `variant="card"`. For use inside this folder only. */

type ChoiceCardProps = Omit<ComponentPropsWithRef<"input">, "children" | "className" | "style" | "size" | "type" | "id"> & {
  type: "checkbox" | "radio";
  id: string;
  label: string;
  hint?: string;
  detail?: string;
  /** The address of a decorative picture. */
  picture?: string;
};

export function ChoiceCard({ type, id, label, hint, detail, picture, ...rest }: ChoiceCardProps) {
  const described = [hint && `${id}-hint`, detail && `${id}-detail`].filter(Boolean).join(" ");
  return (
    <label className="choice-option choice-card press-row">
      <Mark {...rest} {...{ id, type }} aria-labelledby={`${id}-label`} aria-describedby={described || undefined} />
      {picture && <img className="choice-card-picture" src={picture} alt="" />}
      <span className="choice-card-words">
        <span id={`${id}-label`} className="fw-medium">{label}</span>
        {hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
        {detail && <span id={`${id}-detail`} className="choice-card-detail fw-medium">{detail}</span>}
      </span>
    </label>
  );
}
