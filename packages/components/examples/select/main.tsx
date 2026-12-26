import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { Select, type SelectOption, type SelectOptions } from "../../select/select.tsx";
import type { Status } from "../../shared/status.ts";
import { MaskedInput } from "../../text-input/masked-input.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./select.css";

const COVER = [
  { value: "basic", label: "Basic" },
  { value: "plus", label: "Plus" },
  { value: "full", label: "Full cover" },
] as const satisfies readonly SelectOption[];
const COVER_HINTS: SelectOption[] = [
  { value: "basic", label: "Basic", hint: "Damage to other people" },
  { value: "plus", label: "Plus", hint: "Also theft, fire and glass" },
  { value: "full", label: "Full cover", hint: "Also damage to your own car" },
  { value: "classic", label: "Classic car", hint: "Not sold online", disabled: true },
];
const PLACES: SelectOptions = [
  { label: "Europe", options: ["Austria", "Belgium", "France", "Germany", "Netherlands", "Spain"].map((label) => ({ value: label, label })) },
  { label: "Asia", options: ["Japan", "Malaysia", "Singapore", "Thailand"].map((label) => ({ value: label, label })) },
  { label: "Oceania", options: ["Australia", "New Zealand"].map((label) => ({ value: label, label })) },
];
const ACTIONS: SelectOption[] = [
  { value: "email", label: "By email", icon: "file" },
  { value: "call", label: "Call me", icon: "user" },
  { value: "date", label: "Plan a visit", icon: "calendar" },
];
const CURRENCIES: SelectOption[] = [
  { value: "usd", label: "US dollar", short: "USD" },
  { value: "eur", label: "Euro", short: "EUR" },
  { value: "gbp", label: "British pound", short: "GBP" },
  { value: "myr", label: "Malaysian ringgit", short: "MYR" },
];
const COUNTRIES: SelectOption[] = [
  { value: "us", label: "United States", hint: "+1", short: "+1" },
  { value: "nl", label: "Netherlands", hint: "+31", short: "+31" },
  { value: "my", label: "Malaysia", hint: "+60", short: "+60" },
];
const TIMES = ["30 minutes", "1 hour", "Until I change it"].map((label) => ({ value: label, label }));
const UNITS = ["km", "miles"].map((label) => ({ value: label, label }));
const SITES = ["https://", "http://"].map((label) => ({ value: label, label }));
const SIZES = ["small", "medium", "large"] as const;
const RESULT: Record<Status, string> = {
  success: "You have this cover from 1 January",
  warning: "This cover costs more for new drivers",
  danger: "Choose a cover to go on",
};

function Playground() {
  const [s, setS] = useState({ label: "Cover", hint: "You can change it later.", size: "medium" as (typeof SIZES)[number], status: "" as Status | "", list: "with hints", loading: false, required: true, disabled: false, overlap: false, icon: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage stage-field">
          <Select
            label={s.label} hint={s.hint || undefined} size={s.size} required={s.required} disabled={s.disabled}
            labelPosition={s.overlap ? "overlap" : undefined} leadingIcon={s.icon ? "locked" : undefined}
            options={s.list === "short" ? COVER : s.list === "in groups" ? PLACES : COVER_HINTS}
            status={s.status || undefined} statusLabel={s.status ? RESULT[s.status] : undefined} loading={s.loading} loadingLabel="Checking the price"
          />
        </div>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Options" value={s.list} options={["with hints", "short", "in groups"]} onChange={(list) => set({ list })} />
        <Choice label="Status" value={s.status} options={["success", "warning", "danger"]} none="None" onChange={(status) => set({ status })} />
        <Choice label="Size" value={s.size} options={SIZES} onChange={(size) => set({ size })} />
        <Words label="Label" value={s.label} onChange={(label) => set({ label })} />
        <Words label="Hint" value={s.hint} onChange={(hint) => set({ hint })} />
        <div className="switches">
          <Switch label="Checking" on={s.loading} onChange={(loading) => set({ loading })} />
          <Switch label="Icon" on={s.icon} onChange={(icon) => set({ icon })} />
          <Switch label="Required" on={s.required} onChange={(required) => set({ required })} />
          <Switch label="Disabled" on={s.disabled} onChange={(disabled) => set({ disabled })} />
          <Switch label="Overlapping label" on={s.overlap} onChange={(overlap) => set({ overlap })} />
        </div>
      </form>
    </div>
  );
}

const PHONES: Record<string, { mask: string; placeholder: string }> = {
  us: { mask: "(000) 000-0000", placeholder: "(___) ___-____" },
  nl: { mask: "0 0000 0000", placeholder: "_ ____ ____" },
  my: { mask: "00-000 0000", placeholder: "__-___ ____" },
};

/** The form of the number follows the country. */
function Phone() {
  const [country, setCountry] = useState("us");
  const form = PHONES[country] ?? { mask: "", placeholder: "" };
  return (
    <MaskedInput
      label="Phone" {...form} hint="The form of the number follows the country."
      selectBefore={{ label: "Country code", options: COUNTRIES, value: country, onValueChange: setCountry }}
    />
  );
}

const Cell = ({ id, children }: { id: string; children: ReactNode }) => <div id={id}><p className="quiet fw-medium">{id}</p>{children}</div>;
const money = { label: "Currency", options: CURRENCIES, defaultValue: "usd" };

const root = document.getElementById("root");
if (root) createRoot(root).render(
  <Container as="main" className="page">
    <Stack gap="section">
      <Stack>
        <h1 className="font-heading-xlarge">Select</h1>
        <PageSettings />
        <Playground />
      </Stack>
      <Section title="A. Inside a text field" note="Choose another value: the select flows to its new width, and the text beside it makes room.">
        <div className="cells">
          <Cell id="A1"><TextInput label="You send" inputMode="decimal" defaultValue="1,250" selectAfter={money} /></Cell>
          <Cell id="A2"><Phone /></Cell>
          <Cell id="A3"><TextInput label="Your status" leadingIcon="user" clearLabel="Clear the status" defaultValue="On the road" selectAfter={{ label: "Clear it after", options: TIMES, defaultValue: "1 hour" }} /></Cell>
          <Cell id="A4"><TextInput label="Website" type="url" defaultValue="example.com" selectBefore={{ label: "Protocol", options: SITES, defaultValue: "https://" }} /></Cell>
          <Cell id="A5"><TextInput label="Distance, on both sides" inputMode="decimal" defaultValue="12000" selectBefore={{ label: "How sure", options: [{ value: "about", label: "About" }, { value: "exact", label: "Exactly" }], defaultValue: "about" }} selectAfter={{ label: "Unit", options: UNITS, defaultValue: "km" }} /></Cell>
          <Cell id="A6"><TextInput label="With an error" inputMode="decimal" defaultValue="99999" selectAfter={money} status="danger" statusLabel="Enter an amount up to 50,000" /></Cell>
          <Cell id="A7"><TextInput label="Read-only" readOnly defaultValue="1,250" selectAfter={money} /></Cell>
          <Cell id="A8"><TextInput label="Disabled" disabled defaultValue="1,250" selectAfter={money} /></Cell>
          <Cell id="A9"><TextInput label="As wide as the answer" characters={6} inputMode="decimal" defaultValue="250" selectAfter={money} /></Cell>
        </div>
      </Section>
      <Section title="B. The list" note="Short, with a second line, with icons, and in groups. A long list scrolls. Try typing a letter.">
        <div className="cells">
          <Cell id="B1"><Select label="Short" options={COVER} defaultValue="plus" /></Cell>
          <Cell id="B2"><Select label="With hints, one is off" options={COVER_HINTS} /></Cell>
          <Cell id="B3"><Select label="With icons" options={ACTIONS} defaultValue="call" /></Cell>
          <Cell id="B4"><Select label="In groups" options={PLACES} placeholder="Choose a country" /></Cell>
        </div>
      </Section>
      <Section title="C. States" note="Hover and focus are live: use the pointer and Tab.">
        <div className="cells">
          <Cell id="C1"><Select label="Nothing chosen, required" required options={COVER} /></Cell>
          <Cell id="C2"><Select label="With an icon and a hint" leadingIcon="locked" hint="You can change it later." options={COVER} defaultValue="full" /></Cell>
          <Cell id="C3"><Select label="Checking" options={COVER} defaultValue="full" loading loadingLabel="Checking the price" /></Cell>
          <Cell id="C4"><Select label="Success" options={COVER} defaultValue="full" status="success" statusLabel={RESULT.success} /></Cell>
          <Cell id="C5"><Select label="Warning" options={COVER} defaultValue="full" status="warning" statusLabel={RESULT.warning} /></Cell>
          <Cell id="C6"><Select label="Danger" options={COVER} status="danger" statusLabel={RESULT.danger} /></Cell>
          <Cell id="C7"><Select label="Disabled" options={COVER} defaultValue="basic" disabled /></Cell>
          <Cell id="C8"><Select label="Overlapping label" labelPosition="overlap" size="large" options={COVER} defaultValue="basic" /></Cell>
        </div>
      </Section>
      <Section title="D. Sizes" note="As high as a button of the same size, alone and inside a field.">
        <div className="cells">
          {SIZES.map((size, i) => (
            <Cell key={size} id={`D${i + 1}`}>
              <div className="beside"><Select label={size} size={size} options={COVER} defaultValue="plus" /><Button size={size}>Go on</Button></div>
              <TextInput label={`${size}, inside`} size={size} defaultValue="250" selectBefore={money} />
            </Cell>
          ))}
        </div>
      </Section>
    </Stack>
  </Container>,
);
