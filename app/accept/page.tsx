import type { Metadata } from "next";
import { AcceptQuote } from "./accept-quote.tsx";

const title = "Accept your quote";

export const metadata: Metadata = { title };

export default function Page() {
  return <AcceptQuote title={title} />;
}
