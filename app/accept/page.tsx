import type { Metadata } from "next";
import { PlaceholderPage } from "../placeholder-page.tsx";

const title = "Accept your quote";

export const metadata: Metadata = { title };

export default function Page() {
  return <PlaceholderPage title={title} />;
}
