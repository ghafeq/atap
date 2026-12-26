import { type StatusTagProps, TagFace } from "./tag-face.tsx";

export type { StatusTagProps, TagSize, TagStatus } from "./tag-face.tsx";

/** How something is going, in one or two words. It is not a button. Guide: status-tag.md */
export const StatusTag = (props: StatusTagProps) => (
  // Only a tag that can change while people watch is announced. A table full of them would never stop talking.
  <TagFace {...props} role={props.loading === undefined ? undefined : "status"} />
);
