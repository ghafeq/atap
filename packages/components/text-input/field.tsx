"use client";

import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import { Picker } from "../select/picker.tsx";
import { ClearButton } from "./clear-button.tsx";
import { FieldFrame, type FrameProps } from "./field-frame.tsx";
import type { FieldBase, TextProps } from "./text-input.types.ts";
import "../shared/bare.css";

/* All our one-line fields that people type in. For use inside this folder only. */

type FieldProps = FieldBase & TextProps & Pick<FrameProps, "status" | "statusLabel" | "loading" | "loadingLabel" | "start" | "end" | "below" | "describedBy" | "look"> & {
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  /** At the same place as the text: the part of a mask that is still open, or the moving digits of a number. */
  ghost?: ReactNode;
};

export function Field({
  label, labelPosition, hint, size, leadingIcon, prefix, suffix, clearLabel, characters, monospaced, selectBefore, selectAfter,
  status, statusLabel, loading, loadingLabel, className, id: ownId, placeholder, required, disabled, readOnly,
  start, end, ghost, below, describedBy, look, ...rest
}: FieldProps) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const font = monospaced ? "font-code" : "font-body";
  const small = size === "small";
  return (
    <FieldFrame
      {...{ id, label, labelPosition, hint, size, leadingIcon, prefix, suffix, characters, monospaced, status, statusLabel, loading, loadingLabel, className, required, below, describedBy, look }}
      group={Boolean(selectBefore || selectAfter)}
      start={<>{selectBefore && <Picker {...selectBefore} at="start" small={small} readOnly={readOnly} disabled={disabled || selectBefore.disabled} />}{start}</>}
      end={
        <>
          {clearLabel && !disabled && !readOnly && <ClearButton label={clearLabel} size={size} />}
          {end}
          {selectAfter && <Picker {...selectAfter} at="end" small={small} readOnly={readOnly} disabled={disabled || selectAfter.disabled} />}
        </>
      }
    >
      {({ described, invalid }) => (
        <>
          {ghost && <span className={`text-input-ghost ${font}`} aria-hidden="true">{ghost}</span>}
          <input
            {...rest}
            {...{ id, required, disabled, readOnly }}
            className={`bare ${font}`}
            // The clear button shows only when the placeholder does not, so there always is one.
            placeholder={placeholder ?? " "}
            aria-invalid={invalid || undefined}
            aria-describedby={described}
          />
        </>
      )}
    </FieldFrame>
  );
}
