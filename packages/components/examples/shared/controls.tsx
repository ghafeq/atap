import { type ReactNode, useEffect, useState } from "react";
import "../../../color/tokens.css";
import "../../../typography/styles.css";
import "../../../spacing/tokens.css";
import "../../../sizing/tokens.css";
import "../../../shape/tokens.css";
import "../../../border/tokens.css";
import "../../../elevation/tokens.css";
import "../../../motion/tokens.css";
import "../../../layout/tokens.css";
import berry from "../../../color/examples/brands/berry.css?url";
import lime from "../../../color/examples/brands/lime.css?url";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Select } from "../../select/select.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { ToggleSwitch } from "../../toggle-switch/toggle-switch.tsx";
import "./controls.css";

/* The page settings and controls that all samples share, made of our own components. Not for a product. */

const BRANDS: Record<string, string> = { Berry: berry, Lime: lime };

/** One of the values of a prop. A long list can be searched. */
export function Choice<T extends string>({ label, value, options, none, onChange, disabled }: {
  label: string; value: T; options: readonly T[]; none?: string; onChange: (value: T) => void; disabled?: boolean;
}) {
  const list = options.map((option) => ({ value: option, label: option as string }));
  return (
    <Select
      className="control"
      label={label}
      options={none === undefined ? list : [{ value: "" as T, label: none }, ...list]}
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      searchLabel={options.length > 10 ? `Search ${label.toLowerCase()}` : undefined}
    />
  );
}

export function Words({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <TextInput className="control" label={label} value={value} onChange={(event) => onChange(event.target.value)} />;
}

/** It works at once, so it is a ToggleSwitch and not a Checkbox. */
export function Switch({ label, on, onChange, disabled }: { label: string; on: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return <ToggleSwitch className="control" label={label} checked={on} disabled={disabled} onChange={onChange} />;
}

/** The page settings: theme, brand, direction and motion. */
export function PageSettings() {
  const [theme, setTheme] = useState("");
  const [brand, setBrand] = useState("");
  const [rtl, setRtl] = useState(false);
  const [still, setStill] = useState(false);
  useEffect(() => {
    const page = document.documentElement;
    if (theme) page.dataset.theme = theme.toLowerCase();
    else delete page.dataset.theme;
    page.dir = rtl ? "rtl" : "ltr";
    page.dataset.reducedMotion = String(still);
  }, [theme, rtl, still]);
  useEffect(() => {
    const href = BRANDS[brand];
    if (!href) return;
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
    document.head.append(link);
    return () => link.remove();
  }, [brand]);
  return (
    <Row gap="medium" className="page-settings">
      <Choice label="Theme" value={theme} options={["Light", "Dark"]} none="Device" onChange={setTheme} />
      <Choice label="Brand" value={brand} options={Object.keys(BRANDS)} none="Ours" onChange={setBrand} />
      <Switch label="Right to left" on={rtl} onChange={setRtl} />
      <Switch label="Reduced motion" on={still} onChange={setStill} />
    </Row>
  );
}

export function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <Stack as="section">
      <Stack gap="xsmall">
        <h2 className="font-heading-large">{title}</h2>
        <p className="quiet">{note}</p>
      </Stack>
      {children}
    </Stack>
  );
}
