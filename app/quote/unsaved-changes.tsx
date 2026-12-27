import { Alert } from "@kit/alert/alert.tsx";
import { Button } from "@kit/button/button.tsx";

export interface UnsavedChangesProps {
  /** Leave it out while nothing can be edited. */
  onContinue?: () => void;
  onDiscard: () => void;
}

/** Someone left while the drawer was open. It never blocks Accept. */
export function UnsavedChanges({ onContinue, onDiscard }: UnsavedChangesProps) {
  return (
    <Alert
      status="warning"
      title="You have changes that are not saved"
      action={
        <>
          {onContinue && <Button size="medium" onClick={onContinue}>Continue editing</Button>}
          <Button size="medium" onClick={onDiscard}>Discard changes</Button>
        </>
      }
    >
      Your price does not include them yet.
    </Alert>
  );
}
