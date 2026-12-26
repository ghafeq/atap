"use client";

import type { MouseEvent } from "react";
import { IconButton } from "../button/icon-button.tsx";
import { type FieldSize, inField } from "./in-field.ts";

/** Empties the field as if the person did it, so `onChange` runs with or without `value`. */
function clear(event: MouseEvent<HTMLButtonElement>) {
  const input = event.currentTarget.closest(".text-input-box")?.querySelector("input");
  if (!input) return;
  // The button goes away with the text, so the focus moves first.
  input.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

export const ClearButton = ({ label, size }: { label: string; size?: FieldSize }) => (
  <IconButton {...inField(size, "text-input-clear")} icon="clear" aria-label={label} onClick={clear} />
);
