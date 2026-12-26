import type { ColumnKind } from "./table.types.ts";

/** The class for each kind of cell. */
export const FONTS: Record<ColumnKind, string | undefined> = { text: undefined, number: "font-numeric", date: "font-numeric", code: "font-code", status: undefined, action: undefined };
