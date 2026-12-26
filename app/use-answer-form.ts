"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import type { AnswerFields } from "@/patterns/answer-fields.ts";
import type { SummaryError } from "@/patterns/error-summary.tsx";
import { focusField } from "@/patterns/focus-field.ts";
import { useAtap } from "@/state/provider.tsx";
import type { FieldError, PageDrafts, PageId } from "@/state/types.ts";

interface AnswerForm<P extends PageId> extends AnswerFields<P> {
  errors: readonly SummaryError[];
  /** True when the answers are saved. Otherwise the typing stays, and the first wrong field gets the focus. */
  save(): boolean;
}

/** What the last `save` found, and the draft it looked at. */
interface Checked<P extends PageId> {
  errors: readonly FieldError<P>[];
  draft: PageDrafts[P];
}

/** Connects the fields of one question to the state. Give each field its name in the draft as `id`. */
export function useAnswerForm<P extends PageId>(page: P): AnswerForm<P> {
  const { draftOf, actions } = useAtap();
  const draft = draftOf(page);
  const [checked, setChecked] = useState<Checked<P>>({ errors: [], draft });
  // Demo controls can change a field without `edit`. An error counts only for the value that was checked.
  const errors = checked.errors.filter(({ field }) => Object.is(draft[field], checked.draft[field]));

  return {
    draft,
    edit(change) {
      const drafts: Partial<PageDrafts> = {};
      drafts[page] = { ...draft, ...change };
      actions.editDraft(drafts);
      // For good, so an old error does not come back when the field gets its old value again.
      setChecked((last) => ({ ...last, errors: last.errors.filter(({ field }) => !(field in change)) }));
    },
    resultOf(field) {
      const error = errors.find((shown) => shown.field === field);
      return error
        ? { status: "danger", statusLabel: error.message }
        : { status: undefined, statusLabel: undefined };
    },
    errors: errors.map(({ field, message }) => ({ field: String(field), message })),
    save() {
      const result = actions.savePage(page);
      if (result === "blocked") return false;
      // On the page before the focus moves, so a screen reader reads the field together with its error.
      flushSync(() => setChecked({ errors: result, draft }));
      const first = result[0];
      if (first) focusField(String(first.field));
      return !first;
    },
  };
}
