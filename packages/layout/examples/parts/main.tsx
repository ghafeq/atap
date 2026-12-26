import { createRoot } from "react-dom/client";
import "../../../color/tokens.css";
import "../../../accessibility/tokens.css";
import "../../../typography/styles.css";
import "../../../spacing/tokens.css";
import "../../../sizing/tokens.css";
import "../../tokens.css";
import { Container } from "../../components/container.tsx";
import { Grid } from "../../components/grid.tsx";
import { Row } from "../../components/row.tsx";
import { Stack } from "../../components/stack.tsx";
import "./parts.css";

const plans = ["Basic", "Family", "Travel", "Business"];

function Field({ id, label, hint }: { id: string; label: string; hint: string }) {
  return (
    <Stack gap="xsmall">
      <label htmlFor={id} className="fw-medium">{label}</label>
      <p id={`${id}-hint`} className="quiet font-body-small">{hint}</p>
      <input id={id} aria-describedby={`${id}-hint`} className="font-body" />
    </Stack>
  );
}

function Sample() {
  return (
    <main className="page">
      <Stack gap="section">
        <Container>
          <Stack>
            <h1 className="font-heading-xlarge">Layout parts sample</h1>
            <Row justify="between" gap="medium" id="between">
              <h2 className="font-heading-large">Your policies</h2>
              <button type="button" className="font-body fw-medium">Add a policy</button>
            </Row>
            <Grid type="cards" as="ul" id="cards">
              {plans.map((plan) => (
                <li key={plan} className="box">
                  <Stack gap="small">
                    <h3 className="font-heading-small">{plan}</h3>
                    <p>Cover from the first day.</p>
                    <Row>
                      <span className="tag font-body-small fw-medium">New</span>
                      <span className="tag font-body-small fw-medium">Popular</span>
                    </Row>
                  </Stack>
                </li>
              ))}
            </Grid>
          </Stack>
        </Container>

        <Container>
          <Grid id="sidebar">
            <Grid.Item span={{ large: 8 }} as="section" className="box marked">Content: 8 of 12 on a large screen</Grid.Item>
            <Grid.Item span={{ large: 4 }} as="aside" className="box marked">Sidebar: 4 of 12</Grid.Item>
          </Grid>
        </Container>

        <Container width="reading" align="center" id="question">
          <Stack as="form" gap="large">
            <h2 className="font-heading-large">A question, centred</h2>
            <Field id="name" label="Full name" hint="As in your passport" />
            <Field id="city" label="City" hint="Where you live now" />
            <Row gap="medium" id="buttons">
              <button type="button" className="primary font-body fw-medium">Continue</button>
              <button type="button" className="font-body fw-medium">Save for later</button>
            </Row>
          </Stack>
        </Container>

        <Container width="reading" id="reading">
          <p className="marked">Reading width at the start. It lines up with the page above.</p>
        </Container>

        <Container width="full" id="full">
          <Container id="inner"><p className="marked">Full width, with a Container inside. The margin counts once.</p></Container>
        </Container>
      </Stack>
    </main>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
