import { type ReactNode, useId } from "react";
import "../../packages/icon/styles.css";
import "@kit/shared/fade.css";
import "@kit/shared/marker.css";
import "./policy-timeline.css";

/** Lucide drawings, filled, with their inner line cut out as in LoaderMark. */
const drawings = {
  covered: {
    shape: <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />,
    hole: <path d="m9 12 2 2 4-4" />,
  },
  payments: {
    shape: <><path d="M8 2v3M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /></>,
    hole: <path d="M2 9.5h20" />,
  },
  end: {
    shape: <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />,
    hole: null,
  },
} satisfies Record<string, { shape: ReactNode; hole: ReactNode }>;

function Mark({ name, now }: { name: keyof typeof drawings; now?: boolean }) {
  const id = useId();
  const { shape, hole } = drawings[name];
  return (
    <span className="marker policy-timeline-mark" data-tone={now ? "solid" : "soft"} aria-hidden="true">
      <svg className="icon icon-small icon-filled" viewBox="0 0 24 24">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" stroke="none" />
          <g fill="none" stroke="black">{hole}</g>
        </mask>
        <g mask={`url(#${id})`}>{shape}</g>
      </svg>
    </span>
  );
}

export interface Moment {
  /** Also chooses its icon. */
  id: keyof typeof drawings;
  title: string;
  detail: string;
  /** Where the policy is now. Only one moment. */
  now?: boolean;
}

/** The policy from its first to its last day, on one rail. Rules: docs/design-language/layout/page-layouts.md */
export function PolicyTimeline({ moments }: { moments: readonly Moment[] }) {
  return (
    <ol className="policy-timeline">
      {moments.map(({ id, title, detail, now }) => (
        <li key={id} aria-current={now ? "date" : undefined}>
          <Mark name={id} now={now} />
          <p className="font-body fw-medium">{title}</p>
          <p className="font-body text-secondary">{detail}</p>
        </li>
      ))}
    </ol>
  );
}
