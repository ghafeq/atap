"use client";

import { useEffect, useState } from "react";
import { LoaderMark } from "../loader/loader-mark.tsx";
import "../shared/visually-hidden.css";

/** As people count: an emoji of one sign is one, and so is a new line. */
export const lengthOf = (text: string) => [...text].length;

export function countWords(left: number) {
  const count = Math.abs(left);
  return `${count} ${count === 1 ? "character" : "characters"} ${left < 0 ? "too many" : "left"}`;
}

/** How much room is left. Its digits do not move, because they change with every key. */
export function Count({ id, left, limit, words }: { id: string; left: number; limit: number; words: string }) {
  // A screen reader hears it after a pause in the typing, and only when it matters: the last fifth, or too many.
  const matters = left <= limit / 5;
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSaid(matters ? words : ""), 1000);
    return () => clearTimeout(timer);
  }, [matters, words]);
  return (
    <>
      <p id={id} className="text-area-count font-body-small font-numeric" data-over={left < 0 || undefined}>
        {left < 0 && <LoaderMark size="small" status="danger" />}
        {words}
      </p>
      <span role="status" className="visually-hidden">{said}</span>
    </>
  );
}
