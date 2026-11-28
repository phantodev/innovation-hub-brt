import { useTranslation } from "react-i18next";

import { IDEA_STATUS_META, ideaStatusBadgeClass } from "../utils/idea-status";
import type { IdeaStatus } from "../domain/status";

export function IdeaStatusBadge({ status }: { status: IdeaStatus }) {
  const { t } = useTranslation("innovationHub");
  const meta = IDEA_STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold leading-snug before:size-[5px] before:shrink-0 before:rounded-full before:bg-current ${ideaStatusBadgeClass(meta.tone)}`}
    >
      {t(meta.labelKey)}
    </span>
  );
}