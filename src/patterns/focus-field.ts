const controls = "input, select, textarea, button, a[href], [tabindex]";

/** Focuses the element with this id. If it is a group, it focuses the first control inside it. */
export function focusField(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;
  const control = element.matches(controls) ? element : element.querySelector<HTMLElement>(`:is(${controls}):not(:disabled)`);
  control?.focus();
}
