import { type ReactNode, StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { Button } from "../../button/button.tsx";
import { DatePicker } from "../../date-picker/date-picker.tsx";
import { Dialog, type DialogProps } from "../../dialog/dialog.tsx";
import { Select } from "../../select/select.tsx";
import { TextInput } from "../../text-input/text-input.tsx";
import { PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./dialog-example.css";

type Shown = Omit<DialogProps, "open" | "onClose" | "footer"> & { footer?: (close: () => void) => ReactNode };

/** A button and the dialog that it opens. */
function Opens({ button, footer, ...props }: Shown & { button: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{button}</Button>
      <Dialog {...props} open={open} onClose={close} footer={footer?.(close)} />
    </>
  );
}

/** While it deletes, it stays open and says so. */
function Delete() {
  const [open, setOpen] = useState(false);
  const [works, setWorks] = useState(false);
  const close = () => { if (!works) setOpen(false); };
  const remove = () => {
    setWorks(true);
    setTimeout(() => { setWorks(false); setOpen(false); }, 1500);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete a claim</Button>
      <Dialog
        mustAnswer
        open={open}
        onClose={close}
        status="danger"
        title="Delete this claim?"
        description="We delete the claim and its photos. You cannot undo this."
        footer={<><Button onClick={close} disabled={works}>Keep it</Button><Button variant="danger" loading={works} loadingLabel="Deleting" onClick={remove}>Delete</Button></>}
      />
    </>
  );
}

const CAUSES = [{ value: "storm", label: "Storm" }, { value: "fire", label: "Fire" }, { value: "water", label: "Water" }, { value: "theft", label: "Theft" }];

function Form() {
  const [open, setOpen] = useState(false);
  const name = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Start a claim</Button>
      <Dialog
        open={open}
        onClose={close}
        size="medium"
        closeOnOutsidePress={false}
        focusFirst={name}
        title="Start a claim"
        description="You can change all of this later."
        footer={<><Button onClick={close}>Cancel</Button><Button variant="primary" onClick={close}>Start claim</Button></>}
      >
        <Stack>
          <TextInput ref={name} label="What is damaged?" />
          <Select label="What was the cause?" options={CAUSES} placeholder="Choose one" />
          <DatePicker label="When did it happen?" />
        </Stack>
      </Dialog>
    </>
  );
}

const TERMS = ["What we insure", "What we do not insure", "Your own part", "How to make a claim", "How we pay", "Changes to your policy", "How to stop", "Your data"];
const Terms = () => <Stack>{TERMS.map((term) => <section key={term}><h3 className="font-heading-small">{term}</h3><p>We explain here what this means for you, with an example. We use the words of your policy, and we keep every sentence short, so that you can read all of it.</p></section>)}</Stack>;

function Sample() {
  const [slow, setSlow] = useState(false);
  return (
    <Container className={slow ? "slow" : undefined}>
      <Stack gap="xlarge">
        <Stack>
          <h1 className="font-display">Dialog</h1>
          <PageSettings />
          <Switch label="Slow motion" on={slow} onChange={setSlow} />
        </Stack>
        <Section title="A. A question that must be answered" note="It starts on the safe button. A press beside it does nothing.">
          <Row id="question">
            <Delete />
            <Opens button="Leave the page" mustAnswer title="Leave without saving?" description="Your changes are not saved yet." footer={(close) => <><Button onClick={close}>Stay</Button><Button variant="primary" onClick={close}>Leave</Button></>} />
          </Row>
        </Section>
        <Section title="B. With an icon" note="The colour of the icon says what kind of news it is.">
          <Row id="icons">
            <Opens button="Information" status="info" title="A new version is ready" description="Pages load faster now. The update takes about a minute." footer={(close) => <><Button onClick={close}>Later</Button><Button variant="primary" onClick={close}>Update now</Button></>} />
            <Opens button="Success" status="success" title="Your claim is sent" description="You get an answer within five days." footer={(close) => <Button variant="primary" onClick={close}>Close</Button>} />
            <Opens button="Warning" status="warning" title="Your policy ends in three days" description="After that you are not insured." footer={(close) => <><Button onClick={close}>Not now</Button><Button variant="primary" onClick={close}>Renew</Button></>} />
          </Row>
        </Section>
        <Section title="C. A form" note="It starts in the first field. A list and a calendar open on top. A press beside it does nothing, so nobody loses what they typed.">
          <Row id="form"><Form /></Row>
        </Section>
        <Section title="D. Long text" note="The text scrolls. The title and the buttons stay, and a line shows where there is more.">
          <Row id="long"><Opens button="Read the terms" size="medium" title="Terms of your insurance" footer={(close) => <><Button onClick={close}>Cancel</Button><Button variant="primary" onClick={close}>I agree</Button></>}><Terms /></Opens></Row>
        </Section>
        <Section title="E. Full window" note="For work that needs the room. On a phone it reaches the edges.">
          <Row id="full"><Opens button="Compare policies" size="full" title="Compare policies" footer={(close) => <Button variant="primary" onClick={close}>Done</Button>}><Terms /></Opens></Row>
        </Section>
      </Stack>
    </Container>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(<StrictMode><Sample /></StrictMode>);
