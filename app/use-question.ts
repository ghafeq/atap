"use client";

import { useRouter } from "next/navigation";
import type { AnswerFields } from "@/patterns/answer-fields.ts";
import type { SummaryError } from "@/patterns/error-summary.tsx";
import type { QuestionPageProps } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { pageAfter, pageBefore } from "@/state/rules.ts";
import type { PageId, Path } from "@/state/types.ts";
import { useAnswerForm } from "./use-answer-form.ts";

interface Form {
  errors: readonly SummaryError[];
  save(): boolean;
}

/** Connects a question page to the state and the router: its errors, Back and Continue. Give the forms in page order. */
export function useQuestionPage(path: Path, forms: readonly Form[]): Pick<QuestionPageProps, "errors" | "onBack" | "onContinue"> {
  const { state } = useAtap();
  const router = useRouter();
  const before = pageBefore(path);

  return {
    errors: forms.flatMap(({ errors }) => errors),
    onBack: before ? () => router.push(before) : undefined,
    onContinue() {
      // From the last form to the first, so the first wrong field of the page gets the focus in the end.
      const saved = [...forms].reverse().map((form) => form.save());
      if (saved.every(Boolean)) router.push(pageAfter(state, path));
    },
  };
}

interface Question<P extends PageId> {
  fields: AnswerFields<P>;
  pageProps: ReturnType<typeof useQuestionPage>;
}

/** For a page with one group of answers. */
export function useQuestion<P extends PageId>(page: P, path: Path): Question<P> {
  const { errors, save, ...fields } = useAnswerForm(page);
  return { fields, pageProps: useQuestionPage(path, [{ errors, save }]) };
}
