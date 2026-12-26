"use client";

import { useRouter } from "next/navigation";
import { questionPages } from "@/state/rules.ts";
import type { PageId } from "@/state/types.ts";

/** Opens the page with these answers, from an Edit button. For the second group of a page, it goes on to that group. */
export function useOpenQuestion(): (page: PageId) => void {
  const router = useRouter();
  return (page) => {
    const target = questionPages.find((question) => question.page === page);
    if (!target) return;
    const isFirst = questionPages.find(({ path }) => path === target.path) === target;
    router.push(isFirst ? target.path : `${target.path}#${page}`);
  };
}
