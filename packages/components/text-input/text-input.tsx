"use client";

import { CopyButton } from "./copy-button.tsx";
import { Field } from "./field.tsx";
import type { TextInputProps } from "./text-input.types.ts";

export type { TextInputProps, TextInputSize } from "./text-input.types.ts";

/** One line of text, with its label, hint and result. Guide: text-input.md */
export function TextInput({ type = "text", copyLabel, copiedLabel = "Copied", copyFailedLabel = "Press Ctrl or Cmd + C", ...rest }: TextInputProps) {
  const copies = copyLabel && rest.readOnly && !rest.disabled;
  return (
    <Field
      {...rest}
      type={type}
      end={copies ? <CopyButton label={copyLabel} done={copiedLabel} failed={copyFailedLabel} size={rest.size} /> : undefined}
    />
  );
}
