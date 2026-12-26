"use client";

import { useState } from "react";
import type { Labels } from "./labels.ts";
import type { UploadFile } from "./file-upload.types.ts";

export interface Row {
  file: UploadFile;
  /** `there`: from the start, so it is no news. */
  state: "there" | "arrives" | "leaves";
}

/** The new files, and at their old places the ones that are on their way out. */
export function nextRows(rows: readonly Row[], files: readonly UploadFile[]): Row[] {
  const before = new Map(rows.map((row) => [row.file.id, row]));
  const now = new Set(files.map((file) => file.id));
  const next: Row[] = files.map((file) => {
    const old = before.get(file.id);
    return { file, state: !old ? "arrives" : old.state === "leaves" ? "there" : old.state };
  });
  rows.forEach((row, index) => {
    if (now.has(row.file.id)) return;
    const previous = rows[index - 1]?.file.id;
    next.splice(next.findIndex(({ file }) => file.id === previous) + 1, 0, { ...row, state: "leaves" });
  });
  return next;
}

/** What to say: only what has just changed, and never each step of the progress. */
function news(old: readonly UploadFile[], files: readonly UploadFile[], labels: Labels) {
  const before = new Map(old.map((file) => [file.id, file.status]));
  const changed = files.filter((file) => before.get(file.id) !== file.status);
  const names = (status: UploadFile["status"]) => changed.filter((file) => file.status === status).map((file) => file.name);
  const words = (status: UploadFile["status"]) => changed.filter((file) => file.status === status).map((file) => `${file.name}: ${file.statusLabel}`);
  const [started, done] = [names("uploading"), names("success")];
  return {
    changed: changed.length > 0,
    calm: [...(done.length ? [labels.uploaded(done)] : []), ...words("warning"), ...(started.length ? [labels.uploading(started)] : [])].join(". "),
    urgent: words("danger").join(". "),
  };
}

export function useRows(files: readonly UploadFile[], labels: Labels) {
  const [seen, setSeen] = useState(files);
  const [rows, setRows] = useState<Row[]>(() => files.map((file) => ({ file, state: "there" })));
  const [said, setSaid] = useState({ calm: "", urgent: "" });
  if (seen !== files) {
    setSeen(files);
    setRows(nextRows(rows, files));
    const { changed, ...words } = news(seen, files, labels);
    if (changed) setSaid(words);
  }
  return { rows, said, drop: (id: string) => setRows((all) => all.filter((row) => row.file.id !== id || row.state !== "leaves")) };
}
