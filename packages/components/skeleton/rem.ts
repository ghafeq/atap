/** Pixels at the normal text size, written as rem, so a placeholder grows with the person's text. */
export const rem = (size: number | string | undefined) => (typeof size === "number" ? `${size / 16}rem` : size);
