"use client";

import { useRouter } from "next/navigation";
import { questionPages } from "@/state/rules.ts";
import type { PageId } from "@/state/types.ts";

/** Opens a question page, from a step or an Edit button. */
export function useOpenQuestion(): (page: PageId) => void {
  const router = useRouter();
  return (page) => {
    const target = questionPages.find((question) => question.page === page);
    if (target) router.push(target.path);
  };
}
