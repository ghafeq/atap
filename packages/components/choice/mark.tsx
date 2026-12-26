import type { ComponentPropsWithRef } from "react";
import "../../icon/styles.css";
import "../shared/bare.css";
import "../shared/draw.css";
import "../shared/press.css";
import "../shared/swap.css";
import "./choice.css";

/* The box or the circle alone. The options of a list that takes more than one answer use it too. Not for use outside our components. */

/** Both have three points, so one can become the other. */
const LINES = { tick: "M7 12.5 10.5 16 17.5 8.5", dash: "M7 12 12 12 17 12" };

export function Mark({ mixed, ...input }: Omit<ComponentPropsWithRef<"input">, "children" | "className" | "style" | "size"> & { type: "checkbox" | "radio"; mixed?: boolean }) {
  return (
    <span className="choice-mark press-part">
      <input {...input} className="bare" />
      {input.type === "checkbox"
        ? <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path className="draw" d={mixed ? LINES.dash : LINES.tick} pathLength="1" /></svg>
        : <span className="choice-dot swap" />}
    </span>
  );
}
