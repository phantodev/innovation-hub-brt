import { CircleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type ErrorStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  children?: ReactNode;
  compact?: boolean;
  "data-testid"?: string;
};

export function ErrorState({
  title,
  description,
  icon: Icon = CircleAlert,
  actionLabel,
  onAction,
  className,
  children,
  compact = false,
  "data-testid": testId,
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      data-testid={testId}
      className={cn(
        "flex w-full flex-1 flex-col items-center justify-center px-6 py-12 text-center",
        compact ? "min-h-[280px]" : "min-h-[calc(100dvh-18rem)]",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-full max-w-3xl flex-col items-center",
          !compact && "-mt-32",
        )}
      >
        <div className="mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-white text-rose-600">
          <Icon className="size-16" strokeWidth={1.25} aria-hidden />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-rose-700">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-rose-600/80">{description}</p>
        {children}
        {actionLabel && onAction ? (
          <button
            type="button"
            className="mt-8 h-11 rounded-xl bg-rose-600 px-6 font-medium text-white shadow-sm hover:bg-rose-700"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}
