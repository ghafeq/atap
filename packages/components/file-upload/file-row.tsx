"use client";

import "../shared/fold.css";
import "../shared/status.css";
import "../shared/swap.css";
import type { MouseEvent } from "react";
import { Button } from "../button/button.tsx";
import { IconButton } from "../button/icon-button.tsx";
import { Icon } from "../icon/icon.tsx";
import { LoaderMark } from "../loader/loader-mark.tsx";
import { ProgressBar } from "../progress-bar/progress-bar.tsx";
import { FlowWords } from "../shared/flow.tsx";
import type { Labels } from "./labels.ts";
import type { Row } from "./use-rows.ts";

interface FileRowProps extends Row {
  labels: Labels;
  disabled?: boolean;
  onRemove: () => void;
  onRetry?: () => void;
  /** It has left, so it can go. */
  onGone: () => void;
}

/** Keeps "4.1 MB" in this order, also from right to left. */
const isolate = (words: string) => `\u2068${words}\u2069`;

export function FileRow({ file, state, labels, disabled, onRemove, onRetry, onGone }: FileRowProps) {
  const { name, size, status, statusLabel, progress } = file;
  const uploading = status === "uploading";
  const known = uploading && progress !== undefined;
  const failed = status === "danger" && onRetry !== undefined;
  // The button folds away, so the focus goes on to the other one of this file.
  const retry = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.closest("li")?.querySelector<HTMLElement>(".file-upload-remove")?.focus();
    onRetry?.();
  };
  return (
    <li
      className="file-upload-item fold-item"
      data-state={state}
      inert={state === "leaves"}
      onAnimationEnd={(event) => event.animationName === "fold-close" && onGone()}
    >
      <div>
        <div className="file-upload-row">
          <Icon name="file" className="file-upload-file" />
          <div className="file-upload-words">
            <div className="file-upload-name fw-medium"><bdi>{name}</bdi></div>
            <div className={`file-upload-meta status-colors ${statusLabel ? "" : "font-body-small font-numeric"}`} data-status={statusLabel ? status : undefined}>
              <FlowWords words={statusLabel ?? isolate(labels.size(size))} />
            </div>
            <div className="file-upload-fold fold" data-open={uploading || undefined} data-after={status === "success" || undefined}>
              <div>
                {/* When it is done the bar fills up first, and then folds away. */}
                <ProgressBar aria-label={name} {...(uploading && !known ? { indeterminate: true } : { value: status === "success" ? 1 : progress ?? 0 })} />
              </div>
            </div>
            {onRetry && (
              <div className="file-upload-fold fold" data-open={failed || undefined}>
                <div><Button size="small" leadingIcon="retry" aria-label={`${labels.retry}: ${name}`} disabled={disabled} onClick={retry}>{labels.retry}</Button></div>
              </div>
            )}
          </div>
          <span className="file-upload-sign status-colors" data-status={uploading ? undefined : status}>
            <span className="file-upload-percent swap font-body-small font-numeric" data-off={!known || undefined} aria-hidden="true">
              {`${Math.floor(Math.min(Math.max(progress ?? 1, 0), 1) * 100)}%`}
            </span>
            <LoaderMark status={uploading ? undefined : status} />
          </span>
          <IconButton className="file-upload-remove" variant="subtle" icon="close" aria-label={labels.remove(name)} disabled={disabled} onClick={onRemove} />
        </div>
      </div>
    </li>
  );
}
