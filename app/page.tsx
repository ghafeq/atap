import type { Metadata } from "next";
import { ActivityForm } from "./activity-form.tsx";

const title = "What does your business do?";

// The template of a layout skips the page beside it, so this title is written in full.
export const metadata: Metadata = { title: { absolute: `${title} | Atap` } };

export default function Page() {
  return <ActivityForm title={title} />;
}
