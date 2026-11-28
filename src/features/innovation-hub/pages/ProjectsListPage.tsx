import { FolderKanban } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { departmentService } from "@/services/departmentService";
import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { EmptyState } from "../components/shared/EmptyState";
import { PageHeader } from "../components/shared/PageHeader";
import { useDemoCatalog } from "../hooks/use-demo-catalog";
import { formatIdeaDate } from "../utils/format-date";

export function ProjectsListPage() {
  const { t } = useTranslation("innovationHub");
  const projects = useDemoCatalog((s) => s.projects);

  return (
    <InnovationHubLayout>
      <PageHeader title={t("projects.title")} subtitle={t("projects.subtitle")} />
      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title={t("projects.empty")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => {
            const dept = departmentService.getById(project.departmentId);
            return (
              <Link
                key={project.id}
                to={innovationPaths.collaborator.projectDetail(project.id)}
                className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-5 shadow-[0_2px_5px_#19234105] transition hover:border-[var(--ih-brand)]"
              >
                <p className="text-xs text-[var(--ih-subtle)]">{project.id}</p>
                <h2 className="mt-1 text-base font-bold text-[var(--ih-text)]">{project.name}</h2>
                <p className="mt-1 text-xs text-[var(--ih-muted)]">{dept?.name ?? project.departmentId}</p>
                <div className="mt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ih-soft)]">
                    <div
                      className="h-full rounded-full bg-[var(--ih-green)]"
                      style={{ width: `${project.progressPercent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[var(--ih-muted)]">
                    {t("projects.progress", { value: project.progressPercent })} · {formatIdeaDate(project.updatedAt)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </InnovationHubLayout>
  );
}