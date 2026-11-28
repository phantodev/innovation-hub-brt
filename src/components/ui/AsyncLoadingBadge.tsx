import { Spinner } from "@heroui/react";

import { cn } from "@/lib/cn";

type AsyncLoadingBadgeProps = {
  className?: string;
};

export function AsyncLoadingBadge({ className }: AsyncLoadingBadgeProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando"
      className={cn(
        "fixed right-10 bottom-8 z-50 flex size-[50px] items-center justify-center rounded-md bg-accent shadow-md",
        className,
      )}
    >
      <Spinner color="current" size="md" className="text-white" />
    </div>
  );
}
