import type { ComponentPropsWithRef } from "react";
import { Flow, FlowWords } from "../shared/flow.tsx";
import type { Status } from "../shared/status.ts";
import "../shared/visually-hidden.css";
import { LoaderMark, type LoaderSize } from "./loader-mark.tsx";

export type { Status } from "../shared/status.ts";
export type { LoaderSize } from "./loader-mark.tsx";

type Result =
  | { status?: undefined; statusLabel?: string }
  | {
      /** How the work ended. Leave it out while work is going on. */
      status: Status | undefined;
      /** The words then, such as "Policies loaded" or "Some policies are missing". */
      statusLabel: string;
    };

export type LoaderProps = Omit<ComponentPropsWithRef<"div">, "children" | "style"> &
  Result & {
    /** What is going on, such as "Loading your policies". */
    label: string;
    /** Only when the same words can already be seen next to it. Screen readers still get the label. */
    labelHidden?: boolean;
    /** Default: `large`. Use `medium` inside a control, and `small` in a small one. */
    size?: LoaderSize;
  };

/** Work is going on, and nobody knows how long it takes. It does not announce itself. Guide: loader.md */
export function Loader({ label, labelHidden = false, size = "large", status, statusLabel, className, ...rest }: LoaderProps) {
  const words = status && statusLabel ? statusLabel : label;
  return (
    <div {...rest} className={`loader font-body${className ? ` ${className}` : ""}`}>
      <LoaderMark size={size} status={status} />
      {labelHidden ? <span className="visually-hidden">{words}</span> : <Flow on={words}><FlowWords words={words} /></Flow>}
    </div>
  );
}
