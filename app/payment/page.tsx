import type { Metadata } from "next";
import { PaymentForm } from "./payment-form.tsx";

const title = "Payment";

export const metadata: Metadata = { title };

export default function Page() {
  return <PaymentForm title={title} />;
}
