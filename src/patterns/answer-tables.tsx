"use client";

import { useId } from "react";
import { Button } from "@kit/button/button.tsx";
import { type TableDetail, VerticalTable } from "@kit/table/vertical-table.tsx";
import { Row } from "@layout/row.tsx";
import { Stack } from "@layout/stack.tsx";
import { claimsLabels, coverLabels } from "@/data/labels.ts";
import { formatDate, pounds } from "@/lib/format.ts";
import type { PageId, SavedAnswers } from "@/state/types.ts";

interface Section {
  page: PageId;
  title: string;
  /** Names the section, so each Edit button has its own name. */
  editLabel: string;
  details: readonly TableDetail[];
}

function sectionsOf({ activity, business, cover, details }: SavedAnswers): readonly Section[] {
  return [
    {
      page: "activity",
      title: "Activity",
      editLabel: "Edit activity",
      details: activity ? [{ id: "activity", label: "Business activity", value: activity.activity }] : [],
    },
    {
      page: "business",
      title: "Business",
      editLabel: "Edit business",
      details: business ? [
        { id: "businessName", label: "Business name", value: business.businessName },
        { id: "premises", label: "Type of premises", value: business.premises },
        {
          id: "address",
          label: "Business address",
          value: [business.addressLine, business.town, business.postcode].join(", "),
        },
        { id: "contactName", label: "Contact name", value: business.contactName },
        { id: "email", label: "Email", value: business.email },
      ] : [],
    },
    {
      page: "cover",
      title: "Cover",
      editLabel: "Edit cover",
      details: cover ? [
        { id: "covers", label: "Types of cover", value: cover.covers.map((id) => coverLabels[id]).join(", ") },
        ...(cover.equipmentCover === null ? [] : [
          { id: "equipmentCover", label: "Value of your equipment", kind: "number", value: pounds(cover.equipmentCover) } as const,
        ]),
      ] : [],
    },
    {
      page: "details",
      title: "Details",
      editLabel: "Edit details",
      details: details ? [
        // As text, because a number format writes a year as 2,023.
        { id: "tradingSince", label: "Year you started trading", kind: "number", value: String(details.tradingSince) },
        { id: "annualTurnover", label: "Annual turnover", kind: "number", value: pounds(details.annualTurnover) },
        { id: "employees", label: "Number of employees", kind: "number", value: details.employees.toLocaleString("en-GB") },
        { id: "previousClaims", label: "Insurance claims before", value: claimsLabels[details.previousClaims] },
        { id: "coverStart", label: "Start of your cover", kind: "date", value: formatDate(details.coverStart) },
      ] : [],
    },
  ];
}

export interface AnswerTablesProps {
  answers: SavedAnswers;
  /** Leave it out to show the answers without Edit buttons. */
  onEdit?: (page: PageId) => void;
  /** The level of the table headings. Use 3 below an `h2`. Default: 2. */
  headingLevel?: 2 | 3;
}

/** The saved answers, with one table for each question page. */
export function AnswerTables({ answers, onEdit, headingLevel = 2 }: AnswerTablesProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <Stack gap="xlarge">
      {sectionsOf(answers).map(({ page, title, editLabel, details }) => (
        <Stack key={page} as="section" aria-labelledby={`${id}-${page}`} gap="small">
          <Row justify="between">
            <Heading id={`${id}-${page}`} className={headingLevel === 2 ? "font-heading-medium" : "font-heading-small"}>
              {title}
            </Heading>
            {onEdit && <Button variant="ghost" leadingIcon="edit" onClick={() => onEdit(page)}>{editLabel}</Button>}
          </Row>
          <VerticalTable caption={title} captionHidden details={details} />
        </Stack>
      ))}
    </Stack>
  );
}
