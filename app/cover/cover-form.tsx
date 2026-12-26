"use client";

import { CoverFields } from "@/patterns/cover-fields.tsx";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useQuestion } from "../use-question.ts";

export function CoverForm({ title }: { title: string }) {
  const { fields, pageProps } = useQuestion("cover", "/cover");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="Choose what you need. You see the price before you buy."
    >
      <CoverFields {...fields} />
    </QuestionPage>
  );
}
