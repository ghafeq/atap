import type { Metadata } from "next";
import { QuoteReview } from "./quote-review.tsx";

const title = "Your quote";

export const metadata: Metadata = { title };

export default function Page() {
  return <QuoteReview title={title} />;
}
