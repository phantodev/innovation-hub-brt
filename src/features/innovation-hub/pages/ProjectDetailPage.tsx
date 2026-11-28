import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { departmentService } from "@/services/departmentService";
import { ideaService } from "@/services/ideaService";
import { projectService } from "@/services/projectService";

import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { PageHeader } from "../components/shared/PageHeader";
import { formatDateTime, formatIdeaDate } from "../utils/format-date";

export function ProjectDetailPage() {
  const { t } = useTranslation("innovationHub");
  const { projectId } = useParams<{ projectId: string }>();
  const project = projectId ? projectService.getById(projectId) : undefined;
  const idea = project ? ideaService.getById(project.ideaId) : undefined;
  const dept = project ? departmentService.getById(project.departmentId) : undefined;

  if (!project || !projectId) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  const stages = [
    "REQUIREMENTS",
    "SPECIFICATION",
    "APPROVAL",
    "PLANNING",
    "PROTOTYPING",
    "BACKEND",
    "FRONTEND",
    "TESTING",
    "HOMOLOGATION",
    "RELEASE",
  ] as const;

  const currentIndex = stages.indexOf(project.currentStage);

  return (
    <InnovationHubLayout>
      <PageHeader title={project.name} subtitle={t("projectDetail.subtitle")} eyebrow={project.id} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-6">
          <h2 className="text-sm font-bold text-[var(--ih-text)]">{t("projectDetail.summary")}</h2>
          <dl className="mt-4 space-y-2 text-sm text-[var(--ih-muted)]">
            <div className="flex justify-between gap-4">
              <dt>{t("projectDetail.status")}</dt>
              <dd className="font-semibold text-[var(--ih-text)]">{project.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{t("form.department")}</dt>
              <dd>{dept?.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{t("projectDetail.updated")}</dt>
              <dd>{formatDateTime(project.updatedAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{t("projectDetail.progress")}</dt>
              <dd>{project.progressPercent}%</dd>
            </div>
          </dl>
          {idea ? (
            <Link
              to={innovationPaths.collaborator.ideaDetail(idea.id)}
              className="mt-4 inline-block text-xs font-semibold text-[var(--ih-brand)]"
            >
              {t("projectDetail.viewIdea", { title: idea.title })}
            </Link>
          ) : null}
        </section>
        <section className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-6">
          <h2 className="text-sm font-bold text-[var(--ih-text)]">{t("projectDetail.timeline")}</h2>
          <ol className="mt-4 space-y-2">
            {stages.map((stage, index) => (
              <li
                key={stage}
                className={`flex items-center gap-2 text-xs ${
                  index <= currentIndex ? "text-[var(--ih-text)]" : "text-[var(--ih-subtle)]"
                }`}
              >
                <span
                  className={`size-2 rounded-full ${
                    index < currentIndex
                      ? "bg-[var(--ih-green)]"
                      : index === currentIndex
                        ? "bg-[var(--ih-brand)]"
                        : "bg-[var(--ih-border)]"
                  }`}
                />
                {t(`projectDetail.stages.${stage}` as never, { defaultValue: stage })}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[10px] text-[var(--ih-subtle)]">
            {t("projectDetail.lastUpdate", { date: formatIdeaDate(project.updatedAt) })}
          </p>
        </section>
      </div>
    </InnovationHubLayout>
  );
}