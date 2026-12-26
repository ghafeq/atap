import "../shared/field-words.css";
import type { ReactNode } from "react";
import { Mark } from "../choice/mark.tsx";
import { Icon } from "../icon/icon.tsx";
import { isGroup } from "./options.ts";
import type { SelectOption, SelectOptions } from "./select.types.ts";
import "./select.css";

/* The options of every list: Select, MultiSelect and Listbox. Not for use outside our components. */

interface RowsProps<V extends string> {
  /** Every option gets the id `<id>-<index>`. */
  id: string;
  options: SelectOptions<V>;
  chosen: readonly V[];
  /** More than one answer: a checkbox before the words, instead of a tick after them. */
  multiple?: boolean;
  /** What the pointer or the keys are on. */
  active: number;
  by: "keys" | "pointer";
  disabled?: boolean;
  /** Draws the label in another way, such as a tag. It must still hold the words. */
  draw?: (option: SelectOption<V>) => ReactNode;
  onChoose: (index: number) => void;
}

export function Rows<V extends string>({ id, options, chosen, multiple, active, by, disabled, draw, onChoose }: RowsProps<V>) {
  let index = -1;
  const row = (item: SelectOption<V>) => {
    index += 1;
    const here = index;
    const on = chosen.includes(item.value);
    const off = disabled || item.disabled;
    return (
      <div
        key={item.value}
        id={`${id}-${here}`}
        role="option"
        className="select-option press-row"
        aria-selected={on}
        aria-disabled={off || undefined}
        data-index={here}
        data-many={multiple || undefined}
        data-active={here === active && !off ? by : undefined}
        onClick={() => onChoose(here)}
      >
        {/* Only drawn. The option itself says whether it is chosen. */}
        {multiple && <Mark type="checkbox" checked={on} disabled={off} readOnly tabIndex={-1} aria-hidden="true" />}
        {item.icon && <Icon name={item.icon} className="select-icon" />}
        <span className="select-words">
          {draw ? draw(item) : item.label}
          {item.hint && <span className="field-hint">{item.hint}</span>}
        </span>
        {!multiple && <Icon name="check" className="select-check" />}
      </div>
    );
  };
  return options.map((item, i) => (isGroup(item) ? (
    <div key={`group-${item.label}`} role="group" aria-labelledby={`${id}-group-${i}`} className="select-group">
      <div id={`${id}-group-${i}`} className="select-group-label font-body-small fw-medium">{item.label}</div>
      {item.options.map(row)}
    </div>
  ) : row(item)));
}
