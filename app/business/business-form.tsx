"use client";

import { RadioGroup } from "@kit/choice/radio-group.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { Stack } from "@layout/stack.tsx";
import { isPremises, premisesTypes } from "@/data/premises.ts";
import { QuestionPage } from "@/patterns/question-page.tsx";
import { useQuestion } from "../use-question.ts";

const premisesOptions = premisesTypes.map((premises) => ({ value: premises, label: premises }));

export function BusinessForm({ title }: { title: string }) {
  const { draft, edit, resultOf, pageProps } = useQuestion("business");
  return (
    <QuestionPage
      {...pageProps}
      title={title}
      description="We use these details for your quote and your policy."
    >
      {/* Wider than the space between the fields, so each group stands apart. */}
      <Stack gap="xlarge">
        <Stack gap="large">
          <TextInput
            id="businessName"
            name="businessName"
            size="large"
            label="Business name"
            autoComplete="organization"
            value={draft.businessName}
            onChange={(event) => edit({ businessName: event.target.value })}
            {...resultOf("businessName")}
          />
          <RadioGroup
            id="premises"
            name="premises"
            label="Type of premises"
            options={premisesOptions}
            value={isPremises(draft.premises) ? draft.premises : null}
            onChange={(premises) => edit({ premises })}
            {...resultOf("premises")}
          />
        </Stack>

        <Stack role="group" aria-labelledby="business-address" gap="medium">
          <h2 id="business-address" className="font-heading-medium">Business address</h2>
          <Stack gap="large">
            <TextInput
              id="addressLine"
              name="addressLine"
              size="large"
              label="First line of address"
              autoComplete="address-line1"
              value={draft.addressLine}
              onChange={(event) => edit({ addressLine: event.target.value })}
              {...resultOf("addressLine")}
            />
            <TextInput
              id="town"
              name="town"
              size="large"
              label="Town or city"
              autoComplete="address-level2"
              value={draft.town}
              onChange={(event) => edit({ town: event.target.value })}
              {...resultOf("town")}
            />
            <TextInput
              id="postcode"
              name="postcode"
              size="large"
              label="Postcode"
              hint="For example, BS1 4QA"
              characters={10}
              autoComplete="postal-code"
              autoCapitalize="characters"
              value={draft.postcode}
              onChange={(event) => edit({ postcode: event.target.value })}
              {...resultOf("postcode")}
            />
          </Stack>
        </Stack>

        <Stack role="group" aria-labelledby="contact" gap="medium">
          <h2 id="contact" className="font-heading-medium">Contact</h2>
          <Stack gap="large">
            <TextInput
              id="contactName"
              name="contactName"
              size="large"
              label="Contact name"
              autoComplete="name"
              value={draft.contactName}
              onChange={(event) => edit({ contactName: event.target.value })}
              {...resultOf("contactName")}
            />
            <TextInput
              id="email"
              name="email"
              type="email"
              size="large"
              label="Email"
              hint="We use this as the contact on your policy. This demo sends no emails."
              autoComplete="email"
              value={draft.email}
              onChange={(event) => edit({ email: event.target.value })}
              {...resultOf("email")}
            />
          </Stack>
        </Stack>
      </Stack>
    </QuestionPage>
  );
}
