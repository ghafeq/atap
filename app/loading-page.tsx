import { SkeletonBox } from "@kit/skeleton/skeleton-box.tsx";
import { SkeletonGroup } from "@kit/skeleton/skeleton-group.tsx";
import { SkeletonText } from "@kit/skeleton/skeleton-text.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";

/** The places of a question page: the steps, the question, one field and Continue. */
export function LoadingPage() {
  return (
    <Container as="main" id="content" tabIndex={-1} width="reading" align="center">
      <SkeletonGroup
        loading
        label="Loading your answers"
        skeleton={
          <Stack gap="xlarge">
            <SkeletonBox height="var(--size-control-large)" />
            <Stack gap="large">
              {/* The group already says these words to screen readers. */}
              <p aria-hidden="true">Loading your answers</p>
              <Stack gap="small">
                <SkeletonText size="heading-large" />
                <SkeletonText />
              </Stack>
              <SkeletonBox height="var(--size-control-large)" radius="field" />
              <SkeletonBox width="var(--size-button-min)" height="var(--size-control-large)" radius="button" />
            </Stack>
          </Stack>
        }
      >
        {null}
      </SkeletonGroup>
    </Container>
  );
}
