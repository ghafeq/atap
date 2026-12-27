"use client";

import { type ReactNode, type RefObject, useEffect, useId, useRef } from "react";
import { Button } from "@kit/button/button.tsx";
import { Drawer } from "@kit/drawer/drawer.tsx";
import { Stack } from "@layout/stack.tsx";
import { ActivityFields } from "@/patterns/activity-fields.tsx";
import type { AnswerFields } from "@/patterns/answer-fields.ts";
import { BusinessFields } from "@/patterns/business-fields.tsx";
import { CoverFields } from "@/patterns/cover-fields.tsx";
import { DetailsFields } from "@/patterns/details-fields.tsx";
import { ErrorSummary } from "@/patterns/error-summary.tsx";
import { useAtap } from "@/state/provider.tsx";
import type { PageId } from "@/state/types.ts";
import { useAnswerForm } from "../use-answer-form.ts";

const priceCanChange = "Your price can change when you save.";

const words: Record<PageId, { title: string; description?: string }> = {
  activity: { title: "Edit activity" },
  business: { title: "Edit location and contact" },
  cover: { title: "Edit cover", description: priceCanChange },
  details: { title: "Edit size and claims", description: priceCanChange },
};

type EmployeesRef = RefObject<HTMLInputElement | null>;

const fieldsOf: { [P in PageId]: (fields: AnswerFields<P>, employees: EmployeesRef) => ReactNode } = {
  activity: (fields) => <ActivityFields {...fields} />,
  business: (fields) => <BusinessFields {...fields} headingLevel={3} />,
  cover: (fields) => <CoverFields {...fields} />,
  details: (fields, employees) => <DetailsFields {...fields} employeesRef={employees} />,
};

export interface EditDrawerProps<P extends PageId> {
  page: P;
  open: boolean;
  /** Only for details: the focus starts in the employees field. */
  startAtEmployees: boolean;
  onCancel: () => void;
  onSaved: () => void;
}

/** Edits the saved answers of one question page. Give it a new `key` each time it opens, so old errors are gone. */
export function EditDrawer<P extends PageId>({ page, open, startAtEmployees, onCancel, onSaved }: EditDrawerProps<P>) {
  const { actions } = useAtap();
  const { errors, save, ...fields } = useAnswerForm(page);
  const formId = useId();
  const employees = useRef<HTMLInputElement>(null);

  // The drawer moves the focus without scrolling. On a low screen, the field would be out of sight.
  useEffect(() => {
    if (open && startAtEmployees) employees.current?.scrollIntoView({ block: "center" });
  }, [open, startAtEmployees]);

  const cancel = () => {
    actions.cancelEdit(page);
    onCancel();
  };

  return (
    <Drawer
      open={open}
      onClose={cancel}
      size="medium"
      closeOnOutsidePress={false}
      focusFirst={startAtEmployees ? employees : undefined}
      title={words[page].title}
      description={words[page].description}
      footer={
        <>
          <Button size="large" onClick={cancel}>Cancel</Button>
          <Button size="large" type="submit" form={formId} variant="primary">Save changes</Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (save()) onSaved();
        }}
      >
        <Stack gap="large">
          <ErrorSummary errors={errors} />
          {fieldsOf[page](fields, employees)}
        </Stack>
      </form>
    </Drawer>
  );
}
