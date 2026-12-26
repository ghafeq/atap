import type { ReactNode } from "react";
import type { Status } from "../shared/status.ts";
import "../shared/status.css";
import { Icon, type IconName } from "./icon.tsx";
import "./icon-text.css";

export interface IconTextProps {
  /** A small sign before the words. It is only a drawing, so the words must say it all. */
  icon: IconName;
  /** The colour of the sign. Without it, the sign is grey. */
  status?: Status;
  /** The words get the colour too. For a result, such as "Payment received". */
  strong?: boolean;
  children: ReactNode;
}

/** A sign and its words on one line, in a list or a fact. For a status that must stand out, use StatusTag. */
export function IconText({ icon, status, strong, children }: IconTextProps) {
  return (
    <span className="icon-text status-colors" data-status={status} data-strong={strong || undefined}>
      <Icon name={icon} size="small" />
      {children}
    </span>
  );
}
