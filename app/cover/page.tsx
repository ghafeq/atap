import type { Metadata } from "next";
import { CoverForm } from "./cover-form.tsx";

const title = "What do you want to cover?";

export const metadata: Metadata = { title };

export default function Page() {
  return <CoverForm title={title} />;
}
