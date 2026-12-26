export interface Rejected {
  file: File;
  reason: "type" | "size" | "count" | "folder";
}

interface Limits {
  accept?: string;
  maxSize?: number;
  /** How many more files fit. */
  room: number;
}

/** As the browser reads `accept`. It checks files that people choose, but not the ones they drop. */
export function fitsAccept({ name, type }: { name: string; type: string }, accept = "") {
  const rules = accept.toLowerCase().split(",").map((rule) => rule.trim()).filter(Boolean);
  if (rules.length === 0) return true;
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.toLowerCase().endsWith(rule);
    // The browser does not know every type. Then the server decides.
    return !type || (rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule);
  });
}

export function checkFiles(files: File[], folders: Set<File>, { accept, maxSize = Infinity, room }: Limits) {
  const added: File[] = [];
  const rejected: Rejected[] = [];
  for (const file of files) {
    const reason = folders.has(file) ? "folder"
      : !fitsAccept(file, accept) ? "type"
      : file.size > maxSize ? "size"
      : added.length >= room ? "count"
      : undefined;
    if (reason) rejected.push({ file, reason });
    else added.push(file);
  }
  return { added, rejected };
}

/** A dropped folder looks like a file, but it cannot be read. */
export function readDrop(data: DataTransfer) {
  const files = [...data.files];
  const entries = [...(data.items ?? [])].filter((item) => item.kind === "file").map((item) => item.webkitGetAsEntry?.());
  return { files, folders: new Set(files.filter((_, index) => entries[index]?.isDirectory)) };
}
