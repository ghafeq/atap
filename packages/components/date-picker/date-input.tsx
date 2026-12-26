"use client";

import { type ClipboardEvent, type FocusEvent, type KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import { asDate } from "../calendar/dates.ts";
import { IconButton } from "../button/icon-button.tsx";
import { useFormReset } from "../shared/use-form-reset.ts";
import { MaskedField } from "../text-input/masked-field.tsx";
import { inField } from "../text-input/in-field.ts";
import type { FieldBase, FieldStates } from "../text-input/text-input.types.ts";
import type { CalendarOptions, DateValue } from "./date-picker.types.ts";
import { CalendarPopup, usePopup } from "./popup.tsx";
import { dayOf, digitsOf, formOf, padded, pasted } from "./typed-date.ts";

export type { DateValue } from "./date-picker.types.ts";

/** What is wrong with what people typed. `impossible`: there is no such day, such as 31 February. */
export type DateProblem = "incomplete" | "impossible" | "early" | "late" | "unavailable";

export type DateInputProps = Pick<
  FieldBase,
  "label" | "labelPosition" | "hint" | "size" | "className" | "id" | "required" | "disabled" | "readOnly" | "name" | "autoComplete"
> &
  FieldStates &
  CalendarOptions & {
    /** The day, if you keep it yourself. `null`: there is none yet. */
    value?: DateValue | null;
    defaultValue?: DateValue | null;
    /** The day, or `null` if there is none or if it cannot be used. `problem` then says why. */
    onValueChange?: (value: DateValue | null, problem?: DateProblem) => void;
    /** The name of the button. Default: "Open the calendar". */
    calendarLabel?: string;
    /** Your own words for a problem. A `status` that you pass comes first. */
    problemLabels?: Partial<Record<DateProblem, string>>;
    /** Adds a button that empties the field. This is its name, such as "Clear the date". */
    clearLabel?: string;
    /** `10` makes the field as wide as a date. Without it, the field fills its place. */
    characters?: number;
  };

/** A day that people type, or choose in a calendar. Guide: date-picker.md */
export function DateInput({
  value, defaultValue, onValueChange, calendarLabel = "Open the calendar", problemLabels, name, id: ownId,
  min, max, unavailable, freeDays, legend, marks, locale, weekStart, defaultMonth, today, words,
  status, statusLabel, loading, loadingLabel, ...field
}: DateInputProps) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const button = useRef<HTMLButtonElement>(null);
  const popup = usePopup(button);
  const form = useMemo(() => formOf(locale), [locale]);
  const [text, setText] = useState(() => digitsOf(value ?? defaultValue, form));
  const [known, setKnown] = useState({ value, form });
  /** People left the field with a problem in it. It is shown until it is solved. */
  const [shows, setShows] = useState(false);

  const read = (digits: string): { day: DateValue | null; problem?: DateProblem } => {
    if (!digits) return { day: null };
    const day = dayOf(digits, form);
    if (!day) return { day: null, problem: digits.length < 8 ? "incomplete" : "impossible" };
    const problem = min && day < min ? "early" : max && day > max ? "late" : unavailable?.(day) ? "unavailable" : undefined;
    return { day: problem ? null : day, problem };
  };
  const now = read(text);

  // A new value or another language from outside. What people are typing stays.
  if (known.value !== value || known.form !== form) {
    setKnown({ value, form });
    if (known.form !== form) setText(digitsOf(dayOf(text, known.form), form));
    else if (value !== undefined && value !== now.day) { setText(digitsOf(value, form)); setShows(false); }
  }

  const change = (digits: string) => {
    if (digits === text) return;
    const next = read(digits);
    setText(digits);
    if (!next.problem) setShows(false);
    if (next.day !== now.day || next.problem !== now.problem) onValueChange?.(next.day, next.problem);
  };
  useFormReset(button, () => { setText(digitsOf(defaultValue, form)); setShows(false); });

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && event.altKey && !field.readOnly) {
      event.preventDefault();
      return popup.show();
    }
    if (!/^[/.\- ]$/.test(event.key) || event.currentTarget.selectionStart !== event.currentTarget.value.length) return;
    event.preventDefault();
    change(padded(text, form));
  };
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const digits = pasted(event.clipboardData.getData("text"), form);
    if (digits === null || field.readOnly) return;
    event.preventDefault();
    change(digits);
  };
  // The text and the button are one field. While the calendar is open, nothing is shown yet.
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget as Element | null;
    if (now.problem && !(next?.matches("input, button") && event.currentTarget.closest(".text-input-box")?.contains(next))) setShows(true);
  };

  const write = useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), [locale]);
  const labels: Record<DateProblem, string> = {
    incomplete: "Enter the day, the month and the year",
    impossible: "This date does not exist. Check the day and the month",
    early: min ? `Enter ${write.format(asDate(min))} or later` : "",
    late: max ? `Enter ${write.format(asDate(max))} or earlier` : "",
    unavailable: "This day is not available. Choose another one",
    ...problemLabels,
  };
  const problem = shows && !popup.open ? now.problem : undefined;
  const states = {
    loading, loadingLabel,
    status: status ?? (problem && "danger"),
    statusLabel: status ? statusLabel : problem && labels[problem],
  } as FieldStates;
  const off = field.disabled;

  return (
    <MaskedField
      {...field}
      {...states}
      id={id}
      mask={form.mask}
      placeholder={form.placeholder}
      value={text}
      onValueChange={change}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      onBlur={onBlur}
      end={!field.readOnly && (
        <IconButton
          {...inField(field.size, "date-button")}
          ref={button}
          icon="calendar"
          aria-label={calendarLabel}
          disabled={off}
          aria-haspopup="dialog"
          aria-expanded={popup.open}
          aria-controls={`${id}-calendar`}
          onClick={popup.onClick}
          onBlur={onBlur}
        />
      )}
      below={
        <>
          <CalendarPopup
            {...{ popup, min, max, unavailable, freeDays, legend, marks, locale, weekStart, defaultMonth, today, words }}
            id={`${id}-calendar`}
            label={field.label}
            value={now.day ? { from: now.day, to: now.day } : null}
            onChoose={(next, byKeyboard) => { change(digitsOf(next.from, form)); popup.close(byKeyboard); }}
          />
          {name && <span hidden><input type="hidden" name={name} disabled={off} value={now.day ?? ""} /></span>}
        </>
      }
    />
  );
}
