import groups from "../../icon/icons.json";
import "../../icon/styles.css";

type Groups = typeof groups;
/** Our own names. What each one means is in packages/icon/tokens.md. */
export type IconName = { [G in keyof Groups]: keyof Groups[G] }[keyof Groups];

interface Drawing {
  mirror?: boolean;
  fill?: boolean;
}
const drawings: Record<IconName, Drawing> = Object.assign({}, ...Object.values(groups));

/** True for the few icons that may be filled while they are on. */
export const canFill = (name: IconName) => drawings[name].fill === true;

export interface IconProps {
  name: IconName;
  /** Default: `medium`. */
  size?: "small" | "medium" | "large";
  /** Only for the icons that may be filled, and only while they are on. */
  filled?: boolean;
  className?: string;
}

/** A drawing only. The words beside it, or the name of the button, say what it means. */
export function Icon({ name, size = "medium", filled = false, className }: IconProps) {
  const classes = [
    "icon",
    size !== "medium" && `icon-${size}`,
    drawings[name].mirror && "icon-mirror",
    filled && canFill(name) && "icon-filled",
    className,
  ];
  return (
    <svg className={classes.filter(Boolean).join(" ")} viewBox="0 0 24 24" aria-hidden="true">
      <use href={`/icons.svg#icon-${name}`} />
    </svg>
  );
}
