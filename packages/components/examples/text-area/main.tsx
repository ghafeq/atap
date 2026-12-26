import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { TextArea } from "../../text-area/text-area.tsx";
import { Choice, PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./text-area.css";

const LONG = "I parked the car on Friday evening. On Saturday morning the left mirror was broken and there was a long scratch on the door. There was no note. A neighbour saw a white van leave at about 7.";
const STATUS = { success: "Thank you, this is enough", warning: "This looks like a phone number. Leave it out if you can", danger: "Say what happened, in a few words" };

/** Checks a moment after people stop typing. */
function Checked() {
  const [text, setText] = useState("");
  const [state, setState] = useState<"rest" | "loading" | "success" | "warning" | "danger">("rest");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const change = (next: string) => {
    setText(next);
    setState("rest");
    clearTimeout(timer.current);
    if (!next.trim()) return;
    timer.current = setTimeout(() => {
      setState("loading");
      timer.current = setTimeout(() => setState(/\d{6,}/.test(next) ? "warning" : next.trim().length < 10 ? "danger" : "success"), 1200);
    }, 700);
  };
  const shown = state === "rest" || state === "loading" ? undefined : state;
  return (
    <TextArea
      label="What happened?" hint="Say when, where and what is broken." value={text} onChange={(event) => change(event.target.value)}
      loading={state === "loading"} loadingLabel="Reading your answer" status={shown} statusLabel={shown && STATUS[shown]}
    />
  );
}

/** A TextArea with a button, as in a form. */
function Feedback() {
  const [state, setState] = useState<"rest" | "sending" | "sent" | "empty">("rest");
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!String(new FormData(form).get("feedback")).trim()) {
      setState("empty");
      form.querySelector("textarea")?.focus();
      return;
    }
    setState("sending");
    setTimeout(() => setState("sent"), 1500);
  };
  return (
    <form className="with-button" onSubmit={send}>
      <TextArea
        name="feedback" label="Your feedback" limit={200} onChange={() => state !== "sending" && setState("rest")} readOnly={state === "sending"}
        status={state === "empty" ? "danger" : undefined} statusLabel={state === "empty" ? "Write something first" : undefined}
      />
      <Button type="submit" variant="primary" loading={state === "sending"} loadingLabel="Sending" status={state === "sent" ? "success" : undefined} statusLabel="Sent">Send feedback</Button>
    </form>
  );
}

function Playground() {
  const [s, setS] = useState({ labelPosition: "above", resize: "auto", size: "medium", state: "none", limit: true, hint: true, icon: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const shows = s.state === "success" || s.state === "warning" || s.state === "danger" ? s.state : undefined;
  const code = [
    'label="What happened?"', s.labelPosition !== "above" && `labelPosition="${s.labelPosition}"`, s.hint && 'hint="Say when and where."', s.size !== "medium" && `size="${s.size}"`,
    s.resize !== "auto" && `resize="${s.resize}"`, s.limit && "limit={200}", s.icon && 'leadingIcon="edit"', shows && `status="${shows}" statusLabel="…"`,
    s.state === "loading" && 'loading loadingLabel="…"', ["disabled", "readOnly", "required"].includes(s.state) && s.state,
  ].filter(Boolean).join(" ");
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage stage-field">
          <TextArea
            label="What happened?" labelPosition={s.labelPosition as "above"} resize={s.resize as "auto"} size={s.size as "medium"}
            hint={s.hint ? "Say when and where." : undefined} limit={s.limit ? 200 : undefined} leadingIcon={s.icon ? "edit" : undefined}
            disabled={s.state === "disabled"} readOnly={s.state === "readOnly"} required={s.state === "required"}
            loading={s.state === "loading"} loadingLabel="Reading your answer" status={shows} statusLabel={shows && STATUS[shows]}
          />
        </div>
        <pre className="code scroll font-code" tabIndex={0}>{`<TextArea ${code} />`}</pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Label" value={s.labelPosition} options={["above", "overlap", "inset"]} onChange={(labelPosition) => set({ labelPosition })} />
        <Choice label="Height" value={s.resize} options={["auto", "drag", "none"]} onChange={(resize) => set({ resize })} />
        <Choice label="Size" value={s.size} options={["small", "medium", "large"]} onChange={(size) => set({ size })} />
        <Choice label="State" value={s.state} options={["none", "loading", "success", "warning", "danger", "readOnly", "disabled", "required"]} onChange={(state) => set({ state })} />
        <Switch label="Limit" on={s.limit} onChange={(limit) => set({ limit })} />
        <Switch label="Hint" on={s.hint} onChange={(hint) => set({ hint })} />
        <Switch label="Icon" on={s.icon} onChange={(icon) => set({ icon })} />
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
        <Stack><h1 className="font-heading-xlarge">TextArea</h1><PageSettings /></Stack>
        <Section title="A. Height" note="Press Enter a few times in A1.">
          <div className="cells">
            <Cell id="A1" name="Grows, up to 6 lines"><TextArea label="Notes" maxRows={6} /></Cell>
            <Cell id="A2" name="Pull its corner"><TextArea label="Notes" resize="drag" /></Cell>
            <Cell id="A3" name="Keeps its height"><TextArea label="Notes" resize="none" defaultValue={LONG} /></Cell>
          </div>
        </Section>
        <Section title="B. Characters left" note="Keep typing in B2, or delete a few letters in B3.">
          <div className="cells">
            <Cell id="B1" name="With a hint"><TextArea label="Message" hint="We read every message." limit={200} /></Cell>
            <Cell id="B2" name="Almost full"><TextArea label="Message" limit={200} defaultValue={LONG} /></Cell>
            <Cell id="B3" name="Too many"><TextArea label="Message" limit={180} defaultValue={LONG} /></Cell>
          </div>
        </Section>
        <Section title="C. Label and icon" note="Every one always shows its label.">
          <div className="cells">
            <Cell id="C1" name="Label above, with an example"><TextArea label="Address" placeholder="Street, number and town" /></Cell>
            <Cell id="C2" name="Overlapping label"><TextArea label="Address" labelPosition="overlap" /></Cell>
            <Cell id="C3" name="Label inside"><TextArea label="Address" labelPosition="inset" /></Cell>
            <Cell id="C4" name="Icon"><TextArea label="Address" leadingIcon="edit" /></Cell>
          </div>
        </Section>
        <Section title="D. Sizes" note="Medium is the default.">
          <div className="cells">
            {(["small", "medium", "large"] as const).map((size, index) => (
              <Cell key={size} id={`D${index + 1}`} name={size}><TextArea label="Notes" size={size} defaultValue="The key is at the front desk." /></Cell>
            ))}
          </div>
        </Section>
        <Section title="E. States" note="In E1, type one word, a sentence, or a long number, and wait.">
          <div className="cells">
            <Cell id="E1" name="Try it"><Checked /></Cell>
            <Cell id="E2" name="Checking"><TextArea label="What happened?" defaultValue={LONG} loading loadingLabel="Reading your answer" /></Cell>
            <Cell id="E3" name="Success"><TextArea label="What happened?" defaultValue={LONG} status="success" statusLabel={STATUS.success} /></Cell>
            <Cell id="E4" name="Warning"><TextArea label="What happened?" defaultValue="Call me on 555 0100 200." status="warning" statusLabel={STATUS.warning} /></Cell>
            <Cell id="E5" name="Error"><TextArea label="What happened?" defaultValue="Car" status="danger" statusLabel={STATUS.danger} /></Cell>
            <Cell id="E6" name="Required"><TextArea label="What happened?" required /></Cell>
            <Cell id="E7" name="Read-only"><TextArea label="What happened?" defaultValue={LONG} readOnly /></Cell>
            <Cell id="E8" name="Disabled"><TextArea label="What happened?" defaultValue={LONG} disabled /></Cell>
          </div>
        </Section>
        <Section title="F. With a button" note="Send it empty first, then with words.">
          <div className="cells"><Cell id="F1" name="Feedback"><Feedback /></Cell></div>
        </Section>
        <Section title="G. Controls" note="Try every option."><Playground /></Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Page />);
