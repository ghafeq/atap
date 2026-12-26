"use client";

import { usePathname, useRouter } from "next/navigation";
import { ProgressSteps } from "@kit/progress-steps/progress-steps.tsx";
import { useAtap } from "@/state/provider.tsx";
import type { Path } from "@/state/types.ts";

/** Each step opens its first address. The other ones belong to it. */
const steps: readonly { name: string; description: string; paths: readonly [Path, ...Path[]] }[] = [
  { name: "Activity", description: "Choose business activity", paths: ["/"] },
  { name: "Business", description: "Add business details", paths: ["/business"] },
  { name: "Cover", description: "Choose your cover", paths: ["/cover"] },
  { name: "Details", description: "Add trading details", paths: ["/details"] },
  { name: "Quote", description: "Check and accept", paths: ["/quote", "/check", "/accept"] },
  { name: "Payment", description: "Pay the first month", paths: ["/payment"] },
];

/** Where Alex is in the whole journey. It stays while the pages change, so a finished step can show that it is done. */
export function JourneySteps() {
  const { state, canOpen, nextStep } = useAtap();
  const address = usePathname();
  const router = useRouter();
  if (state.status === "loading") return null;

  const isOn = (path: string) => steps.findIndex(({ paths }) => (paths as readonly string[]).includes(path));
  if (address !== "/confirmation" && isOn(address) < 0) return null; // The 404 page.
  // The route guard is about to move Alex to the next step.
  const path = canOpen(address as Path) ? address : nextStep;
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
        disabled: state.purchase !== null || (current >= isOn("/quote") && state.quote !== null && paths[0] !== "/quote"),
      }))}
      current={current}
      onSelect={(index) => {
        const step = steps[index];
        if (step) router.push(step.paths[0]);
      }}
    />
  );
}
