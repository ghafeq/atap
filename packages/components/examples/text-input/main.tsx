import { type ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import type { IconName } from "../../icon/icon.tsx";
import type { Status } from "../../shared/status.ts";
import { MaskedInput } from "../../text-input/masked-input.tsx";
import { NumberInput } from "../../text-input/number-input.tsx";
import { PasswordInput, type PasswordRule } from "../../text-input/password-input.tsx";
import { TextInput, type TextInputProps, type TextInputSize } from "../../text-input/text-input.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./text-input.css";

const SIZES = ["small", "medium", "large"] as const satisfies readonly TextInputSize[];
const STATUSES = ["success", "warning", "danger"] as const satisfies readonly Status[];
const ICONS = ["search", "user", "calendar", "locked"] as const satisfies readonly IconName[];
const RESULT: Record<Status, string> = {
  success: "This email works",
  warning: "This looks like a work email. You may lose it when you change jobs.",
  danger: "Enter an email with an @, such as name@example.com",
};

function Playground() {
  const [s, setS] = useState({
    label: "Email", hint: "We send your policy here.", placeholder: "", prefix: "", suffix: "", icon: "" as IconName | "", size: "medium" as TextInputSize,
    status: "" as Status | "", loading: false, required: true, disabled: false, readOnly: false, clear: true, mono: false, overlap: false, copy: false, characters: "",
  });
  const [value, setValue] = useState("name@example.com");
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const count = Number(s.characters) > 0 ? Number(s.characters) : undefined;
  const props: TextInputProps = {
    label: s.label, hint: s.hint || undefined, placeholder: s.placeholder || undefined, prefix: s.prefix || undefined, suffix: s.suffix || undefined,
    leadingIcon: s.icon || undefined, size: s.size, required: s.required, disabled: s.disabled, readOnly: s.readOnly,
    labelPosition: s.overlap ? "overlap" : undefined, copyLabel: s.copy ? "Copy the email" : undefined, monospaced: s.mono, clearLabel: s.clear ? "Clear the email" : undefined, characters: count,
    status: s.status || undefined, statusLabel: s.status ? RESULT[s.status] : undefined, loading: s.loading, loadingLabel: "Checking the email",
  };
  const code = Object.entries(props)
    .filter(([key, v]) => v !== undefined && v !== false && !(key === "size" && v === "medium") && !(key === "loadingLabel" && !s.loading))
    .map(([key, v]) => (v === true ? key : typeof v === "string" ? `${key}=${JSON.stringify(v)}` : `${key}={${v}}`));
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage stage-field" id="stage"><TextInput {...props} value={value} onChange={(event) => setValue(event.target.value)} /></div>
        <pre className="code font-code"><code>{`<TextInput\n  ${code.join("\n  ")}\n/>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Status" value={s.status} options={STATUSES} none="None" onChange={(status) => set({ status })} />
        <Choice label="Size" value={s.size} options={SIZES} onChange={(size) => set({ size })} />
        <Choice label="Icon" value={s.icon} options={ICONS} none="None" onChange={(icon) => set({ icon })} />
        <Words label="Label" value={s.label} onChange={(label) => set({ label })} />
        <Words label="Hint" value={s.hint} onChange={(hint) => set({ hint })} />
        <Words label="Placeholder" value={s.placeholder} onChange={(placeholder) => set({ placeholder })} />
        <Words label="Prefix" value={s.prefix} onChange={(prefix) => set({ prefix })} />
        <Words label="Suffix" value={s.suffix} onChange={(suffix) => set({ suffix })} />
        <Words label="Characters" value={s.characters} onChange={(characters) => set({ characters })} />
        <div className="switches">
          <Switch label="Checking" on={s.loading} onChange={(loading) => set({ loading })} />
          <Switch label="Required" on={s.required} onChange={(required) => set({ required })} />
          <Switch label="Clear button" on={s.clear} onChange={(clear) => set({ clear })} />
          <Switch label="Monospaced" on={s.mono} onChange={(mono) => set({ mono })} />
          <Switch label="Overlapping label" on={s.overlap} onChange={(overlap) => set({ overlap })} />
          <Switch label="Copy button" on={s.copy} onChange={(copy) => set(copy ? { copy, readOnly: true } : { copy })} />
          <Switch label="Read-only" on={s.readOnly} onChange={(readOnly) => set({ readOnly })} />
          <Switch label="Disabled" on={s.disabled} onChange={(disabled) => set({ disabled })} />
        </div>
      </form>
    </div>
  );
}

/** A name is checked after a pause in the typing. "admin" is taken, and a short name gets a warning. */
function CheckSample() {
  const [name, setName] = useState("");
  const [result, setResult] = useState<{ status: Status; words: string }>();
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (!name) return;
    const pause = setTimeout(() => setChecking(true), 500);
    const answer = setTimeout(() => {
      setChecking(false);
      setResult(
        name.toLowerCase() === "admin" ? { status: "danger", words: "This name is taken. Try another one." }
        : name.length < 4 ? { status: "warning", words: "Free, but short names are easy to mix up" }
        : { status: "success", words: "This name is free" },
      );
    }, 1900);
    return () => { clearTimeout(pause); clearTimeout(answer); };
  }, [name]);
  return (
    <div className="narrow" id="check">
      <TextInput
        label="User name"
        hint="Try mia, admin and mia.lopez."
        autoComplete="off"
        spellCheck={false}
        value={name}
        onChange={(event) => { setName(event.target.value); setResult(undefined); setChecking(false); }}
        loading={checking}
        loadingLabel="Checking the name"
        status={result?.status}
        statusLabel={result?.words}
      />
      <Button variant="primary">Continue</Button>
    </div>
  );
}

const RULES: PasswordRule[] = [
  { label: "At least 12 characters", met: (text) => text.length >= 12 },
  { label: "At least 1 lowercase letter", met: (text) => /\p{Ll}/u.test(text) },
  { label: "At least 1 uppercase letter", met: (text) => /\p{Lu}/u.test(text) },
  { label: "At least 1 number", met: (text) => /\d/.test(text) },
  { label: "At least 1 special character", met: (text) => /[^\p{L}\d\s]/u.test(text) },
];

function Travellers() {
  const [count, setCount] = useState<number | null>(2);
  const tooMany = count !== null && (count < 1 || count > 9);
  return (
    <NumberInput
      label="Travellers" hint="From 1 to 9. Try typing 12." min={1} max={9} value={count} onValueChange={setCount}
      status={tooMany ? "danger" : undefined} statusLabel={tooMany ? "Enter a number from 1 to 9" : undefined}
    />
  );
}

const Cell = ({ id, children }: { id: string; children: ReactNode }) => <div id={id}><p className="quiet fw-medium">{id}</p>{children}</div>;

const root = document.getElementById("root");
if (root) createRoot(root).render(
  <Container as="main" className="page">
    <Stack gap="section">
      <Stack>
        <h1 className="font-heading-xlarge">TextInput</h1>
        <PageSettings />
        <Playground />
      </Stack>
      <Section title="A. Checking flows into the result" note="Type a name and pause. The circle in the field becomes the sign, and the button below slides.">
        <CheckSample />
      </Section>
      <Section title="B. States" note="Hover and focus are live: use the pointer and Tab.">
        <div className="cells">
          <Cell id="B1"><TextInput label="Empty" placeholder="Such as Mia Lopez" /></Cell>
          <Cell id="B2"><TextInput label="Filled, required" required defaultValue="Mia Lopez" /></Cell>
          <Cell id="B3"><TextInput label="Checking" defaultValue="mia" loading loadingLabel="Checking the name" /></Cell>
          <Cell id="B4"><TextInput label="Success" defaultValue="mia.lopez" status="success" statusLabel="This name is free" /></Cell>
          <Cell id="B5"><TextInput label="Warning" defaultValue="mia" status="warning" statusLabel="Free, but short names are easy to mix up" /></Cell>
          <Cell id="B6"><TextInput label="Danger" defaultValue="admin" status="danger" statusLabel="This name is taken. Try another one." /></Cell>
          <Cell id="B7"><TextInput label="Read-only" readOnly defaultValue="POL-20418" /></Cell>
          <Cell id="B8"><TextInput label="Disabled" disabled defaultValue="Not needed" /></Cell>
        </div>
      </Section>
      <Section title="C. Sizes" note="As high as a button of the same size.">
        <div className="cells">
          {SIZES.map((size, i) => (
            <Cell key={size} id={`C${i + 1}`}>
              <div className="beside"><TextInput label={size} size={size} leadingIcon="search" clearLabel="Clear" defaultValue="Travel" /><Button size={size}>Find</Button></div>
            </Cell>
          ))}
        </div>
      </Section>
      <Section title="D. Parts" note="Fixed text before, after, or both. The clear button and the monospaced look.">
        <div className="cells">
          <Cell id="D1"><TextInput label="Prefix" prefix="https://" defaultValue="example.com" /></Cell>
          <Cell id="D2"><TextInput label="Suffix" suffix="km per year" inputMode="numeric" defaultValue="12000" /></Cell>
          <Cell id="D3"><TextInput label="Prefix and suffix" prefix="$" suffix="USD" inputMode="decimal" defaultValue="1250" /></Cell>
          <Cell id="D4"><TextInput label="Both, with an error" prefix="$" suffix="USD" clearLabel="Clear the amount" defaultValue="99999" status="danger" statusLabel="Enter an amount up to 50,000" /></Cell>
          <Cell id="D5"><TextInput label="Clear button" type="search" leadingIcon="search" clearLabel="Clear the search" defaultValue="Travel insurance" /></Cell>
          <Cell id="D6"><TextInput label="Monospaced" monospaced defaultValue="POL-20418-0OIl1" hint="Each character is easy to tell apart." /></Cell>
          <Cell id="D7"><TextInput label="Monospaced, with a prefix" monospaced prefix="POL-" defaultValue="20418" /></Cell>
        </div>
      </Section>
      <Section title="E. Widths" note="These start as wide as the answer, and grow while you type.">
        <div className="cells">
          <Cell id="E1"><TextInput label="Postcode" characters={6} autoComplete="postal-code" /></Cell>
          <Cell id="E2"><TextInput label="Amount" characters={6} prefix="$" suffix="USD" inputMode="decimal" defaultValue="250" /></Cell>
          <Cell id="E3"><TextInput label="City" characters={12} clearLabel="Clear the city" defaultValue="Rotterdam" /></Cell>
        </div>
      </Section>
      <Section title="F. Number" note="Press minus or plus: only the digits that change move. The arrow keys, and Page Up and Page Down for 10 steps, change it at once.">
        <div className="cells">
          <Cell id="F1"><Travellers /></Cell>
          <Cell id="F2"><NumberInput label="Insured amount" defaultValue={1250} step={50} min={0} /></Cell>
          <Cell id="F3"><NumberInput label="Rate, in German" defaultValue={2.5} step={0.25} locale="de-DE" /></Cell>
          <Cell id="F4"><NumberInput label="Small" size="small" defaultValue={0} min={0} /></Cell>
          <Cell id="F5"><NumberInput label="Large" size="large" defaultValue={3} /></Cell>
          <Cell id="F6"><NumberInput label="Disabled" disabled defaultValue={3} /></Cell>
          <Cell id="F7"><NumberInput label="Buttons together" buttons="end" defaultValue={2} min={0} /></Cell>
          <Cell id="F8"><NumberInput label="Buttons together, large" buttons="end" size="large" defaultValue={1250} step={50} min={0} /></Cell>
        </div>
      </Section>
      <Section title="G. Masked" note="The fixed signs come by themselves. What is still open stays visible.">
        <div className="cells">
          <Cell id="G1"><MaskedInput label="Date of birth" mask="00/00/0000" placeholder="DD/MM/YYYY" autoComplete="bday" /></Cell>
          <Cell id="G2"><MaskedInput label="Phone" mask="(000) 000-0000" prefix="+1" placeholder="(___) ___-____" /></Cell>
          <Cell id="G3"><MaskedInput label="Policy number" mask="AA-0000-0000" monospaced placeholder="__-____-____" hint="2 letters, then 8 digits." defaultValue="KL20" /></Cell>
          <Cell id="G4"><MaskedInput label="Number plate" mask="AA00 AAA" placeholder="____ ___" autoCapitalize="characters" /></Cell>
          <Cell id="G5"><MaskedInput label="Time" mask="00:00:00" placeholder="HH:MM:SS" /></Cell>
          <Cell id="G6"><MaskedInput label="Card number" mask="0000 0000 0000 0000" placeholder="____ ____ ____ ____" autoComplete="cc-number" /></Cell>
          <Cell id="G7"><MaskedInput label="Expiry date" mask="00/00" placeholder="MM/YY" autoComplete="cc-exp" /></Cell>
          <Cell id="G8"><MaskedInput label="Security code" mask="000" placeholder="___" hint="3 digits on the back of the card." autoComplete="cc-csc" /></Cell>
        </div>
      </Section>
      <Section title="H. Password" note="The eye shows it. Sending the form hides it again.">
        <div className="cells">
          <Cell id="H1"><PasswordInput label="Password" autoComplete="current-password" /></Cell>
          <Cell id="H2"><PasswordInput label="New password" autoComplete="new-password" rules={RULES} /></Cell>
          <Cell id="H3"><PasswordInput label="Password, with an error" autoComplete="current-password" status="danger" statusLabel="This password is not right. Try again." /></Cell>
        </div>
      </Section>
      <Section title="I. Copy" note="Only on a read-only field. The button opens to say that it worked.">
        <div className="cells">
          <Cell id="I1"><TextInput label="Policy number" readOnly monospaced copyLabel="Copy the policy number" defaultValue="POL-20418-0OIl1" /></Cell>
          <Cell id="I2"><TextInput label="Link to share" readOnly copyLabel="Copy the link" defaultValue="https://example.com/a/very/long/link/that/does/not/fit" /></Cell>
        </div>
      </Section>
      <Section title="J. Overlapping label" note="On the page, and on another surface: the gap in the edge is a real one.">
        <div className="cells">
          <Cell id="J1"><TextInput labelPosition="overlap" label="Email" required defaultValue="name@example.com" clearLabel="Clear the email" /></Cell>
          <Cell id="J2"><TextInput labelPosition="overlap" label="Email" defaultValue="name" status="danger" statusLabel="Enter an email with an @" /></Cell>
          <Cell id="J3"><PasswordInput labelPosition="overlap" label="Password" autoComplete="current-password" /></Cell>
          <div className="surface"><Cell id="J4"><TextInput labelPosition="overlap" label="On a surface" placeholder="Such as Mia Lopez" /></Cell></div>
        </div>
      </Section>
    </Stack>
  </Container>,
);
