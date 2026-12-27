import { type ReactNode, useId } from "react";

export interface CutOutProps {
  /** The filled drawing, in the colour of the text around it. */
  shape: ReactNode;
  /** The lines to cut out of it. */
  hole: ReactNode;
  className?: string;
}

/**
 * A filled shape with its inner lines cut out, for inside an `svg` of 24 by 24 with the class `icon`.
 * The lines are holes, so the colour behind shows through and it works on every colour.
 */
export function CutOut({ shape, hole, className }: CutOutProps) {
  const id = useId();
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" stroke="none" />
        <g fill="none" stroke="black">{hole}</g>
      </mask>
      <g className={className} fill="currentColor" mask={`url(#${id})`}>{shape}</g>
    </>
  );
}
