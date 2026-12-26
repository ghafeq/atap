import type { Metadata } from "next";
import { DetailsForm } from "./details-form.tsx";

const title = "A few more details";

export const metadata: Metadata = { title };

export default function Page() {
  return <DetailsForm title={title} />;
}
