"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useAtap } from "@/state/provider.tsx";
import type { Path } from "@/state/types.ts";
import { LoadingPage } from "./loading-page.tsx";

/** A record, so the type check fails when an address is missing. */
const paths: Record<Path, true> = {
  "/": true, "/business": true, "/cover": true, "/details": true, "/check": true,
  "/quote": true, "/accept": true, "/payment": true, "/confirmation": true,
};
const isPath = (address: string): address is Path => Object.hasOwn(paths, address);

/** Shows a page only when it is open. Otherwise it goes to the next unfinished step. */
export function RouteGuard({ children }: { children: ReactNode }) {
  const { state, canOpen, nextStep } = useAtap();
  const address = usePathname();
  const router = useRouter();
  /** True from the first page that shows. After that, Back to / stays on /. */
  const [opened, setOpened] = useState(false);
  /** The last page that showed. `null`: none yet. */
  const shownAddress = useRef<string | null>(null);

  let view: "loading" | "moving" | "page";
  if (!isPath(address)) view = "page"; // The 404 page.
  else if (state.status === "loading") view = "loading";
  else if (!canOpen(address) || (!opened && address === "/" && nextStep !== "/")) view = "moving";
  else view = "page";

  // Twice in development: the second time it asks for the same address, or sets the same value.
  useEffect(() => {
    if (view === "moving") router.replace(nextStep);
    if (view === "page") setOpened(true);
  }, [view, nextStep, router]);

  // The first page that shows only leaves its address, so nothing takes the focus when the site opens.
  useEffect(() => {
    const before = shownAddress.current;
    if (view !== "page") {
      // The page with the focus is gone, so the next one takes it, also at the same address.
      if (before !== null) shownAddress.current = "";
      return;
    }
    if (before === address) return;
    if (before !== null) document.querySelector<HTMLElement>("#content h1")?.focus({ preventScroll: true });
    shownAddress.current = address;
  }, [view, address]);

  return view === "page" ? children : <LoadingPage />;
}
