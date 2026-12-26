"use client";

import { type ReactNode, useState } from "react";
import "../shared/visually-hidden.css";
import "./skeleton.css";

export type SkeletonGroupType = "sweep" | "breathe" | "still";

export interface SkeletonGroupProps {
  /** True until the content is ready. */
  loading: boolean;
  /** Announced. Say what is loading, such as "Loading your policies". Pass `null` if another group on the page says it. */
  label: string | null;
  /** The placeholders. */
  skeleton: ReactNode;
  /** The content. */
  children: ReactNode;
  /**
   * How the placeholders show that work is going on. Default: `sweep`, one soft band that crosses the group.
   * `breathe`: the group fades a little and comes back. `still`: nothing moves.
   */
  type?: SkeletonGroupType;
  /** The layout of the placeholders and of the content, so that both match. */
  className?: string;
}

/** Placeholders that fade into the content, all at once. Guide: skeleton.md */
export function SkeletonGroup({ loading, label, skeleton, children, type = "sweep", className }: SkeletonGroupProps) {
  // Content that was there from the start is old news, so it does not fade in.
  const [waited, setWaited] = useState(loading);
  if (loading && !waited) setWaited(true);
  const layer = (name: string) => `skeleton-group-${name}${className ? ` ${className}` : ""}`;
  return (
    <div className="skeleton-group" data-type={type}>
      {label !== null && <span role="status" className="visually-hidden">{loading ? label : ""}</span>}
      {!loading && <div className={layer("content")} data-arrives={waited || undefined}>{children}</div>}
      {waited && <div className={layer("placeholders")} data-leaves={!loading || undefined} inert={!loading}>{skeleton}</div>}
    </div>
  );
}
