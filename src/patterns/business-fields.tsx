"use client";

import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { Select } from "@kit/select/select.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { Stack } from "@layout/stack.tsx";
import { country } from "@/data/policy.ts";
import { isPremises, premisesTypes } from "@/data/premises.ts";
import type { AnswerFields } from "./answer-fields.ts";
import "./business-fields.css";

export interface BusinessFieldsProps extends AnswerFields<"business"> {
  /** The level of the headings. Use 3 below an `h2`, such as the title of a drawer. Default: 2. */
  headingLevel?: 2 | 3;
}

export function BusinessFields({ draft, edit, resultOf, headingLevel = 2 }: BusinessFieldsProps) {
  const Heading = `h${headingLevel}` as const;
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

      <Stack role="group" aria-labelledby="business-address" gap="medium">
        <Heading id="business-address" className="font-heading-medium">Business address</Heading>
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
          <div className="business-address-row">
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
          </div>
          {/* Nothing to choose: Atap only insures businesses in one country. So it is not an answer, and we do not save it. */}
          <Select
            size="large"
            id="country"
            label="Country"
            hint="We only cover businesses in the UK."
            readOnly
            options={[{ value: country, label: country }]}
            value={country}
          />
        </Stack>
      </Stack>

      <Stack role="group" aria-labelledby="contact" gap="medium">
        <Heading id="contact" className="font-heading-medium">Contact</Heading>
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
      </Stack>
    </Stack>
  );
}
