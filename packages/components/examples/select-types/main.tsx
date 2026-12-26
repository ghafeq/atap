import { type FormEvent, type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { Listbox } from "../../listbox/listbox.tsx";
import { MultiSelect } from "../../multi-select/multi-select.tsx";
import { Select, type SelectOption, type SelectOptions } from "../../select/select.tsx";
import { PageSettings, Section } from "../shared/controls.tsx";
import "./select.css";

const named = (names: string[]) => names.map((label) => ({ value: label, label }));
const COUNTRIES: SelectOptions = [
  { label: "Africa", options: named(["Côte d’Ivoire", "Egypt", "Kenya", "Morocco", "South Africa"]) },
  { label: "Asia", options: named(["India", "Indonesia", "Japan", "Malaysia", "Singapore", "Thailand"]) },
  { label: "Europe", options: named(["Austria", "Belgium", "France", "Germany", "Netherlands", "Spain", "United Kingdom"]) },
  { label: "Oceania", options: named(["Australia", "New Zealand"]) },
];
const CURRENCIES: SelectOption[] = [
  { value: "aud", label: "Australian dollar", short: "AUD", hint: "AUD" },
  { value: "gbp", label: "British pound", short: "GBP", hint: "GBP" },
  { value: "eur", label: "Euro", short: "EUR", hint: "EUR" },
  { value: "jpy", label: "Japanese yen", short: "JPY", hint: "JPY" },
  { value: "myr", label: "Malaysian ringgit", short: "MYR", hint: "MYR" },
  { value: "sgd", label: "Singapore dollar", short: "SGD", hint: "SGD" },
  { value: "usd", label: "US dollar", short: "USD", hint: "USD" },
];
const RISKS: SelectOption[] = [
  { value: "third", label: "Damage to others", hint: "Always part of your cover", disabled: true },
  { value: "theft", label: "Theft" },
  { value: "fire", label: "Fire" },
  { value: "glass", label: "Glass" },
  { value: "storm", label: "Storm and hail" },
];
const LANGUAGES: SelectOptions = [
  { label: "European languages", options: named(["English", "French", "German", "Spanish"]) },
  { label: "Asian languages", options: named(["Hindi", "Japanese", "Malay", "Tamil"]) },
  { label: "Other languages", options: named(["Arabic", "Swahili"]) },
];
const COVER: SelectOption[] = [
  { value: "basic", label: "Basic", hint: "Damage to other people" },
  { value: "plus", label: "Plus", hint: "Also theft, fire and glass" },
  { value: "full", label: "Full cover", hint: "Also damage to your own car" },
  { value: "classic", label: "Classic car", hint: "Not sold online", disabled: true },
];
const SIZES = ["small", "medium", "large"] as const;

/** What a form would send. */
function Sent() {
  const [sent, setSent] = useState("");
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(new FormData(event.currentTarget).getAll("risk").join(", ") || "nothing");
  };
  return (
    <form onSubmit={send} style={{ display: "grid", gap: "var(--space-gap-medium)" }}>
      <MultiSelect label="In a form, one is fixed" name="risk" options={RISKS} defaultValue={["third", "theft"]} clearLabel="Clear the extras" />
      <div style={{ display: "flex", gap: "var(--space-gap-small)" }}><Button type="submit">Send</Button><Button type="reset" variant="ghost">Reset</Button></div>
      <p className="quiet" role="status">{sent && `Sent: ${sent}`}</p>
    </form>
  );
}

const Cell = ({ id, children }: { id: string; children: ReactNode }) => <div id={id}><p className="quiet fw-medium">{id}</p>{children}</div>;

const root = document.getElementById("root");
if (root) createRoot(root).render(
  <Container as="main" className="page">
    <Stack gap="section">
      <Stack>
        <h1 className="font-heading-xlarge">Select types</h1>
        <PageSettings />
      </Stack>
      <Section title="A. Multi select" note="The list stays open while you choose. Answers that do not fit are counted, so the field keeps its height.">
        <div className="cells">
          <Cell id="A1"><MultiSelect label="Countries you travel to" options={COUNTRIES} searchLabel="Search countries" clearLabel="Clear all countries" placeholder="Choose countries" defaultValue={["Japan", "Spain"]} /></Cell>
          <Cell id="A2"><MultiSelect label="Extra cover" hint="Choose as many as you like." options={RISKS.slice(1)} placeholder="Choose cover" clearLabel="Clear all cover" /></Cell>
          <Cell id="A3"><MultiSelect label="More than fits" options={COUNTRIES} searchLabel="Search countries" clearLabel="Clear all countries" defaultValue={["United Kingdom", "Netherlands", "South Africa", "New Zealand", "India"]} /></Cell>
          <Cell id="A4"><Sent /></Cell>
        </div>
      </Section>
      <Section title="B. Search in a select" note="Open it and type. Accents and capitals do not matter: “cote” finds Côte d’Ivoire.">
        <div className="cells">
          <Cell id="B1"><Select label="Country" options={COUNTRIES} searchLabel="Search countries" placeholder="Choose a country" /></Cell>
          <Cell id="B2"><Select label="Currency" options={CURRENCIES} searchLabel="Search currencies" defaultValue="eur" hint="The code works too, such as MYR." /></Cell>
        </div>
      </Section>
      <Section title="C. Listbox" note="Always open, for when people should see the options at once.">
        <div className="cells">
          <Cell id="C1"><Listbox label="Languages you speak" hint="Choose as many as you like." multiple options={LANGUAGES} defaultValue={["English", "Malay"]} /></Cell>
          <Cell id="C2"><Listbox label="Language of your letters" options={LANGUAGES} defaultValue="French" /></Cell>
          <Cell id="C3"><Listbox label="Cover" options={COVER} defaultValue="plus" /></Cell>
        </div>
      </Section>
      <Section title="D. States" note="Hover and focus are live: use the pointer and Tab.">
        <div className="cells">
          <Cell id="D1"><MultiSelect label="Danger" required options={RISKS.slice(1)} status="danger" statusLabel="Choose at least one" /></Cell>
          <Cell id="D2"><MultiSelect label="Checking" options={RISKS.slice(1)} defaultValue={["fire"]} loading loadingLabel="Checking the price" /></Cell>
          <Cell id="D3"><MultiSelect label="Success" options={RISKS.slice(1)} defaultValue={["fire"]} status="success" statusLabel="You can add these today" /></Cell>
          <Cell id="D4"><MultiSelect label="Disabled" options={RISKS.slice(1)} defaultValue={["fire", "glass"]} disabled /></Cell>
          <Cell id="D5"><Listbox label="Listbox, danger" required options={COVER} status="danger" statusLabel="Choose a cover to go on" /></Cell>
          <Cell id="D6"><Listbox label="Listbox, disabled" multiple options={COVER} defaultValue={["plus"]} disabled /></Cell>
        </div>
      </Section>
      <Section title="E. Sizes" note="As high as a button of the same size.">
        <div className="cells">
          {SIZES.map((size, i) => (
            <Cell key={size} id={`E${i + 1}`}><div className="beside"><MultiSelect label={size} size={size} options={RISKS.slice(1)} defaultValue={["fire"]} clearLabel="Clear all" /><Button size={size}>Go on</Button></div></Cell>
          ))}
        </div>
      </Section>
    </Stack>
  </Container>,
);
