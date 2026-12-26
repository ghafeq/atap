import "../shared/status.css";
import { type ReactNode, useId } from "react";
import "../../icon/styles.css";
import type { Status } from "../shared/status.ts";
import "../shared/draw.css";
import "../shared/swap.css";
import "./loader.css";

export type LoaderSize = "small" | "medium" | "large";

interface Drawing {
  shape: ReactNode;
  hole: ReactNode;
}

/** The `success`, `warning` and `error` icons, filled, with their inner lines cut out. */
const DRAWINGS: Record<Status, Drawing> = {
  success: {
    shape: <circle cx="12" cy="12" r="10" />,
    hole: <path className="draw" d="M8 12l2.5 2.5L16 9" pathLength="1" />,
  },
  warning: {
    shape: <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />,
    hole: <path d="M12 9v4M12 17h.01" />,
  },
  danger: {
    shape: <path d="M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z" />,
    hole: <path d="M12 8v4M12 16h.01" />,
  },
};

interface LoaderMarkProps {
  size?: LoaderSize;
  /** The work ended. Success: the ring closes and fills. Warning and danger: it gives way to a filled shape. */
  status?: Status;
}

/**
 * The turning circle alone, in the colour of the text around it. For use inside other components,
 * such as Button. It takes its size and its line from the icon classes, so it always matches the icons.
 * The inner lines are holes, so the colour behind shows through and the mark works on every colour.
 * The ring is an `svg` of its own, because the browser turns a whole one smoothly, also when the page is busy.
 */
export function LoaderMark({ size = "medium", status }: LoaderMarkProps) {
  const id = useId();
  const { shape, hole } = DRAWINGS[status ?? "success"];
  return (
    <span className={`icon${size === "medium" ? "" : ` icon-${size}`} loader-mark status-colors`} data-status={status} aria-hidden="true">
      <svg className="loader-ring swap" viewBox="0 0 24 24">
        <circle className="loader-track" cx="12" cy="12" r="10" />
        <circle className="loader-arc" cx="12" cy="12" r="10" pathLength="100" />
      </svg>
      <svg className="loader-result swap" viewBox="0 0 24 24">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" stroke="none" />
          <g stroke="black">{hole}</g>
        </mask>
        <g className="loader-shape" mask={`url(#${id})`}>{shape}</g>
      </svg>
    </span>
  );
}
