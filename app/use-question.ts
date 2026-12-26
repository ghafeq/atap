"use client";

import { useRouter } from "next/navigation";
import type { AnswerFields } from "@/patterns/answer-fields.ts";
import type { QuestionPageProps } from "@/patterns/question-page.tsx";
import { useAtap } from "@/state/provider.tsx";
import { pageAfter, pageBefore } from "@/state/rules.ts";
import type { PageId } from "@/state/types.ts";
import { useAnswerForm } from "./use-answer-form.ts";
import { useOpenQuestion } from "./use-open-question.ts";

interface Question<P extends PageId> {
  fields: AnswerFields<P>;
  pageProps: Pick<QuestionPageProps, "page" | "errors" | "onBack" | "onSelectStep" | "onContinue">;
}

/** Connects a question page to the state and the router: its form, the steps, Back and Continue. */
export function useQuestion<P extends PageId>(page: P): Question<P> {
  const { state } = useAtap();
  const router = useRouter();
  const openQuestion = useOpenQuestion();
  const { errors, save, ...fields } = useAnswerForm(page);
  const before = pageBefore(page);

  return {
    fields,
    pageProps: {
      page,
      errors,
      onBack: before ? () => router.push(before) : undefined,
      onSelectStep: openQuestion,
      onContinue() {
        if (save()) router.push(pageAfter(state, page));
      },
    },
  };
}
