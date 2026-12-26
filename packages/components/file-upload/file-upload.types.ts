import type { Status } from "../shared/status.ts";
import type { Labels } from "./labels.ts";

/** One file in the list. Your product uploads it, and keeps this up to date. */
export type UploadFile = {
  /** Stays the same while the file is in the list. */
  id: string;
  name: string;
  /** In bytes. */
  size: number;
} & (
  | {
      status: "uploading";
      /** From 0 to 1. Only real progress. Leave it out if nobody knows it. */
      progress?: number;
      statusLabel?: undefined;
    }
  | {
      status: "success";
      /** Instead of the size, such as "Checked". */
      statusLabel?: string;
      progress?: undefined;
    }
  | {
      /** `danger`: it was not uploaded. `warning`: it was, but people should look again. */
      status: Exclude<Status, "success">;
      /** What happened and what to do, such as "The connection was lost. Try again." Announced. */
      statusLabel: string;
      progress?: undefined;
    }
);

type Result =
  | { status?: undefined; statusLabel?: undefined }
  | {
      /** About the whole field, such as after people press Send. */
      status: Status | undefined;
      /** What is wrong and what to do, such as "Add a photo of the damage". Announced. */
      statusLabel: string | undefined;
    };

export type FileUploadProps = Result & {
  /** Always visible: what the files are, such as "Photos of the damage". */
  label: string;
  /** Which files work, such as "PNG or JPG, up to 10 MB". Always say it if there is a limit. */
  hint?: string;
  /** All files that people see. */
  files: readonly UploadFile[];
  /** New files that passed the checks below. Add them to `files`, and start the upload. */
  onAdd: (files: File[]) => void;
  /** Take it out of `files`. If it is still uploading, stop that too. */
  onRemove: (id: string) => void;
  /** Adds a Retry button to files with `danger`. */
  onRetry?: (id: string) => void;
  /** More than one file. Without it, a new file takes the place of the old one. Default: false. */
  multiple?: boolean;
  /** Only with `multiple`: the most files in the list. */
  maxFiles?: number;
  /** As in HTML: ".pdf,image/*". */
  accept?: string;
  /** The largest file, in bytes. */
  maxSize?: number;
  required?: boolean;
  disabled?: boolean;
  /** Our words, for another language. */
  labels?: Partial<Labels>;
  /** Goes to the input. */
  id?: string;
  /** To place the field. Never to change its look. */
  className?: string;
};
