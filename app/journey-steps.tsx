"use client";

import { usePathname, useRouter } from "next/navigation";
import { ProgressSteps } from "@kit/progress-steps/progress-steps.tsx";
import { useAtap } from "@/state/provider.tsx";
import type { Path } from "@/state/types.ts";

/** Each step opens its first address. The other ones belong to it. */
const steps: readonly { name: string; description: string; paths: readonly [Path, ...Path[]] }[] = [
  { name: "Your business", description: "What you do and your size", paths: ["/"] },
  { name: "Location and contact", description: "Your address and email", paths: ["/business"] },
  { name: "Cover", description: "What you want to insure", paths: ["/cover"] },
  { name: "Quote", description: "Check answers and price", paths: ["/quote", "/check"] },
  { name: "Payment", description: "Pay the first month", paths: ["/payment"] },
];

/** Where Alex is in the whole journey. It stays while the pages change, so a finished step can show that it is done. */
export function JourneySteps() {
  const { state, canOpen, nextStep } = useAtap();
  const address = usePathname();
  const router = useRouter();
  // The steps are there from the first paint, or they would push the page down when the answers arrive.
  const isLoading = state.status === "loading";

  const isOn = (path: string) => steps.findIndex(({ paths }) => (paths as readonly string[]).includes(path));
  if (address !== "/confirmation" && isOn(address) < 0) return null; // The 404 page.
  // The route guard is about to move Alex to the next step.
  const path = isLoading || canOpen(address as Path) ? address : nextStep;
  const current = path === "/confirmation" ? steps.length : isOn(path);

  return (
    <ProgressSteps
      aria-label="Buy your policy"
      layout="side"
      className={current === steps.length ? "journey-steps-done" : undefined}
      // After the first quote, answers change in the drawer on /quote. After the purchase, nothing changes.
      steps={steps.map(({ name, description, paths }) => ({
        name,
        description,
        disabled: isLoading || state.purchase !== null || (current >= isOn("/quote") && state.quote !== null && paths[0] !== "/quote"),
      }))}
      current={current}
      finishedLabel="All done"
      finishedDescription={`${steps.length} of ${steps.length} steps`}
      onSelect={(index) => {
        const step = steps[index];
        if (step) router.push(step.paths[0]);
      }}
    />
  );
}
