import { type RefObject, useEffect } from "react";

export interface ModalOptions {
  open: boolean;
  /** The element with `role="dialog"`. Give it `tabIndex={-1}`. */
  dialog: RefObject<HTMLElement | null>;
  /** Gets the focus when it opens. Default: the dialog itself. */
  focusFirst?: RefObject<HTMLElement | null>;
  /** Gets the focus back when it closes: the control that opened it. */
  returnTo: RefObject<HTMLElement | null>;
  /** Escape was pressed. The caller decides what happens. */
  onEscape: () => void;
}

/**
 * Makes `aria-modal="true"` true: only the dialog can be reached while it is
 * open. This is interaction, not motion. It never looks at a transition.
 *
 * Use it for one dialog at a time.
 */
export function useModal({
  open,
  dialog,
  focusFirst = dialog,
  returnTo,
  onEscape,
}: ModalOptions) {
  useEffect(() => {
    if (!open || !dialog.current) return;
    const opener = returnTo.current;
    const others = othersOnPage(dialog.current);
    for (const element of others) element.setAttribute("inert", "");
    const { style } = document.documentElement;
    const overflow = style.overflow;
    style.overflow = "hidden";
    focusFirst.current?.focus({ preventScroll: true });

    return () => {
      // First, because an inert element cannot take the focus.
      for (const element of others) element.removeAttribute("inert");
      style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
    // Refs are read when it opens. Only `open` starts or ends this.
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Something inside, such as an open menu or a text input, may have used it.
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onEscape]);
}

/**
 * Everything beside the dialog and beside its parents. Never a parent itself,
 * because `inert` on a parent would switch off the dialog too. What is already
 * inert is left out, so closing does not switch it back on.
 */
function othersOnPage(dialog: HTMLElement): Element[] {
  const others: Element[] = [];
  let element: Element = dialog;
  while (element.parentElement && element !== document.body) {
    for (const sibling of element.parentElement.children) {
      if (sibling !== element && !sibling.hasAttribute("inert")) others.push(sibling);
    }
    element = element.parentElement;
  }
  return others;
}
