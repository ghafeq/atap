"use client";

import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { IconText } from "@kit/icon/icon-text.tsx";
import { Stack } from "@layout/stack.tsx";
import { claimsLabels, coverLabels } from "@/data/labels.ts";
import { country } from "@/data/policy.ts";
import { formatDate, pounds } from "@/lib/format.ts";
import type { PageId, SavedAnswers } from "@/state/types.ts";
import { type Fact, FactList } from "@kit/fact-list/fact-list.tsx";
import "@kit/shared/bare.css";

interface Group {
  page: PageId;
  title: string;
  /** The name of its Edit button for screen readers. The button only shows "Edit", because the title stands beside it. */
  editLabel: string;
  facts: readonly Fact[];
}

function groupsOf({ activity, details, business, cover }: SavedAnswers): readonly Group[] {
  return [
    {
      page: "activity",
      title: "Activity",
      editLabel: "Edit activity",
      facts: activity ? [{ id: "activity", label: "Business activity", value: activity.activity }] : [],
    },
    {
      page: "details",
      title: "Size and claims",
      editLabel: "Edit size and claims",
      facts: details ? [
        { id: "tradingSince", label: "Year you started trading", value: String(details.tradingSince) },
        { id: "employees", label: "Number of employees", value: details.employees.toLocaleString("en-GB") },
        { id: "annualTurnover", label: "Annual turnover", value: pounds(details.annualTurnover) },
        { id: "previousClaims", label: "Insurance claims before", value: claimsLabels[details.previousClaims] },
      ] : [],
    },
    {
      page: "business",
      title: "Location and contact",
      editLabel: "Edit location and contact",
      facts: business ? [
        { id: "businessName", label: "Business name", value: business.businessName },
        { id: "premises", label: "Type of premises", value: business.premises },
        {
          id: "address",
          label: "Business address",
          value: [business.addressLine, business.town, business.postcode, country].join(", "),
        },
        { id: "contactName", label: "Contact name", value: business.contactName },
        { id: "email", label: "Email", value: business.email },
      ] : [],
    },
    {
      page: "cover",
      title: "Cover",
      editLabel: "Edit cover",
      facts: cover ? [
        {
          id: "covers",
          label: "Types of cover",
          value: (
            <ul className="bare" role="list">
              {cover.covers.map((id) => <li key={id}><IconText icon="check" status="success">{coverLabels[id]}</IconText></li>)}
            </ul>
          ),
        },
        ...(cover.equipmentCover === null ? [] : [
          { id: "equipmentCover", label: "Value of your equipment", value: pounds(cover.equipmentCover) },
        ]),
        { id: "coverStart", label: "Start of your cover", value: formatDate(cover.coverStart) },
      ] : [],
    },
  ];
}

export interface AnswerSummaryProps {
  answers: SavedAnswers;
  /** Leave it out to show the answers without Edit buttons. */
  onEdit?: (page: PageId) => void;
  /** The level of the group headings. Use 3 below an `h2`. Default: 2. */
  headingLevel?: 2 | 3;
}

/** The saved answers, with one Card for each question page. */
export function AnswerSummary({ answers, onEdit, headingLevel = 2 }: AnswerSummaryProps) {
  return (
    <Stack gap="small">
      {groupsOf(answers).map(({ page, title, editLabel, facts }) => (
        <Card
          key={page}
          as="section"
          compact
          title={title}
          headingLevel={headingLevel}
          action={onEdit && (
            <Button variant="ghost" leadingIcon="edit" aria-label={editLabel} onClick={() => onEdit(page)}>
              Edit
            </Button>
          )}
        >
          <FactList facts={facts} />
        </Card>
      ))}
    </Stack>
  );
}
