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
      {/* Here, because this page asks for a name, an address and an email. */}
      <p className="text-secondary">
        Your answers are saved only in this browser. To delete them, open Demo controls and press Start again.
      </p>
    </QuestionPage>
  );
}
