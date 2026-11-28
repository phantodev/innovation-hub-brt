import { CircleAlert } from "lucide-react";

import { cn } from "@/lib/cn";

interface AlertBannerProps {
  message: string;
  className?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AlertBanner({
  message,
  className,
  actionLabel,
  onAction,
}: AlertBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-xl border border-rose-500 bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-500",
        className,
      )}
    >
      <CircleAlert className="mt-0.5 size-[15px] shrink-0 text-rose-500" aria-hidden />
      <div className="flex flex-1 flex-wrap items-center gap-3">
        <p>{message}</p>
        {actionLabel && onAction ? (
          <button
            type="button"
            className="font-medium underline underline-offset-2"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
