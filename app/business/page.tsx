import type { Metadata } from "next";
import { BusinessForm } from "./business-form.tsx";

const title = "Where is your business?";

export const metadata: Metadata = { title };

export default function Page() {
  return <BusinessForm title={title} />;
}
