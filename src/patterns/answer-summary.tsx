"use client";

import type { ReactNode } from "react";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { Icon } from "@kit/icon/icon.tsx";
import { claimsLabels, coverLabels } from "@/data/labels.ts";
import { country } from "@/data/policy.ts";
import { formatDate, pounds } from "@/lib/format.ts";
import type { PageId, SavedAnswers } from "@/state/types.ts";
import "./answer-summary.css";

interface Fact {
  id: string;
  label: string;
  value: ReactNode;
}

interface Group {
  page: PageId;
  title: string;
  /** The name of its Edit button for screen readers. The button only shows "Edit", because the title stands beside it. */
  editLabel: string;
  facts: readonly Fact[];
}

function groupsOf({ activity, business, cover, details }: SavedAnswers): readonly Group[] {
  return [
    {
      page: "activity",
      title: "Activity",
      editLabel: "Edit activity",
      facts: activity ? [{ id: "activity", label: "Business activity", value: activity.activity }] : [],
    },
    {
      page: "business",
      title: "Business",
      editLabel: "Edit business",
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
            <ul className="answer-list" role="list">
              {cover.covers.map((id) => <li key={id}><Icon name="check" size="small" />{coverLabels[id]}</li>)}
            </ul>
          ),
        },
        ...(cover.equipmentCover === null ? [] : [
          { id: "equipmentCover", label: "Value of your equipment", value: pounds(cover.equipmentCover) },
        ]),
      ] : [],
    },
    {
      page: "details",
      title: "Details",
      editLabel: "Edit details",
      facts: details ? [
        { id: "tradingSince", label: "Year you started trading", value: String(details.tradingSince) },
        { id: "annualTurnover", label: "Annual turnover", value: pounds(details.annualTurnover) },
        { id: "employees", label: "Number of employees", value: details.employees.toLocaleString("en-GB") },
        { id: "previousClaims", label: "Insurance claims before", value: claimsLabels[details.previousClaims] },
        { id: "coverStart", label: "Start of your cover", value: formatDate(details.coverStart) },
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
    <div className="answer-summary">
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
          <dl className="answer-facts">
            {facts.map(({ id, label, value }) => (
              <div key={id}>
                <dt className="font-body text-secondary">{label}</dt>
                <dd className="font-body fw-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  );
}
