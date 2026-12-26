import type { Rejected } from "./check.ts";

/** Everything that the field says by itself. */
export interface Labels {
  /** What people press. */
  choose: string;
  /** After it. Only with a mouse, because a phone has nothing to drop. */
  drop: string;
  /** While files are over the area. */
  over: string;
  /** The name of the list. */
  list: string;
  size: (bytes: number) => string;
  remove: (name: string) => string;
  retry: string;
  /** For a screen reader. */
  uploading: (names: string[]) => string;
  uploaded: (names: string[]) => string;
  rejected: (files: Rejected[], limits: { maxSize?: number; maxFiles: number }) => string;
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;

/** 2400000 is "2.4 MB". As phones and computers from Apple count, in steps of 1000. */
export function formatSize(bytes: number, locale?: string) {
  let value = bytes;
  let step = 0;
  while (value >= 999.5 && step < UNITS.length - 1) {
    value /= 1000;
    step++;
  }
  return new Intl.NumberFormat(locale, { style: "unit", unit: UNITS[step], unitDisplay: step ? "short" : "long", maximumFractionDigits: value < 10 ? 1 : 0 }).format(value);
}

const count = (names: string[]) => (names.length === 1 ? names[0] : `${names.length} files`);

export const LABELS: Labels = {
  choose: "Choose files",
  drop: "or drop them here",
  over: "Drop to add",
  list: "Files",
  size: (bytes) => formatSize(bytes, "en"),
  remove: (name) => `Remove ${name}`,
  retry: "Retry",
  uploading: (names) => `Uploading ${count(names)}`,
  uploaded: (names) => `${count(names)} uploaded`,
  rejected: (files, { maxSize = 0, maxFiles }) => {
    const why = {
      type: "wrong type",
      size: `larger than ${formatSize(maxSize, "en")}`,
      count: maxFiles === 1 ? "only one file fits" : `only ${maxFiles} files fit`,
      folder: "a folder, not a file",
    };
    const shown = files.slice(0, 3).map(({ file, reason }) => `${file.name} (${why[reason]})`);
    const more = files.length - shown.length;
    return `Not added: ${shown.join(", ")}${more ? ` and ${more} more` : ""}`;
  },
};

/** For a field that takes one file. */
export const ONE: Partial<Labels> = { choose: "Choose a file", drop: "or drop it here" };
