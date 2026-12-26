import { type ReactNode, useEffect, useRef } from "react";
import { IconButton } from "../button/icon-button.tsx";

/* The parts of Dialog and Drawer. Their looks are in dialog.css. Not for use outside our components. */

interface WordsProps {
  id: string;
  mark?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Leave it out for no close button. */
  close?: { label: string; onPress: () => void } | undefined;
}

export function Header({ id, mark, title, description, close }: WordsProps) {
  return (
    <div className="dialog-header font-heading-medium">
      <div className="dialog-words">
        {mark}
        <h2 id={`${id}-title`} className="dialog-title font-heading-medium">{title}</h2>
        {description && <p id={`${id}-description`} className="dialog-description font-body">{description}</p>}
      </div>
      {close && <span className="dialog-close"><IconButton icon="close" aria-label={close.label} variant="subtle" onClick={close.onPress} /></span>}
    </div>
  );
}

/** Scrolls if it does not fit. Then a line shows where more is hidden, and the keyboard can scroll it. */
export function Body({ children }: { children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const measure = () => {
    const self = body.current;
    if (!self) return;
    const hides = self.scrollHeight - self.clientHeight;
    self.toggleAttribute("data-more-before", hides > 1 && self.scrollTop > 1);
    self.toggleAttribute("data-more-after", hides > 1 && self.scrollTop < hides - 1);
    if (hides > 1) self.tabIndex = 0;
    else self.removeAttribute("tabindex");
  };
  useEffect(() => {
    measure();
    if (!body.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(body.current);
    observer.observe(body.current.firstElementChild!);
    return () => observer.disconnect();
  }, []);
  return <div ref={body} className="dialog-body" onScroll={measure}><div className="dialog-content">{children}</div></div>;
}

export const isShown = (node: ReactNode) => node != null && node !== false;
