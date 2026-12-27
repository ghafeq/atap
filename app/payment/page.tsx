import type { Metadata } from "next";
import { PaymentForm } from "./payment-form.tsx";

const title = "Pay your first month";

export const metadata: Metadata = { title };

export default function Page() {
  return <PaymentForm title={title} />;
}
