import type { Metadata } from "next";
import { PlaceholderPage } from "../placeholder-page.tsx";

const title = "Payment";

export const metadata: Metadata = { title };

export default function Page() {
  return <PlaceholderPage title={title} />;
}
