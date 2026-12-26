"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { flushSync } from "react-dom";
import { focusField } from "@/patterns/focus-field.ts";
import type { QuestionPageProps } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { pageAfter, pageBefore, questionPages } from "@/state/rules.ts";
import type { FieldError, PageDrafts, PageId } from "@/state/types.ts";

type FieldResult =
  | { status: "danger"; statusLabel: string }
  | { status: undefined; statusLabel: undefined };

interface Question<P extends PageId> {
  /** What the form shows. */
  draft: PageDrafts[P];
  /** Saves the typing, and clears the error of each changed field. */
  edit(change: Partial<PageDrafts[P]>): void;
  /** For the `status` and `statusLabel` of a kit field. */
  resultOf(field: FieldError<P>["field"]): FieldResult;
  pageProps: Pick<QuestionPageProps, "page" | "errors" | "onBack" | "onSelectStep" | "onContinue">;
}

/** Connects a question page to the state and the router. Give each field its name in the draft as `id`. */
export function useQuestion<P extends PageId>(page: P): Question<P> {
  const { state, draftOf, actions } = useAtap();
  const router = useRouter();
  const [errors, setErrors] = useState<readonly FieldError<P>[]>([]);
  const draft = draftOf(page);
  const before = pageBefore(page);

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
    pageProps: {
      page,
      errors: errors.map(({ field, message }) => ({ field: String(field), message })),
      onBack: before ? () => router.push(before) : undefined,
      onSelectStep(step) {
        const target = questionPages.find((question) => question.page === step);
        if (target) router.push(target.path);
      },
      onContinue() {
        const result = actions.savePage(page);
        if (result === "blocked") return;
        // On the page before the focus moves, so a screen reader reads the field together with its error.
        flushSync(() => setErrors(result));
        const first = result[0];
        if (first) focusField(String(first.field));
        else router.push(pageAfter(state, page));
      },
    },
  };
}
