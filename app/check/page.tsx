import type { Metadata } from "next";
import { CheckAnswers } from "./check-answers.tsx";

const title = "Check your answers";

export const metadata: Metadata = { title };

export default function Page() {
  return <CheckAnswers title={title} />;
}
