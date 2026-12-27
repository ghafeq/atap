import type { Metadata } from "next";
import { BusinessForm } from "./business-form.tsx";

const title = "Where can we find you?";

export const metadata: Metadata = { title };

export default function Page() {
  return <BusinessForm title={title} />;
}
