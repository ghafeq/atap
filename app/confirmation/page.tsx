import type { Metadata } from "next";
import { Confirmation } from "./confirmation.tsx";

const title = "Your demo policy is active";

export const metadata: Metadata = { title };

export default function Page() {
  return <Confirmation title={title} />;
}
