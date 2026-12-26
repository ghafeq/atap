"use client";

import { DetailsFields } from "@/patterns/details-fields.tsx";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useQuestion } from "../use-question.ts";

export function DetailsForm({ title }: { title: string }) {
  const { fields, pageProps } = useQuestion("details");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="Your price depends on these answers."
    >
      <DetailsFields {...fields} />
    </QuestionPage>
  );
}
