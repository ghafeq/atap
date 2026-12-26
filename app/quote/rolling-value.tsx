import { useEffect, useState } from "react";
import { Roll } from "../../packages/motion/components/roll.tsx";

interface RollingValueProps {
  value: number;
  /** The number before this one. It shows for a moment and then rolls. Null: nothing moves. */
  from: number | null;
  format: (value: number) => string;
}

/** A number that rolls from the old value when it arrives. */
export function RollingValue({ value, from, format }: RollingValueProps) {
  const [shown, setShown] = useState(from ?? value);
  useEffect(() => setShown(value), [value]);
  return <Roll variant="digits" value={format(shown)} direction={from !== null && from > value ? "down" : "up"} />;
}
