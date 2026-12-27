import { Alert } from "@kit/alert/alert.tsx";
import { Link } from "@kit/link/link.tsx";

/**
 * Says that claims from staff are not covered, before people buy and after. Grey: it only informs.
 * Colour is for what needs an action.
 */
export function StaffNote({ about }: { about: "quote" | "policy" }) {
  return (
    <Alert status="neutral" title="Claims from your staff">
      <p>
        This {about} does not cover claims from your staff. That needs employers' liability insurance, which most UK employers must have by law.
      </p>
      <Link href="https://www.gov.uk/employers-liability-insurance" newTab standalone>Read more on GOV.UK</Link>
    </Alert>
  );
}
