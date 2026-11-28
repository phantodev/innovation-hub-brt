import {
  ChevronRight,
  ClipboardList,
  Code2,
  FileText,
  Info,
  Lightbulb,
  MessageSquare,
  Rocket,
  Sparkles,
} from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { ideaService } from "@/services/ideaService";
import { projectService } from "@/services/projectService";

import type { InnovationIdeaRow } from "../types";
import { HeroArtwork } from "./HeroArtwork";
import { IdeaStatusBadge } from "./IdeaStatusBadge";
import { InnovationHubShell } from "./InnovationHubShell";
import { StatCard } from "./shared/StatCard";

function formatIdeaDate(iso: string): string {
  return new Date(iso)
    .toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
    .replace(".", "");
}

function RecentIdeasTable({ ideas }: { ideas: InnovationIdeaRow[] }) {
  const { t } = useTranslation("innovationHub");

  if (!ideas.length) {
    return (
      <div className="px-6 py-12 text-center text-sm text-[var(--ih-muted)]">
        <Lightbulb className="mx-auto mb-2 size-8 text-[var(--ih-brand)]" aria-hidden />
        <p>{t("dashboard.emptyIdeas")}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[var(--ih-border)] bg-[var(--ih-bg)] text-[10px] font-semibold uppercase tracking-wide text-[var(--ih-muted)]">
            <th className="px-5 py-3 pl-6">{t("table.idea")}</th>
            <th className="px-4 py-3">{t("table.status")}</th>
            <th className="px-4 py-3">{t("table.updated")}</th>
            <th className="w-10 px-4 py-3" aria-hidden />
          </tr>
        </thead>
        <tbody>
          {ideas.map((idea) => (
            <tr
              key={idea.id}
              className="border-b border-[var(--ih-border)] text-xs text-[var(--ih-muted)] last:border-0 hover:bg-[var(--ih-bg)]"
            >
              <td className="px-5 py-4 pl-6">
                <div className="flex min-w-[175px] items-center gap-2.5 whitespace-normal">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--ih-border)] bg-[var(--ih-panel)] text-[var(--ih-muted)]">
                    <FileText className="size-4" aria-hidden />
                  </span>
                  <span>
                    <strong className="block text-xs font-semibold leading-snug text-[var(--ih-text)]">
                      {idea.title}
                    </strong>
                    <small className="mt-0.5 block text-[10px] text-[var(--ih-subtle)]">
                      {idea.id} · {idea.department}
                    </small>
                  </span>
                </div>
              </td>
              <td className="px-4 py-4">
                <IdeaStatusBadge status={idea.status} />
              </td>
              <td className="px-4 py-4">{formatIdeaDate(idea.updated)}</td>
              <td className="px-4 py-4 text-[var(--ih-subtle)]">
                <ChevronRight className="size-4" aria-hidden />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InnovationHubDashboard() {
  const { t } = useTranslation("innovationHub");
  const ideas = ideaService.useList();
  const ideaRows: InnovationIdeaRow[] = useMemo(
    () =>
      ideas.map((idea) => ({
        id: idea.id,
        title: idea.title,
        department: idea.departmentName,
        status: idea.status,
        updated: idea.updatedAt,
      })),
    [ideas],
  );

  const stats = useMemo(() => {
    const inDiscovery = ideas.filter((x) =>
      ["IN_DISCOVERY", "WAITING_INFORMATION"].includes(x.status),
    ).length;
    const inReview = ideas.filter((x) =>
      ["WAITING_APPROVAL", "READY_FOR_SPECIFICATION", "GENERATING_SPECIFICATION", "CHANGES_REQUESTED"].includes(
        x.status,
      ),
    ).length;
    const projectsById = new Map(projectService.list().map((p) => [p.id, p]));
    const inDevelopment = ideas.filter((idea) => {
      if (!idea.projectId) return false;
      const project = projectsById.get(idea.projectId);
      return (
        project &&
        !["APPROVED_BACKLOG", "DEPLOYED", "BLOCKED", "CANCELLED"].includes(project.status)
      );
    }).length;
    const deployed =
      ideas.filter((x) => x.status === "APPROVED").length +
      projectService.list().filter((p) => p.status === "DEPLOYED").length;
    return [
      { key: "myIdeas", value: ideas.length, icon: Lightbulb, tone: "" },
      { key: "inDiscovery", value: inDiscovery, icon: MessageSquare, tone: "blue" },
      { key: "inReview", value: inReview, icon: ClipboardList, tone: "amber" },
      { key: "inDevelopment", value: inDevelopment, icon: Code2, tone: "" },
      { key: "deployed", value: deployed, icon: Rocket, tone: "green" },
    ] as const;
  }, [ideas]);

  const recent = [...ideaRows]
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 4);

  const journeySteps = ["step1", "step2", "step3", "step4"] as const;

  return (
    <InnovationHubShell className="w-full">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ih-brand)]">
            {t("dashboard.eyebrow")}
          </p>
          <h1 className="text-[30px] font-bold leading-tight tracking-tight text-[var(--ih-text)]">
            {t("dashboard.greeting")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ih-muted)]">
            {t("dashboard.subtitle")}
          </p>
        </div>
      </header>

      <section className="relative flex min-h-[236px] items-center overflow-hidden rounded-[15px] bg-linear-to-br from-[#30266e] via-[#4837b3] to-[#5545ca] px-8 py-8 text-white shadow-[0_6px_20px_#4b38b313] md:px-[34px]">
        <div className="relative z-10 max-w-[540px]">
          <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d9d3ff]">
            <Sparkles className="size-4" aria-hidden />
            {t("hero.kicker")}
          </p>
          <h2 className="max-w-md text-[33px] font-semibold leading-tight tracking-tight">
            {t("hero.title")}
          </h2>
          <p className="mt-3 max-w-[420px] text-[13px] leading-relaxed text-[#e2ddfb]">
            {t("hero.body")}
          </p>
          <Link
            to={innovationPaths.collaborator.newIdea}
            className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#4230b6] transition hover:bg-[#f1efff]"
          >
            {t("hero.cta")}
          </Link>
        </div>
        <HeroArtwork />
      </section>

      <div className="mt-7 mb-3.5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-[var(--ih-text)]">
            {t("stats.sectionTitle")}
          </h2>
          <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("stats.sectionSubtitle")}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            icon={stat.icon}
            tone={stat.tone || undefined}
            value={stat.value}
            label={t(`stats.${stat.key}`)}
          />
        ))}
      </div>

      <div className="mt-6 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_284px]">
        <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] shadow-[0_2px_5px_#19234105]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-transparent px-5 py-4">
            <div>
              <h2 className="text-base font-bold tracking-tight text-[var(--ih-text)]">
                {t("recent.title")}
              </h2>
              <p className="mt-1 text-xs text-[var(--ih-muted)]">{t("recent.subtitle")}</p>
            </div>
            <Link
              to={innovationPaths.collaborator.ideas}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ih-brand)]"
            >
              {t("recent.viewAll")}
              <ChevronRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <RecentIdeasTable ideas={recent} />
        </section>

        <aside className="hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-5 shadow-[0_2px_5px_#19234105] xl:block">
          <h2 className="text-[15px] font-bold tracking-tight text-[var(--ih-text)]">
            {t("journey.title")}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ih-muted)]">
            {t("journey.subtitle")}
          </p>
          <ol className="mt-5 flex flex-col">
            {journeySteps.map((stepKey, index) => (
              <li key={stepKey} className="relative flex gap-3 pb-5 last:pb-0">
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${
                    index === 0
                      ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]"
                      : "bg-[var(--ih-soft)] text-[var(--ih-muted)]"
                  }`}
                >
                  0{index + 1}
                </span>
                <div>
                  <strong className="block text-xs font-semibold text-[var(--ih-text)]">
                    {t(`journey.${stepKey}Title`)}
                  </strong>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--ih-muted)]">
                    {t(`journey.${stepKey}Body`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="my-5 h-px bg-[var(--ih-border)]" />
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--ih-muted)]">
            <Info className="mt-0.5 size-4 shrink-0 text-[var(--ih-brand)]" aria-hidden />
            {t("journey.help")}
          </p>
        </aside>
      </div>

      <footer className="mt-6 flex flex-col justify-between gap-2 text-[11px] text-[var(--ih-subtle)] sm:flex-row">
        <span>{t("footer.portal")}</span>
        <span>{t("footer.demo")}</span>
      </footer>
    </InnovationHubShell>
  );
}