import type { Metadata } from "next";
import { PlaceholderPage } from "../placeholder-page.tsx";

const title = "A few more details";

export const metadata: Metadata = { title };

export default function Page() {
  return <PlaceholderPage title={title} />;
}
