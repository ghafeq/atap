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

/** Connects the fields of one question to the state. Give each field its name in the draft as `id`. */
export function useAnswerForm<P extends PageId>(page: P): AnswerForm<P> {
  const { draftOf, actions } = useAtap();
  const [errors, setErrors] = useState<readonly FieldError<P>[]>([]);
  const draft = draftOf(page);

  return {
    draft,
    edit(change) {
      const drafts: Partial<PageDrafts> = {};
      drafts[page] = { ...draft, ...change };
      actions.editDraft(drafts);
      setErrors((shown) => shown.filter(({ field }) => !(field in change)));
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
      flushSync(() => setErrors(result));
      const first = result[0];
      if (first) focusField(String(first.field));
      return !first;
    },
  };
}
