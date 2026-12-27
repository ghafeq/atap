import { SkeletonBox } from "@kit/skeleton/skeleton-box.tsx";
import { SkeletonGroup } from "@kit/skeleton/skeleton-group.tsx";
import { SkeletonText } from "@kit/skeleton/skeleton-text.tsx";
import { Stack } from "@layout/stack.tsx";
import { JourneyPanel } from "@/patterns/journey-page.tsx";

/** The panel of a question page: the question, and one field. The steps and the footer come with the page, and move nothing in it. */
export function LoadingPage() {
  return (
    <JourneyPanel>
      <main id="content" tabIndex={-1}>
        <SkeletonGroup
          loading
          label="Loading your answers"
          skeleton={
            <Stack gap="large">
              {/* The group already says these words to screen readers. */}
              <p aria-hidden="true">Loading your answers</p>
              <div>
                <SkeletonText size="heading-large" />
                <SkeletonText />
              </div>
              <SkeletonBox height="var(--size-control-large)" radius="field" />
            </Stack>
          }
        >
          {null}
        </SkeletonGroup>
      </main>
    </JourneyPanel>
  );
}
