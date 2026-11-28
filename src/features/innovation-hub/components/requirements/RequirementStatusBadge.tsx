import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import type { RequirementStatus } from "../../domain/status";

const TONE_CLASS: Record<RequirementStatus, string> = {
  IDENTIFIED: "bg-[var(--ih-soft)] text-[var(--ih-muted)]",
  PENDING_CONFIRMATION: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
  CONFIRMED: "bg-[var(--ih-green-soft)] text-[var(--ih-green)]",
  CONFLICTING: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
  MISSING: "bg-[var(--ih-soft)] text-[var(--ih-muted)]",
  SUPERSEDED: "bg-[var(--ih-soft)] text-[var(--ih-subtle)]",
};

export function RequirementStatusBadge({
  status,
  className,
}: {
  status: RequirementStatus;
  className?: string;
}) {
  const { t } = useTranslation("innovationHub");

  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold leading-snug",
        TONE_CLASS[status],
        className,
      )}
    >
      {t(`requirements.status.${status}`)}
    </span>
  );
}