import { type ReactNode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { OtpInput } from "../../otp-input/otp-input.tsx";
import { Choice, PageSettings, Section } from "../shared/controls.tsx";
import "./otp-input.css";

/** A pretend server: 123456 is right. */
function Checked({ group }: { group?: 3 }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"rest" | "loading" | "success" | "danger">("rest");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <OtpInput
      label="Code from the message"
      hint={state === "danger" ? "Check the message, or ask for a new code." : "We sent 6 digits to the number that ends in 42. Try 123456."}
      group={group}
      value={value}
      onValueChange={(next) => { clearTimeout(timer.current); setValue(next); setState("rest"); }}
      onComplete={(code) => { setState("loading"); timer.current = setTimeout(() => setState(code === "123456" ? "success" : "danger"), 1500); }}
      loading={state === "loading"}
      loadingLabel="Checking code"
      status={state === "success" || state === "danger" ? state : undefined}
      statusLabel={state === "success" ? "Right code" : "Wrong code"}
    />
  );
}

function Playground() {
  const [s, setS] = useState({ length: "6", group: "3", characters: "digits", size: "large", state: "none" });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const shows = s.state === "success" || s.state === "warning" || s.state === "danger" ? s.state : undefined;
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage stage-field">
          <OtpInput
            key={s.length + s.characters}
            label="Code from the message"
            length={Number(s.length) as 6}
            group={s.group ? (Number(s.group) as 3) : undefined}
            characters={s.characters as "digits"}
            size={s.size as "large"}
            disabled={s.state === "disabled"}
            loading={s.state === "loading"}
            loadingLabel="Checking code"
            status={shows}
            statusLabel={shows && { success: "Right code", warning: "Ends in 1 minute", danger: "Wrong code" }[shows]}
          />
        </div>
        <pre className="code scroll font-code" tabIndex={0}>{`<OtpInput label="Code from the message"${s.length === "6" ? "" : ` length={${s.length}}`}${s.group ? ` group={${s.group}}` : ""}${s.characters === "digits" ? "" : ` characters="${s.characters}"`}${s.size === "large" ? "" : ` size="${s.size}"`} onComplete={check} />`}</pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Length" value={s.length} options={["4", "5", "6", "7", "8"]} onChange={(length) => set({ length })} />
        <Choice label="Group" value={s.group} options={["2", "3", "4"]} none="None" onChange={(group) => set({ group })} />
        <Choice label="Characters" value={s.characters} options={["digits", "letters-and-digits"]} onChange={(characters) => set({ characters })} />
        <Choice label="Size" value={s.size} options={["small", "medium", "large"]} onChange={(size) => set({ size })} />
        <Choice label="State" value={s.state} options={["none", "loading", "success", "warning", "danger", "disabled"]} onChange={(state) => set({ state })} />
      </form>
    </div>
  );
}

const Cell = ({ id, name, children }: { id: string; name: string; children: ReactNode }) => (
  <div id={id}><span className="quiet fw-medium">{id} · {name}</span>{children}</div>
);

function Page() {
  return (
    <Container className="page">
      <Stack gap="section">
        <Stack><h1 className="font-heading-xlarge">OTP Input</h1><PageSettings /></Stack>
        <Section title="A. The two forms" note="Type 123456, or something else. You can also paste “123 456”.">
          <div className="cells">
            <Cell id="A1" name="Outlined, as Input OTP 5"><Checked /></Cell>
            <Cell id="A2" name="In groups, as Input OTP 9"><Checked group={3} /></Cell>
          </div>
        </Section>
        <Section title="B. Lengths and characters" note="Use the length and the groups that your message has.">
          <div className="cells">
            <Cell id="B1" name="Four digits"><OtpInput label="PIN from the letter" length={4} /></Cell>
            <Cell id="B2" name="Eight, in groups of four"><OtpInput label="Backup code" length={8} group={4} defaultValue="1234" /></Cell>
            <Cell id="B3" name="Letters and digits"><OtpInput label="Invitation code" characters="letters-and-digits" group={3} defaultValue="K7M2" /></Cell>
          </div>
        </Section>
        <Section title="C. Sizes and states" note="Large is the default.">
          <div className="cells">
            <Cell id="C1" name="Medium"><OtpInput label="Code" size="medium" defaultValue="123" /></Cell>
            <Cell id="C2" name="Small"><OtpInput label="Code" size="small" defaultValue="123" /></Cell>
            <Cell id="C3" name="Checking"><OtpInput label="Code" defaultValue="123456" loading loadingLabel="Checking code" /></Cell>
            <Cell id="C4" name="Right"><OtpInput label="Code" defaultValue="123456" status="success" statusLabel="Right code" /></Cell>
            <Cell id="C5" name="Warning"><OtpInput label="Code" defaultValue="12" status="warning" statusLabel="Ends in 1 minute" /></Cell>
            <Cell id="C6" name="Wrong"><OtpInput label="Code" defaultValue="123456" hint="Check the message, or ask for a new code." status="danger" statusLabel="Wrong code" /></Cell>
            <Cell id="C7" name="Disabled"><OtpInput label="Code" disabled defaultValue="123" /></Cell>
            <Cell id="C8" name="Required"><OtpInput label="Code" required /></Cell>
          </div>
        </Section>
        <Section title="D. Controls" note="Try every option."><Playground /></Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Page />);
