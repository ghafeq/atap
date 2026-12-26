"use client";

import { useId, useMemo, useRef, useState } from "react";
import { asDate } from "../calendar/dates.ts";
import { Icon } from "../icon/icon.tsx";
import { FlowWords } from "../shared/flow.tsx";
import { useFormReset } from "../shared/use-form-reset.ts";
import { FieldFrame } from "../text-input/field-frame.tsx";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import type { CalendarOptions, DateRange, DateValue, FullRange } from "./date-picker.types.ts";
import { CalendarPopup, usePopup } from "./popup.tsx";
import "../shared/bare.css";
import "../select/select.css";
import "../shared/turn.css";

export type { DateValue, FullRange } from "./date-picker.types.ts";

interface One {
  range?: false;
  /** The chosen day, if you keep it yourself. `null`: nothing is chosen yet. */
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onValueChange?: (value: DateValue) => void;
}

interface FromTo {
  /** A first and a last day. */
  range: true;
  value?: FullRange | null;
  defaultValue?: FullRange | null;
  /** Called once, when both days are chosen. */
  onValueChange?: (value: FullRange) => void;
}

export type DatePickerProps = Pick<FieldBase, "label" | "labelPosition" | "hint" | "size" | "className" | "id" | "required" | "disabled"> &
  FieldStates &
  CalendarOptions &
  (One | FromTo) & {
    /** Shown while nothing is chosen. Default: "Pick a date", or "Pick the first and last day". */
    placeholder?: string;
    /** The name in the form. The form gets "2026-12-25", or "2026-12-14/2026-12-17" for a range. */
    name?: string;
  };

const asRange = (value: DateValue | FullRange | null | undefined): DateRange | null =>
  typeof value === "string" ? { from: value, to: value } : value ?? null;

/** One day or a range, chosen in a calendar. It looks and works as a Select. Guide: date-picker.md */
export function DatePicker(props: DatePickerProps) {
  const {
    range, value, defaultValue, onValueChange, placeholder = range ? "Pick the first and last day" : "Pick a date", name, disabled, required, id: ownId,
    min, max, unavailable, freeDays, legend, marks, locale, weekStart, defaultMonth, today, words, ...frame
  } = props;
  const madeId = useId();
  const id = ownId ?? madeId;
  const button = useRef<HTMLButtonElement>(null);
  const popup = usePopup(button);
  const [own, setOwn] = useState(() => asRange(defaultValue));
  /** The first day of a new range, while the last one is still open. It is dropped if people leave. */
  const [draft, setDraft] = useState<DateRange | null>(null);
  useFormReset(button, () => setOwn(asRange(defaultValue)));
  const saved = value === undefined ? own : asRange(value);
  const picking = popup.open ? draft : null;

  const format = useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }), [locale]);
  const say = ({ from, to }: DateRange) =>
    to === null ? `${format.format(asDate(from))} –` : range ? format.formatRange(asDate(from), asDate(to)) : format.format(asDate(from));
  const shown = picking ?? saved;

  const choose = (next: DateRange, byKeyboard: boolean) => {
    if (next.to === null) return setDraft(next);
    setDraft(null);
    setOwn(next);
    if (props.range) props.onValueChange?.({ from: next.from, to: next.to });
    else props.onValueChange?.(next.from);
    popup.close(byKeyboard);
  };
  const open = (run: () => void) => { setDraft(null); run(); };

  return (
    <FieldFrame
      {...frame}
      id={id}
      required={required}
      leadingIcon="calendar"
      // As with a Select, the label only gives the focus.
      onLabelClick={(event) => { event.preventDefault(); button.current?.focus(); }}
      end={<Icon name="expand" size={frame.size === "small" ? "small" : "medium"} className="select-chevron turn" />}
      below={
        <CalendarPopup
          {...{ popup, range, min, max, unavailable, freeDays, legend, marks, locale, weekStart, defaultMonth, today, words }}
          id={`${id}-calendar`}
          label={frame.label}
          value={shown}
          onChoose={choose}
        />
      }
    >
      {({ described, invalid }) => (
        <>
          <button
            ref={button}
            id={id}
            type="button"
            role="combobox"
            className="bare select-trigger date-trigger font-body"
            data-empty={shown ? undefined : true}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={popup.open}
            aria-controls={`${id}-calendar`}
            aria-labelledby={`${id}-label`}
            aria-describedby={described}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            onClick={(event) => open(() => popup.onClick(event))}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown" || popup.open) return;
              event.preventDefault();
              open(() => popup.show());
            }}
          >
            <FlowWords words={shown ? say(shown) : placeholder} />
          </button>
          {name && (
            <span hidden>
              <input type="hidden" name={name} disabled={disabled} value={saved ? (range ? `${saved.from}/${saved.to}` : saved.from) : ""} />
            </span>
          )}
        </>
      )}
    </FieldFrame>
  );
}
