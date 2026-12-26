import type { FieldError, PageDrafts, PageId } from "@/state/types.ts";

type FieldResult =
  | { status: "danger"; statusLabel: string }
  | { status: undefined; statusLabel: undefined };

/** What the fields of a question need. The question pages and the edit drawer both give it, from `useAnswerForm`. */
export interface AnswerFields<P extends PageId> {
  /** What the form shows. */
  draft: PageDrafts[P];
  /** Saves the typing, and clears the error of each changed field. */
  edit(change: Partial<PageDrafts[P]>): void;
  /** For the `status` and `statusLabel` of a kit field. */
  resultOf(field: FieldError<P>["field"]): FieldResult;
}
