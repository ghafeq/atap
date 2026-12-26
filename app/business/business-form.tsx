"use client";

import { BusinessFields } from "@/patterns/business-fields.tsx";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useQuestion } from "../use-question.ts";

export function BusinessForm({ title }: { title: string }) {
  const { fields, pageProps } = useQuestion("business", "/business");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="We use these details for your quote and your policy."
    >
      <BusinessFields {...fields} />
    </QuestionPage>
  );
}
