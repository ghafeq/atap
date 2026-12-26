import { Container } from "@layout/container.tsx";

/** Temporary. Each page that uses it gets its own content later. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <Container as="main" id="content" tabIndex={-1} width="reading" align="center">
      <h1 className="font-heading-large" tabIndex={-1}>{title}</h1>
    </Container>
  );
}
