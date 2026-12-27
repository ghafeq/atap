"use client";

import "../shared/arrive.css";
import "../shared/bare.css";
import "../shared/field-words.css";
import { type ClipboardEvent, Fragment, type InputEvent, type KeyboardEvent, type MouseEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../icon/icon.tsx";
import { useFormReset } from "../shared/use-form-reset.ts";
import { StatusTag } from "../status-tag/status-tag.tsx";
import { Message, useResult } from "../text-input/message.tsx";
import "../text-input/text-input.css";
import { Caret } from "./caret.tsx";
import { clean, onPlace, type Place } from "./code.ts";
import { Gather, usePhase } from "./gather.tsx";
import type { OtpInputProps } from "./otp-input.types.ts";
import "./otp-input.css";

export type { OtpInputProps } from "./otp-input.types.ts";

/** A code that people get in a message or an app. It is one field that looks like several. Guide: otp-input.md */
export function OtpInput({
  label, hint, className, id: ownId, length = 6, group, characters = "digits", size = "large", value, defaultValue, onValueChange, onComplete,
  status, statusLabel, loading, loadingLabel, required, disabled, onFocus, onBlur, ...rest
}: OtpInputProps) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue ?? "");
  const code = clean(value ?? own, characters).slice(0, length);
  const [focused, setFocused] = useState(false);
  const [place, setPlace] = useState<Place>([0, 0]);
  /** How often people put a character in each box. A new one rises, and its box dips. */
  const [runs, setRuns] = useState<number[]>([]);
  const [glides, setGlides] = useState<"on" | "back">();

  // While it is being checked, the last result is no longer true.
  const words = loading ? loadingLabel : status && statusLabel;
  const last = useResult({ words: words || undefined, status: loading || !words ? undefined : status });
  const wrong = !loading && status === "danger";

  const [fit, setFit] = useState({ words: last.words, fits: true });
  const { fits } = fit;
  const onFit = useCallback((said: string | undefined, now: boolean) => setFit((old) => (old.words === said && old.fits === now ? old : { words: said, fits: now })), []);
  /** The tag stands in the place of the boxes. For a wrong code it goes there too, and then below them. */
  const { phase, moved } = usePhase(root, fits && Boolean(words) && (Boolean(loading) || status === "success"), fits && wrong, fit.words === last.words);
  const inPlace = phase === "gathering" || phase === "together";
  const goesDown = phase === "parting" && wrong;
  useLayoutEffect(() => {
    const row = root.current?.querySelector<HTMLElement>(".otp-row");
    const from = row?.querySelector(".otp-tag")?.getBoundingClientRect();
    const to = goesDown && root.current?.querySelector(".otp-below > .status-tag")?.getBoundingClientRect();
    if (!row || !from) return;
    row.style.setProperty("--otp-down-x", to ? `${to.left - from.left}px` : "0px");
    row.style.setProperty("--otp-down-y", to ? `${to.top - from.top}px` : "0px");
  }, [goesDown]);

  const input = () => root.current?.querySelector("input") ?? null;
  const stand = (from: number, to = from) => {
    const field = input();
    if (!field) return;
    const next = onPlace(from, to, field.value.length, length);
    if (field.selectionStart !== next[0] || field.selectionEnd !== next[1]) field.setSelectionRange(...next);
    setPlace((now) => (now[0] === next[0] && now[1] === next[1] ? now : next));
  };
  const standHere = () => {
    const field = input();
    if (field && document.activeElement === field) stand(field.selectionStart ?? field.value.length, field.selectionEnd ?? undefined);
  };
  useLayoutEffect(standHere, [code]);
  const follow = useRef(standHere);
  useEffect(() => { follow.current = standHere; });
  useEffect(() => {
    // The browser's own event: React's onSelect does not always come after "Select all".
    const onChange = () => follow.current();
    document.addEventListener("selectionchange", onChange);
    return () => document.removeEventListener("selectionchange", onChange);
  }, []);
  useFormReset(root, () => setOwn(defaultValue ?? ""));

  const write = (text: string, caret: number) => {
    const next = clean(text, characters).slice(0, length);
    const field = input();
    // Written here and not on the next render, so the cursor stays where people type.
    if (field) { field.value = next; stand(Math.min(caret, next.length)); }
    if (next === code) return;
    setGlides(next.length < code.length ? "back" : "on");
    // After a removal, the others only move up. They are not new.
    if (next.length >= code.length) setRuns((now) => Array.from({ length }, (_, index) => (now[index] ?? 0) + (next[index] !== undefined && next[index] !== code[index] ? 1 : 0)));
    setOwn(next);
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    const to: Record<string, number> = { ArrowLeft: Math.max(place[0] - 1, 0), ArrowRight: place[0] + 1, ArrowUp: 0, ArrowDown: code.length, Home: 0, End: code.length };
    const next = to[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setGlides(undefined);
    stand(Math.min(next, code.length));
  };
  // A key that does not fit must not remove what is there.
  const onBeforeInput = (event: InputEvent<HTMLInputElement>) => {
    if (event.data && !clean(event.data, characters)) event.preventDefault();
  };
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = clean(event.clipboardData.getData("text"), characters);
    if (!pasted) return;
    // A whole code replaces everything, wherever the cursor is.
    if (pasted.length >= length) return write(pasted, length);
    write(code.slice(0, place[0]) + pasted + code.slice(place[1]), place[0] + pasted.length);
  };
  const onClick = (event: MouseEvent<HTMLInputElement>) => {
    const cells = [...(root.current?.querySelectorAll(".otp-cell") ?? [])];
    // A press between two places takes the nearest one.
    const far = cells.map((cell) => { const box = cell.getBoundingClientRect(); return Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2)); });
    stand(Math.min(far.indexOf(Math.min(...far)), code.length));
  };

  const many = place[1] - place[0] > 1;
  const cell = (index: number) => {
    const on = focused && phase === "apart" && index >= place[0] && index < Math.max(place[1], place[0] + 1);
    const sign = code[index];
    const run = runs[index] ?? 0;
    return (
      // Two names for one dip, because a new name starts it again.
      <span className="otp-cell" data-dips={run ? (run % 2 ? "odd" : "even") : undefined} data-on={(on && !many) || undefined} data-selected={(on && many) || undefined}>
        {/* The outer one goes along with its box, and the inner one rises. */}
        {sign !== undefined && <span><span key={run} className="arrive" data-arrives={run > 0 || undefined}>{sign}</span></span>}
      </span>
    );
  };
  const tag = (id?: string, className?: string) => last.words !== undefined && (
    <StatusTag key={last.run} id={id} className={className} size="large" status={last.status ?? "neutral"} loading={!last.status || undefined}>{last.words}</StatusTag>
  );
  const described = [hint && `${id}-hint`, words && `${id}-message`].filter(Boolean).join(" ");
  return (
    <div ref={root} className={`text-input otp font-body${className ? ` ${className}` : ""}`} data-size={size}>
      <label id={`${id}-label`} className="field-label fw-medium" htmlFor={id}>
        {label}
        {required && <span className="field-required" aria-hidden="true"> *</span>}
      </label>
      {/* A code reads from left to right in every language. */}
      <div className="otp-row" data-status={wrong ? "danger" : undefined} data-off={disabled || undefined} data-phase={phase} data-goes-down={goesDown || undefined} data-moves={moved || undefined} data-shakes={(moved && wrong && phase === "apart") || undefined}>
        <input
          {...rest}
          {...{ id, required, disabled }}
          className="bare otp-field font-body-large"
          type="text"
          dir="ltr"
          // The phone offers the code from the message.
          autoComplete="one-time-code"
          inputMode={characters === "digits" ? "numeric" : "text"}
          autoCapitalize={characters === "digits" ? "none" : "characters"}
          autoCorrect="off"
          spellCheck={false}
          pattern={`${characters === "digits" ? "[0-9]" : "[0-9A-Z]"}{${length}}`}
          value={code}
          aria-invalid={wrong || undefined}
          aria-describedby={described || undefined}
          onChange={(event) => write(event.target.value, clean(event.target.value.slice(0, event.target.selectionStart ?? undefined), characters).length)}
          onFocus={(event) => { setFocused(true); setGlides(undefined); stand(code.length); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          {...{ onKeyDown, onBeforeInput, onPaste, onClick }}
        />
        <span className="otp-cells font-body-large font-numeric" dir="ltr" aria-hidden="true">
          {/* First, so the characters lie on top of the drops. */}
          <Gather {...{ length, wrong }} words={last.words} id={madeId} onFit={onFit} />
          {Array.from({ length }, (_, index) => (
            <Fragment key={index}>
              {group && index > 0 && index % group === 0 && <Icon name="minus" size="small" className="otp-line" />}
              {cell(index)}
            </Fragment>
          ))}
          <Caret index={Math.min(place[0], length - 1)} shown={focused && phase === "apart" && !many && code[place[0]] === undefined && place[0] < length} glides={glides} />
        </span>
        {/* Only drawn. Below, the same words are there for a screen reader. */}
        <span className="otp-in-place" aria-hidden="true">
          {tag(undefined, "otp-tag")}
          <span className="otp-ruler">{tag()}</span>
        </span>
      </div>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      <Message id={`${id}-message`} {...last} elsewhere={inPlace}>
        {/* The message reads the words aloud. This one is only seen, and describes the field. */}
        <div className="otp-below" aria-hidden="true" data-waits={goesDown || undefined}>{tag(`${id}-message`)}</div>
      </Message>
    </div>
  );
}
