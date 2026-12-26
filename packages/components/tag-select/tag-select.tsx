"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "../icon/icon.tsx";
import { ListPicker } from "../select/list-picker.tsx";
import { useFormReset } from "../shared/use-form-reset.ts";
import { StatusTag } from "../status-tag/status-tag.tsx";
import { TagFace, type TagSize, type TagStatus } from "../status-tag/tag-face.tsx";
import "../shared/bare.css";
import "../shared/press.css";
import "../shared/tag-shape.css";
import "../shared/turn.css";
import "../shared/visually-hidden.css";
import "./tag-select.css";

export interface TagOption<V extends string = string> {
  value: V;
  /** One or two words, such as "Approved". */
  label: string;
  /** Default: `neutral`. */
  status?: TagStatus;
  /** A second line in the list. */
  hint?: string;
  disabled?: boolean;
}

type Work =
  | { loading?: undefined; loadingLabel?: undefined }
  | {
      /** The new tag is being saved. Presses do nothing, and the focus stays. */
      loading: boolean;
      /** Such as "Saving". The tag shows it, and it is announced. */
      loadingLabel: string;
    };

export type TagSelectProps<V extends string = string> = Work & {
  /** What the tag is about, such as "Status of Broken window". Nobody sees it, but screen readers read it. */
  label: string;
  options: readonly TagOption<V>[];
  /** The chosen value, if you keep it yourself. `null`: nothing is chosen yet. */
  value?: V | null;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** The name in the form. */
  name?: string;
  /** Shown while nothing is chosen. Default: "Choose". */
  placeholder?: string;
  /** Default: `medium`. The part that reacts is as high as a medium control in every size. */
  size?: TagSize;
  disabled?: boolean;
  id?: string;
  /** To place it. Never to change its look. */
  className?: string;
};

/** A tag that opens a list of tags to change to. Guide: tag-select.md */
export function TagSelect<V extends string>({
  label, options, value, defaultValue, onValueChange, name, placeholder = "Choose", size, disabled, loading, loadingLabel, id: ownId, className,
}: TagSelectProps<V>) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const button = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState<V | null>(defaultValue ?? null);
  const now = value === undefined ? own : value;
  useFormReset(button, () => setOwn(defaultValue ?? null));
  // After saving, the result is announced. At the start there is nothing to say.
  const [worked, setWorked] = useState(false);
  if (loading && !worked) setWorked(true);

  const option = options.find((item) => item.value === now);
  const words = option?.label ?? placeholder;
  return (
    <>
      <ListPicker
        {...{ id, label, options, words, button, disabled }}
        busy={loading}
        chosen={now === null ? [] : [now]}
        onChoose={(next) => { setOwn(next.value); onValueChange?.(next.value); }}
        face={{
          className: `bare tag-target tag-select press-row${className ? ` ${className}` : ""}`,
          content: (
            <TagFace
              className="press-part"
              size={size}
              status={option?.status}
              loading={loading || undefined}
              end={<Icon name="expand" size={size === "large" ? "medium" : "small"} className="tag-select-chevron turn" />}
            >
              {loading ? loadingLabel : words}
            </TagFace>
          ),
        }}
        draw={({ value: here, label: text }) => <StatusTag status={options.find((item) => item.value === here)?.status}>{text}</StatusTag>}
      />
      {loading !== undefined && <span role="status" className="visually-hidden">{loading ? loadingLabel : worked ? words : ""}</span>}
      {name && <input type="hidden" name={name} value={now ?? ""} disabled={disabled} />}
    </>
  );
}
