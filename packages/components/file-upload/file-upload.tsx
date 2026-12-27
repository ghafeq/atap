"use client";

import "../shared/bare.css";
import "../shared/field-words.css";
import { type DragEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../icon/icon.tsx";
import { Message, useResult } from "../text-input/message.tsx";
import "../text-input/text-input.css";
import "../shared/visually-hidden.css";
import { checkFiles, readDrop } from "./check.ts";
import { FileRow } from "./file-row.tsx";
import type { FileUploadProps } from "./file-upload.types.ts";
import { LABELS, ONE } from "./labels.ts";
import { useRows } from "./use-rows.ts";
import "./file-upload.css";

export type { FileUploadProps, UploadFile } from "./file-upload.types.ts";

const hasFiles = (data: DataTransfer | null) => Boolean(data?.types.includes("Files"));

/** Beside the area, the browser would open the file and leave the page. Everything that people typed would be gone. */
function useSafeDrop() {
  useEffect(() => {
    const stop = (event: globalThis.DragEvent) => {
      if (event.defaultPrevented || !hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", stop);
    window.addEventListener("drop", stop);
    return () => {
      window.removeEventListener("dragover", stop);
      window.removeEventListener("drop", stop);
    };
  }, []);
}

/** A field for files. It checks and shows them. Your product uploads them. Guide: file-upload.md */
export function FileUpload({
  label, hint, files, onAdd, onRemove, onRetry, multiple = false, maxFiles = Infinity, accept, maxSize,
  required, disabled, status, statusLabel, labels: own, id: ownId, className,
}: FileUploadProps) {
  const madeId = useId();
  const id = ownId ?? madeId;
  const labels = { ...LABELS, ...(multiple ? {} : ONE), ...own };
  const root = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState("");
  const { rows, said, drop } = useRows(files, labels);
  useSafeDrop();

  // What was just refused is the newest news.
  const words = refused || (status && statusLabel) || undefined;
  const result = words ? (refused ? "danger" : status) : undefined;
  const message = useResult({ words, status: result });

  const add = (chosen: File[], folders = new Set<File>()) => {
    if (chosen.length === 0) return;
    // A single file takes the place of the old one, so there is always room for one.
    const room = multiple ? Math.max(maxFiles - files.length, 0) : 1;
    const { added, rejected } = checkFiles(chosen, folders, { accept, maxSize, room });
    setRefused(rejected.length ? labels.rejected(rejected, { maxSize, maxFiles: multiple ? maxFiles : 1 }) : "");
    if (added.length) onAdd(added);
  };

  // The button that people pressed is gone. The focus goes to the next file, or back to the area.
  const removed = useRef<{ id: string; index: number }>(undefined);
  useLayoutEffect(() => {
    const gone = removed.current;
    if (!gone || files.some((file) => file.id === gone.id)) return;
    removed.current = undefined;
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("[inert]")) return;
    const buttons = root.current?.querySelectorAll<HTMLElement>(".file-upload-item:not([inert]) .file-upload-remove");
    const next = buttons?.[Math.min(gone.index, buttons.length - 1)] ?? root.current?.querySelector<HTMLElement>(".file-upload-input");
    next?.focus();
  }, [files]);

  const onDrag = (event: DragEvent) => {
    if (disabled || !hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setOver(true);
  };

  return (
    <div ref={root} className={`file-upload font-body${className ? ` ${className}` : ""}`}>
      <label id={`${id}-label`} className="field-label fw-medium" htmlFor={id}>
        {label}
        {required && <span className="field-required" aria-hidden="true"> *</span>}
      </label>
      <label
        className="file-upload-area"
        data-over={over || undefined}
        data-status={result}
        data-disabled={disabled || undefined}
        onDragEnter={onDrag}
        onDragOver={onDrag}
        onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOver(false)}
        onDrop={(event) => {
          setOver(false);
          if (disabled || !hasFiles(event.dataTransfer)) return;
          event.preventDefault();
          const { files: dropped, folders } = readDrop(event.dataTransfer);
          add(dropped, folders);
        }}
      >
        <input
          {...{ id, accept, multiple, disabled }}
          type="file"
          className="file-upload-input visually-hidden"
          // We empty the input each time, so the browser cannot know that there are files.
          required={required && files.length === 0}
          aria-labelledby={`${id}-label ${id}-choose`}
          aria-describedby={[hint && `${id}-hint`, words && `${id}-message`].filter(Boolean).join(" ") || undefined}
          aria-invalid={result === "danger" || undefined}
          onChange={(event) => {
            const chosen = [...(event.target.files ?? [])];
            // So that the same file can be chosen again after it was removed.
            event.target.value = "";
            add(chosen);
          }}
        />
        <span className="file-upload-icon"><Icon name="upload" /></span>
        <span className="file-upload-instruction">
          <span id={`${id}-choose`} className="file-upload-choose">
            <span className="file-upload-link font-link fw-medium">{labels.choose}</span>
            <span className="file-upload-drop"> {labels.drop}</span>
          </span>
          <span className="file-upload-over fw-medium" aria-hidden="true">{labels.over}</span>
        </span>
        {hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
      </label>
      <Message id={`${id}-message`} {...message} />
      {rows.length > 0 && (
        <ul className="bare file-upload-list" role="list" aria-label={labels.list}>
          {rows.map((row) => (
            <FileRow
              key={row.file.id}
              {...row}
              {...{ labels, disabled }}
              onRemove={() => {
                removed.current = { id: row.file.id, index: files.findIndex((file) => file.id === row.file.id) };
                setRefused("");
                onRemove(row.file.id);
              }}
              onRetry={onRetry && (() => onRetry(row.file.id))}
              onGone={() => drop(row.file.id)}
            />
          ))}
        </ul>
      )}
      <span role="status" className="visually-hidden">{said.calm}</span>
      <span role="alert" className="visually-hidden">{said.urgent}</span>
    </div>
  );
}
