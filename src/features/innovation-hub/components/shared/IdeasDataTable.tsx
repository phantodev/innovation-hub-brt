import { Eye, FileText, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { IconActionButton } from "@/components/ui/IconActionButton";
import type { IdeaListItem } from "@/services/ideaService";
import { ideaService } from "@/services/ideaService";

import { IdeaStatusBadge } from "../IdeaStatusBadge";
import { formatIdeaDate } from "../../utils/format-date";

export function IdeasDataTable({
  ideas,
  detailPath,
  onEditOverview,
}: {
  ideas: IdeaListItem[];
  detailPath: (id: string) => string;
  onEditOverview?: (idea: IdeaListItem) => void;
}) {
  const { t } = useTranslation("innovationHub");

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[var(--ih-border)] bg-[var(--ih-bg)] text-[10px] font-semibold uppercase tracking-wide text-[var(--ih-muted)]">
            <th className="px-5 py-3 pl-6">{t("table.idea")}</th>
            <th className="px-4 py-3">{t("table.status")}</th>
            <th className="px-4 py-3">{t("table.updated")}</th>
            <th className="px-4 py-3 text-right">{t("table.actions")}</th>
          </tr>
        </thead>
        <tbody>
          {ideas.map((idea) => (
            <tr
              key={idea.id}
              className="border-b border-[var(--ih-border)] text-xs text-[var(--ih-muted)] last:border-0 hover:bg-[var(--ih-bg)]"
            >
              <td className="px-5 py-4 pl-6">
                <Link
                  to={detailPath(idea.id)}
                  className="flex min-w-[175px] items-center gap-2.5 whitespace-normal"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--ih-border)] bg-[var(--ih-panel)] text-[var(--ih-muted)]">
                    <FileText className="size-4" aria-hidden />
                  </span>
                  <span>
                    <strong className="block text-xs font-semibold leading-snug text-[var(--ih-text)]">
                      {idea.title}
                    </strong>
                    <small className="mt-0.5 block text-[10px] text-[var(--ih-subtle)]">
                      {idea.id} · {idea.departmentName}
                    </small>
                  </span>
                </Link>
              </td>
              <td className="px-4 py-4">
                <IdeaStatusBadge status={idea.status} />
              </td>
              <td className="px-4 py-4">{formatIdeaDate(idea.updatedAt)}</td>
              <td className="px-4 py-4">
                <div className="flex items-center justify-end gap-0.5">
                  <IconActionButton
                    icon={Eye}
                    label={t("table.viewDetail", { title: idea.title })}
                    to={detailPath(idea.id)}
                    tone="sky"
                  />
                  {onEditOverview ? (
                    <IconActionButton
                      icon={Pencil}
                      label={t("table.editIdea", { title: idea.title })}
                      tone="violet"
                      onPress={() => onEditOverview(idea)}
                    />
                  ) : null}
                  <IconActionButton
                    icon={Trash2}
                    label={t("table.deleteIdea", { title: idea.title })}
                    tone="rose"
                    onPress={() => {
                      if (window.confirm(t("table.deleteConfirm", { title: idea.title }))) {
                        ideaService.remove(idea.id);
                      }
                    }}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}