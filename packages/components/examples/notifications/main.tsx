import { type ReactNode, useCallback, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../elevation/tokens.css";
import { Container } from "../../../layout/components/container.tsx";
import { Row } from "../../../layout/components/row.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { useModal } from "../../../motion/interaction/use-modal.ts";
import { AlertSlot } from "../../alert/alert-slot.tsx";
import { Alert, type AlertStatus } from "../../alert/alert.tsx";
import { Button } from "../../button/button.tsx";
import { ProgressBar } from "../../progress-bar/progress-bar.tsx";
import { closeToast, toast, Toaster } from "../../toast/toast.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import "./notifications.css";

const STATUSES = ["info", "success", "warning", "danger", "neutral"] as const satisfies readonly AlertStatus[];
const LOOKS = ["soft", "outline", "solid", "accent", "boxed", "gradient", "badge", "panel"] as const;
const NEWS: Record<AlertStatus, [string, string]> = {
  info: ["Your policy renews on 1 March", "Nothing changes unless you tell us."],
  success: ["Your claim is approved", "We will pay $1,240 to your account by Friday."],
  warning: ["Your card expires this month", "Add a new card, so that your cover does not stop."],
  danger: ["We could not take your payment", "Your bank declined the card. Try again, or use another card."],
  neutral: ["We are closed on 1 January", "You can still send us a claim online."],
};

function Playground() {
  const [s, setS] = useState({ title: NEWS.warning[0], message: NEWS.warning[1], status: "warning" as AlertStatus, variant: "soft" as (typeof LOOKS)[number], action: true, close: true });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const code = [`title="${s.title}"`, s.status !== "info" && `status="${s.status}"`, s.variant !== "soft" && `variant="${s.variant}"`, s.action && `action={<Button size="small">Add a card</Button>}`, s.close && "onDismiss={hide}"].filter(Boolean).join("\n  ");
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage" id="stage">
          <Alert title={s.title} status={s.status} variant={s.variant} action={s.action && <Button size="small">Add a card</Button>} {...(s.close ? { onDismiss: () => {} } : {})}>{s.message}</Alert>
        </div>
        <pre className="code font-code" tabIndex={0}><code>{`<Alert\n  ${code}\n>\n  ${s.message}\n</Alert>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Words label="Title" value={s.title} onChange={(title) => set({ title })} />
        <Words label="Message" value={s.message} onChange={(message) => set({ message })} />
        <Choice label="Status" value={s.status} options={STATUSES} onChange={(status) => set({ status })} />
        <Choice label="Variant" value={s.variant} options={LOOKS} onChange={(variant) => set({ variant })} />
        <div className="switches">
          <Switch label="Action" on={s.action} onChange={(action) => set({ action })} />
          <Switch label="Close button" on={s.close} onChange={(close) => set({ close })} />
        </div>
      </form>
    </div>
  );
}

/** Five times slower, to judge the movement by eye. Never in a product. */
const TIMES = { panel: 280, "panel-exit": 220, popup: 180, "popup-exit": 140, move: 240, feedback: 120, "feedback-exit": 100 };
function slowDown(slow: boolean) {
  for (const [name, ms] of Object.entries(TIMES)) {
    const token = `--motion-duration-${name}`;
    if (slow) document.documentElement.style.setProperty(token, `${ms * 5}ms`);
    else document.documentElement.style.removeProperty(token);
  }
}

function Slow() {
  const [slow, setSlow] = useState(false);
  return <Switch label="Slow motion" on={slow} onChange={(on) => { setSlow(on); slowDown(on); }} />;
}

function Appears() {
  const [failed, setFailed] = useState(false);
  return (
    <Stack className="panel" id="appears">
      <AlertSlot>
        {failed && <Alert title={NEWS.danger[0]} status="danger" onDismiss={() => setFailed(false)}>{NEWS.danger[1]}</Alert>}
      </AlertSlot>
      <p className="quiet">Monthly payment: $38</p>
      <Row><Button variant="primary" onClick={() => setFailed(!failed)}>{failed ? "Use another card" : "Pay now"}</Button></Row>
    </Stack>
  );
}

let copies = 0;
const undo = () => {
  const id = toast({ title: "Claim deleted", action: { label: "Undo", onPress: () => toast({ id, title: "Claim restored", status: "success" }) } });
};
const send = (result: "success" | "danger") => {
  const id = toast({ title: "Sending your claim", loading: true });
  setTimeout(() => toast(result === "success"
    ? { id, title: "Claim sent", message: "We answer within two days.", status: "success" }
    : { id, title: "Claim not sent", message: "You are offline.", status: "danger", action: { label: "Try again", onPress: () => send("success") } }), 1800);
};

const pile = () => {
  toast({ title: "brand-kit.zip uploaded", message: "Saved to your claim.", status: "success" });
  setTimeout(() => toast({ title: "Kai joined your policy", message: "They can see and pay." }), 500);
  setTimeout(() => toast({ title: "Payment declined", message: "Try another card.", status: "danger", action: { label: "Retry", onPress: () => send("success") } }), 1000);
};

function Toasts() {
  return (
    <Stack id="toasts">
      <Row><Button variant="primary" onClick={pile}>Show a pile of three</Button></Row>
      <Row>
        <Button onClick={() => toast({ title: `Link copied${++copies > 1 ? ` (${copies})` : ""}` })}>Copy link</Button>
        <Button onClick={() => toast({ title: "Kai joined your policy", message: "They can see and pay." })}>Plain news</Button>
        <Button onClick={() => toast({ title: "Address saved", message: "It is on your next bill.", status: "success" })}>Success</Button>
        <Button onClick={() => toast({ title: "Saved, but check the postcode", message: "We do not know this one.", status: "warning" })}>Warning</Button>
        <Button onClick={undo}>Delete claim</Button>
      </Row>
      <Row>
        <Button onClick={() => send("success")}>Send claim</Button>
        <Button onClick={() => send("danger")}>Send claim, and fail</Button>
      </Row>
    </Stack>
  );
}

function Dialog() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useModal({ open, dialog, returnTo: opener, onEscape: close });
  return (
    <>
      <Row><Button ref={opener} onClick={() => setOpen(true)}>Open a dialog</Button></Row>
      {open && (
        <div>
          <div className="backdrop" />
          <Stack ref={dialog} className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex={-1} id="dialog">
            <h3 id="dialog-title" className="font-heading-medium">Edit address</h3>
            <p className="quiet">Toasts that come now wait until this closes.</p>
            <Row>
              <Button onClick={() => toast({ title: "Address saved", status: "success" })}>Show a toast</Button>
              <Button variant="primary" onClick={close}>Close</Button>
            </Row>
          </Stack>
        </div>
      )}
    </>
  );
}

const Page = ({ children }: { children: ReactNode }) => <Container as="main" className="page"><Stack gap="section">{children}</Stack></Container>;

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <>
      <Page>
        <Stack><h1 className="font-heading-xlarge">Alert and Toast</h1><PageSettings /><Slow /></Stack>
        <Section title="A. Alert" note="News that belongs to the page. It stays until it is no longer true."><Playground /></Section>
        <Section title="B. Every status, in every look" note="Soft is the default. Use one look in a product.">
          <div className="pair" id="statuses">
            {LOOKS.map((look) => <Stack key={look} gap="small"><h3 className="font-heading-small">{look}</h3>{STATUSES.map((status) => <Alert key={status} title={NEWS[status][0]} status={status} variant={look}>{look !== "badge" && look !== "panel" && NEWS[status][1]}</Alert>)}</Stack>)}
          </div>
        </Section>
        <Section title="C. More shapes" note="A title alone, an action, a list, a progress bar, or a picture.">
          <div className="pair" id="shapes">
            <Stack>
              <Alert title="You have a new message" action={<Button size="small">Open</Button>} />
              <Alert title="You have a new message" variant="outline" action={<Button size="small" trailingIcon="next">Read it</Button>} />
              <Alert title="Kai joined your policy" status="neutral" variant="boxed" picture={<span className="photo">K</span>} onDismiss={() => {}}>They can see and pay.</Alert>
              <Alert title="A new version is ready" status="neutral" variant="solid" onDismiss={() => {}} action={<><Button size="small">Skip it</Button><Button size="small">Install now</Button></>}>Pages now load faster.</Alert>
              <Alert title="Sync is slower than usual" status="warning" onDismiss={() => {}} />
            </Stack>
            <Stack>
              <Alert title="Two files were not added" status="danger"><ul><li>photo.heic: use JPG or PNG</li><li>report.pdf: larger than 20 MB</li></ul></Alert>
              <Alert title="Your profile is half done" status="neutral"><Stack gap="small"><p>2 of 4 steps are done.</p><ProgressBar aria-label="Profile" value={0.5} valueText="2 of 4 steps" /></Stack></Alert>
            </Stack>
          </div>
        </Section>
        <Section title="D. An alert that appears" note="The page makes room for it. Press again halfway: it turns back."><Appears /></Section>
        <Section title="E. Toast" note="A short reply to what people just did. Show several, then rest the pointer on them."><Toasts /></Section>
        <Section title="F. With a dialog" note="No toast shows while a dialog is open. Only the latest one waits."><Dialog /></Section>
      </Page>
      <Toaster />
    </>,
  );
}
Object.assign(window, { toast, closeToast });
