"use client";

import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { Grid } from "@layout/grid.tsx";
import { Stack } from "@layout/stack.tsx";
import { country } from "@/data/policy.ts";
import { isPremises, premisesTypes } from "@/data/premises.ts";
import type { AnswerFields } from "./answer-fields.ts";
import { Section } from "./section.tsx";

export interface BusinessFieldsProps extends AnswerFields<"business"> {
  /** The level of the headings. Use 3 below an `h2`, such as the title of a drawer. Default: 2. */
  headingLevel?: 2 | 3;
}

export function BusinessFields({ draft, edit, resultOf, headingLevel = 2 }: BusinessFieldsProps) {
  return (
    // Wider than the space between the fields, so each group stands apart.
    <Stack gap="xlarge">
      <Stack gap="large">
        <TextInput
          size="large"
          id="businessName"
          name="businessName"
          label="Business name"
          placeholder="e.g. Willow Bakery"
          autoComplete="organization"
          value={draft.businessName}
          onChange={(event) => edit({ businessName: event.target.value })}
          {...resultOf("businessName")}
        />
        <RadioGroup
          id="premises"
          name="premises"
          label="Type of premises"
          variant="card"
          options={premisesTypes}
          value={isPremises(draft.premises) ? draft.premises : null}
          onChange={(premises) => edit({ premises })}
          {...resultOf("premises")}
        />
      </Stack>

      <Section role="group" title="Business address" headingLevel={headingLevel}>
        <Stack gap="large">
          <TextInput
            size="large"
            id="addressLine"
            name="addressLine"
            label="Street address"
            placeholder="e.g. 24 Willow Lane"
            autoComplete="address-line1"
            value={draft.addressLine}
            onChange={(event) => edit({ addressLine: event.target.value })}
            {...resultOf("addressLine")}
          />
          <Grid type="fields">
            <TextInput
              size="large"
              id="town"
              name="town"
              label="Town or city"
              placeholder="e.g. Bristol"
              autoComplete="address-level2"
              value={draft.town}
              onChange={(event) => edit({ town: event.target.value })}
              {...resultOf("town")}
            />
            <TextInput
              size="large"
              id="postcode"
              name="postcode"
              label="Postcode"
              placeholder="e.g. BS1 4QA"
              autoComplete="postal-code"
              autoCapitalize="characters"
              value={draft.postcode}
              onChange={(event) => edit({ postcode: event.target.value })}
              {...resultOf("postcode")}
            />
          </Grid>
          {/* Always the same, so it is not an answer and we do not save it. A text field, because a Select looks like a choice. */}
          <TextInput
            size="large"
            id="country"
            label="Country"
            hint="We cover England, Scotland, Wales and Northern Ireland."
            readOnly
            value={country}
          />
        </Stack>
      </Section>

      <Section role="group" title="Contact" headingLevel={headingLevel}>
        <Stack gap="large">
          <TextInput
            size="large"
            id="contactName"
            name="contactName"
            label="Contact name"
            placeholder="e.g. Alex Morgan"
            autoComplete="name"
            value={draft.contactName}
            onChange={(event) => edit({ contactName: event.target.value })}
            {...resultOf("contactName")}
          />
          <TextInput
            size="large"
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="e.g. alex@willowbakery.example"
            //hint="We use this as the contact on your policy. This demo sends no emails."
            autoComplete="email"
            value={draft.email}
            onChange={(event) => edit({ email: event.target.value })}
            {...resultOf("email")}
          />
        </Stack>
      </Section>
    </Stack>
  );
}
