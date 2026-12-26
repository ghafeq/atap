"use client";

import { type RefObject, useEffect, useRef } from "react";

/** The reset button of a form changes our inputs without telling React. `place` is any element of ours inside the form. */
export function useFormReset(place: RefObject<HTMLElement | null>, onReset: () => void) {
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const form = place.current?.closest("form");
    const reset = () => latest.current();
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [place]);
}
