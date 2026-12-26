import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import icons from "../../../icon/icons.json";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button, type ButtonShape, type ButtonSize, type ButtonVariant } from "../../button/button.tsx";
import { IconButton, type StandaloneIcon } from "../../button/icon-button.tsx";
import { LinkButton } from "../../button/link-button.tsx";
import type { IconName } from "../../icon/icon.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import type { Status } from "../../shared/status.ts";
import "./button-example.css";

/** For all three. Only a Button can be `danger`. */
const QUIET = ["primary", "secondary", "tertiary", "ghost", "subtle", "outline", "inherit", "shimmer"] as const satisfies readonly ButtonVariant[];
const VARIANTS = [...QUIET, "danger"] as const satisfies readonly ButtonVariant[];
const SIZES = ["small", "medium", "large"] as const satisfies readonly ButtonSize[];
const SHAPES = ["default", "pill"] as const satisfies readonly ButtonShape[];
const ICONS = Object.values(icons).flatMap((group) => Object.keys(group)) as IconName[];
const STANDALONE: StandaloneIcon[] = ["close", "search", "back", "more", "plus", "minus", "favourite", "rating", "bookmark", "previous-month", "next-month", "calendar", "show", "hide", "copy", "clear"];
const KINDS = ["Button", "IconButton", "LinkButton"] as const;

const STATUSES = ["success", "warning", "danger"] as const satisfies readonly Status[];
interface Settings {
  kind: (typeof KINDS)[number];
  variant: ButtonVariant;
  size: ButtonSize;
  shape: ButtonShape;
  label: string;
  leadingIcon: IconName | "";
  trailingIcon: IconName | "";
  icon: StandaloneIcon;
  loading: boolean;
  loadingLabel: string;
  status: Status | "";
  statusLabel: string;
  disabled: boolean;
  pressed: "" | "off" | "on";
  fullWidthOnPhone: boolean;
}
const START: Settings = {
  kind: "Button", variant: "primary", size: "medium", shape: "default", label: "Save changes", leadingIcon: "", trailingIcon: "",
  icon: "favourite", loading: false, loadingLabel: "", status: "", statusLabel: "", disabled: false, pressed: "", fullWidthOnPhone: false,
};

/** Only what differs from the defaults, as a developer would write it. */
function codeFor(s: Settings) {
  const props = [
    s.kind === "LinkButton" && 'href="/plans"',
    s.variant !== "secondary" && `variant="${s.variant}"`,
    s.size !== "medium" && `size="${s.size}"`,
    s.shape !== "default" && `shape="${s.shape}"`,
    s.kind === "IconButton" && `icon="${s.icon}"`,
    s.kind === "IconButton" && `aria-label=${JSON.stringify(s.label)}`,
    s.kind !== "IconButton" && s.leadingIcon && `leadingIcon="${s.leadingIcon}"`,
    s.kind !== "IconButton" && s.trailingIcon && `trailingIcon="${s.trailingIcon}"`,
    s.kind !== "LinkButton" && s.loading && "loading",
    s.kind !== "LinkButton" && s.loading && s.loadingLabel && `loadingLabel=${JSON.stringify(s.loadingLabel)}`,
    s.kind !== "LinkButton" && s.status && `status="${s.status}"`,
    s.kind !== "LinkButton" && s.status && s.statusLabel && `statusLabel=${JSON.stringify(s.statusLabel)}`,
    s.kind !== "LinkButton" && s.disabled && "disabled",
    s.kind !== "LinkButton" && s.variant === "ghost" && s.pressed && `pressed={${s.pressed === "on"}}`,
    s.kind !== "IconButton" && s.fullWidthOnPhone && "fullWidthOnPhone",
  ].filter(Boolean);
  const open = [`<${s.kind}`, ...props].join(props.length > 3 ? "\n  " : " ");
  const end = props.length > 3 ? "\n" : "";
  return s.kind === "IconButton" ? `${open}${end || " "}/>` : `${open}${end}>${end && "\n  "}${s.label}${end && "\n"}</${s.kind}>`;
}

function Preview({ s, onPress }: { s: Settings; onPress: () => void }) {
  const work = { loading: s.loading, loadingLabel: s.loadingLabel || undefined, status: s.status || undefined, statusLabel: s.statusLabel || undefined, disabled: s.disabled, shape: s.shape, onClick: onPress };
  const words = {
    leadingIcon: s.leadingIcon || undefined, trailingIcon: s.trailingIcon || undefined, fullWidthOnPhone: s.fullWidthOnPhone,
  };
  const pressed = s.pressed ? s.pressed === "on" : undefined;
  if (s.kind === "LinkButton") {
    return <LinkButton href="#link" variant={s.variant === "danger" ? undefined : s.variant} size={s.size} shape={s.shape} {...words}>{s.label}</LinkButton>;
  }
  if (s.kind === "IconButton") {
    const shared = { ...work, size: s.size, icon: s.icon, "aria-label": s.label };
    return s.variant === "ghost"
      ? <IconButton {...shared} variant="ghost" pressed={pressed} />
      : <IconButton {...shared} variant={s.variant === "danger" ? undefined : s.variant} />;
  }
  return s.variant === "ghost"
    ? <Button {...work} {...words} size={s.size} variant="ghost" pressed={pressed}>{s.label}</Button>
    : <Button {...work} {...words} size={s.size} variant={s.variant}>{s.label}</Button>;
}

function Playground() {
  const [s, setSettings] = useState(START);
  const [presses, setPresses] = useState(0);
  const set = (change: Partial<Settings>) => setSettings((old) => {
    const next = { ...old, ...change };
    return next.kind !== "Button" && next.variant === "danger" ? { ...next, variant: "secondary" } : next;
  });
  const link = s.kind === "LinkButton";
  const iconOnly = s.kind === "IconButton";
  const press = () => {
    setPresses((n) => n + 1);
    if (s.variant === "ghost" && s.pressed) set({ pressed: s.pressed === "on" ? "off" : "on" });
  };
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage" id="stage"><Preview s={s} onPress={press} /></div>
        <pre className="code font-code"><code>{codeFor(s)}</code></pre>
        <p className="quiet font-body-small font-numeric" id="presses">Presses that counted: {presses}</p>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Component" value={s.kind} options={KINDS} onChange={(kind) => set({ kind })} />
        <Choice label="Variant" value={s.variant} options={s.kind === "Button" ? VARIANTS : QUIET} onChange={(variant) => set({ variant })} />
        <Choice label="Size" value={s.size} options={SIZES} onChange={(size) => set({ size })} />
        <Choice label="Shape" value={s.shape} options={SHAPES} onChange={(shape) => set({ shape })} />
        <Words label={iconOnly ? "Name (aria-label)" : "Words"} value={s.label} onChange={(label) => set({ label })} />
        {iconOnly ? (
          <Choice label="Icon" value={s.icon} options={STANDALONE} onChange={(icon) => set({ icon })} />
        ) : (
          <>
            <Choice label="Leading icon" value={s.leadingIcon} options={ICONS} none="None" onChange={(leadingIcon) => set({ leadingIcon })} />
            <Choice label="Trailing icon" value={s.trailingIcon} options={ICONS} none="None" onChange={(trailingIcon) => set({ trailingIcon })} />
          </>
        )}
        {!link && <Words label="Loading words" value={s.loadingLabel} onChange={(loadingLabel) => set({ loadingLabel })} />}
        {!link && <Choice label="Status" value={s.status} options={STATUSES} none="None" onChange={(status) => set({ status })} />}
        {!link && <Words label="Status words" value={s.statusLabel} onChange={(statusLabel) => set({ statusLabel })} />}
        {!link && (
          <Choice label="Stays on (ghost only)" value={s.pressed} options={["off", "on"]} none="Not a switch" disabled={s.variant !== "ghost"} onChange={(pressed) => set({ pressed })} />
        )}
        <div className="switches">
          {!link && <Switch label="Loading" on={s.loading} onChange={(loading) => set({ loading })} />}
          {!link && <Switch label="Disabled" on={s.disabled} onChange={(disabled) => set({ disabled })} />}
          {!iconOnly && <Switch label="Full width on a phone" on={s.fullWidthOnPhone} onChange={(fullWidthOnPhone) => set({ fullWidthOnPhone })} />}
        </div>
      </form>
    </div>
  );
}

type Cell = [name: string, button: ReactNode, look?: "look-hover" | "look-active" | "look-focus"];
interface ReviewRow {
  /** Such as A1, so that people can point to it. */
  id: string;
  name: string;
  cells: Cell[];
}

/** Every row has the same columns. The first row names them. */
function Review({ label, rows }: { label: string; rows: ReviewRow[] }) {
  return (
    <div className="scroll" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead>
          <tr><td />{rows[0]?.cells.map(([name]) => <th key={name} scope="col" className="fw-medium">{name}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, cells }) => (
            <tr key={id}>
              <th scope="row" className="fw-medium">{id} {name}</th>
              {cells.map(([column, button, look]) => <td key={column} className={look}>{button}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const buttonStates = VARIANTS.map((variant, i): ReviewRow => ({
  id: `A${i + 1}`,
  name: variant,
  cells: [
    ["Rest", <Button variant={variant}>Save</Button>],
    ["Hover", <Button variant={variant}>Save</Button>, "look-hover"],
    ["Pressed", <Button variant={variant}>Save</Button>, "look-active"],
    ["Focus", <Button variant={variant}>Save</Button>, "look-focus"],
    ["Disabled", <Button variant={variant} disabled>Save</Button>],
    ["Loading", <Button variant={variant} loading>Save</Button>],
    ["Loading, icon", <Button variant={variant} loading leadingIcon="upload">Save</Button>],
    ["Loading, words", <Button variant={variant} loading loadingLabel="Saving">Save</Button>],
    ["Success", <Button variant={variant} status="success" statusLabel="Saved">Save</Button>],
    ["Warning", <Button variant={variant} status="warning" statusLabel="Partly saved">Save</Button>],
    ["Danger", <Button variant={variant} status="danger" statusLabel="Not saved">Save</Button>],
  ],
}));

const buttonSizes = VARIANTS.map((variant, i): ReviewRow => ({
  id: `A${i + 1}`,
  name: variant,
  cells: [
    ["Small", <Button variant={variant} size="small">Save</Button>],
    ["Medium", <Button variant={variant}>Save</Button>],
    ["Large", <Button variant={variant} size="large">Save</Button>],
    ["Leading icon", <Button variant={variant} leadingIcon="upload">Upload</Button>],
    ["Trailing icon", <Button variant={variant} trailingIcon="next">Next</Button>],
    ["Both icons", <Button variant={variant} leadingIcon="filter" trailingIcon="expand">Filter</Button>],
  ],
}));

const iconButtons = QUIET.map((variant, i): ReviewRow => {
  const shared = { variant, icon: "close", "aria-label": `Close, ${variant}` } as const;
  return {
    id: `B${i + 1}`,
    name: variant,
    cells: [
      ["Small", <IconButton {...shared} size="small" />],
      ["Medium", <IconButton {...shared} />],
      ["Large", <IconButton {...shared} size="large" />],
      ["Hover", <IconButton {...shared} />, "look-hover"],
      ["Pressed", <IconButton {...shared} />, "look-active"],
      ["Focus", <IconButton {...shared} />, "look-focus"],
      ["Disabled", <IconButton {...shared} disabled />],
      ["Loading", <IconButton {...shared} loading />],
      ["Success", <IconButton {...shared} status="success" />],
      ["Warning", <IconButton {...shared} status="warning" />],
      ["Danger", <IconButton {...shared} status="danger" />],
    ],
  };
});

const linkButtons = QUIET.map((variant, i): ReviewRow => ({
  id: `C${i + 1}`,
  name: variant,
  cells: [
    ["Small", <LinkButton href="#plans" variant={variant} size="small">See plans</LinkButton>],
    ["Medium", <LinkButton href="#plans" variant={variant}>See plans</LinkButton>],
    ["Large", <LinkButton href="#plans" variant={variant} size="large">See plans</LinkButton>],
    ["Leading icon", <LinkButton href="#plans" variant={variant} leadingIcon="back">Plans</LinkButton>],
    ["Trailing icon", <LinkButton href="#plans" variant={variant} trailingIcon="next">Plans</LinkButton>],
    ["Hover", <LinkButton href="#plans" variant={variant}>See plans</LinkButton>, "look-hover"],
    ["Pressed", <LinkButton href="#plans" variant={variant}>See plans</LinkButton>, "look-active"],
    ["Focus", <LinkButton href="#plans" variant={variant}>See plans</LinkButton>, "look-focus"],
  ],
}));

const switchCells = (button: (state: { pressed: boolean; disabled?: boolean }) => ReactNode): Cell[] => [
  ["Off", button({ pressed: false })],
  ["On", button({ pressed: true })],
  ["On, hover", button({ pressed: true }), "look-hover"],
  ["On, pressed", button({ pressed: true }), "look-active"],
  ["On, focus", button({ pressed: true }), "look-focus"],
  ["On, disabled", button({ pressed: true, disabled: true })],
];
const switches: ReviewRow[] = [
  { id: "D1", name: "words", cells: switchCells((state) => <Button variant="ghost" leadingIcon="filter" {...state}>My policies</Button>) },
  { id: "D2", name: "icon", cells: switchCells((state) => <IconButton variant="ghost" icon="search" aria-label="Search" {...state} />) },
  { id: "D3", name: "filled icon", cells: switchCells((state) => <IconButton variant="ghost" icon="favourite" aria-label="Favourite" {...state} />) },
];

function PressSample() {
  const [slow, setSlow] = useState(false);
  const [liked, setLiked] = useState(false);
  return (
    <Stack id="press" data-slow={slow || undefined}>
      <Row><Switch label="Slow motion" on={slow} onChange={setSlow} /></Row>
      <Row gap="medium">
        <Button variant="primary">Save changes</Button>
        <Button>Cancel</Button>
        <Button variant="tertiary" leadingIcon="upload">Upload</Button>
        <Button variant="danger" size="large">Delete policy</Button>
        <IconButton variant="ghost" icon="favourite" aria-label="Favourite" pressed={liked} onClick={() => setLiked(!liked)} />
        <IconButton variant="subtle" icon="close" aria-label="Close" />
        <LinkButton href="#press" variant="ghost" trailingIcon="next">See plans</LinkButton>
      </Row>
    </Stack>
  );
}

function Sample() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack>
          <h1 className="font-heading-xlarge">Button</h1>
          <PageSettings />
          <Playground />
        </Stack>
        <Section title="A. Button: states" note="Does something on this page. Hover, pressed and focus are drawn, so you can see them side by side.">
          <Review label="Button states" rows={buttonStates} />
        </Section>
        <Section title="A. Button: sizes and icons" note="Medium is the default. Sizes grow on touch and on narrow windows.">
          <Review label="Button sizes and icons" rows={buttonSizes} />
        </Section>
        <Section title="B. IconButton" note="Square, with no words. It always has a name. There is no danger version.">
          <Review label="IconButton" rows={iconButtons} />
          <Row gap="medium" id="standalone">
            <span className="fw-medium">B5 icons allowed</span>
            {STANDALONE.map((icon) => <IconButton key={icon} icon={icon} aria-label={icon} />)}
          </Row>
        </Section>
        <Section title="C. LinkButton" note="Goes to another page. It has no loading, disabled or danger version.">
          <Review label="LinkButton" rows={linkButtons} />
        </Section>
        <Section title="D. Buttons that stay on" note="Ghost only. A favourite, rating or bookmark is filled. All others get a fill and an edge.">
          <Review label="Buttons that stay on" rows={switches} />
        </Section>
        <Section title="E. Width" note="Long words wrap, and the icon stays on the first line. Full width works only on a phone, so make the window narrow to see it.">
          <Stack>
            <p className="quiet">E1 long words</p>
            <div className="narrow">
              <Button leadingIcon="download" id="long">Download the full policy document with all appendices</Button>
            </div>
            <p className="quiet">E2 short words, never narrower than 64px</p>
            <Button>OK</Button>
            <p className="quiet">E3 full width on a phone</p>
            <Button variant="primary" size="large" fullWidthOnPhone>Continue</Button>
          </Stack>
        </Section>
        <Section title="F. Press" note="Press and hold, then let go. Slow motion plays it five times slower.">
          <PressSample />
        </Section>
        <Section title="G. Shape: pill" note="Default follows the brand. Pill has round ends in every brand. Long words keep the same corners.">
          <Stack id="shape">
            {SIZES.map((size) => (
              <Row key={size} gap="medium">
                {VARIANTS.map((variant) => <Button key={variant} shape="pill" {...{ size, variant }}>Save changes</Button>)}
                <Button shape="pill" size={size} leadingIcon="upload">Upload</Button>
                <IconButton shape="pill" size={size} icon="close" aria-label="Close" />
                <LinkButton shape="pill" size={size} href="#shape" trailingIcon="next">See plans</LinkButton>
              </Row>
            ))}
            <div className="narrow"><Button shape="pill" variant="primary" leadingIcon="download">Download the full policy document with all appendices</Button></div>
          </Stack>
        </Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
