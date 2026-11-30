import { useTranslation } from "react-i18next";

import type { IdeaModuleStatus } from "@/features/innovation-hub/domain/types";
import { cn } from "@/lib/cn";

const TONE_CLASS: Record<IdeaModuleStatus, string> = {
  IN_DISCOVERY: "bg-[var(--ih-blue-soft)] text-[var(--ih-blue)]",
  IN_SCOPE: "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]",
  VALIDATED: "bg-[var(--ih-green-soft)] text-[var(--ih-green)]",
  ON_HOLD: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
};

export function IdeaModuleStatusBadge({
  status,
  className,
}: {
  status: IdeaModuleStatus;
  className?: string;
}) {
  const { t } = useTranslation("innovationHub");

  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-semibold leading-snug",
        TONE_CLASS[status],
        className,
      )}
    >
      {t(`ideaModules.status.${status}`)}
    </span>
  );
}