import { Spinner } from "@heroui/react";

export function PageLoadingState({ "data-testid": testId }: { "data-testid"?: string } = {}) {
  return (
    <section
      className="flex min-h-0 w-full flex-1 items-center justify-center"
      role="status"
      aria-label="Loading"
      data-testid={testId}
    >
      <Spinner size="xl" />
    </section>
  );
}
