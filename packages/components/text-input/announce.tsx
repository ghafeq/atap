"use client";

import { useEffect, useState } from "react";
import "../shared/visually-hidden.css";

/** Says a value once it has settled, so that five letters do not give five messages. Silent for the value it starts with. */
export function Announce({ words }: { words: string }) {
  const [said, setSaid] = useState({ words, text: "" });
  useEffect(() => {
    if (words === said.words) return;
    const timer = setTimeout(() => setSaid({ words, text: words }), 1000);
    return () => clearTimeout(timer);
  }, [words, said.words]);
  return <span role="status" className="visually-hidden">{said.text}</span>;
}
