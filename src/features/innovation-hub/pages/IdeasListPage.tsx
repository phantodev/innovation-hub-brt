import { Tabs } from "@heroui/react";
import { ClipboardList, Code2, Lightbulb, MessageSquare, Plus, Rocket, Search } from "lucide-react";
import { useMemo, useState, type Key } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { env } from "@/config/env";
import { innovationPaths } from "@/config/innovation-paths";
import type { IdeaListItem, IdeaListFilters } from "@/services/ideaService";
import { ideaService } from "@/services/ideaService";
import { projectService } from "@/services/projectService";

import { IdeaCreateDrawer } from "../components/ideas/IdeaCreateDrawer";
import { IdeaOverviewEditDrawer } from "../components/ideas/IdeaOverviewEditDrawer";
import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { IdeasDataTable } from "../components/shared/IdeasDataTable";
import { EmptyState } from "../components/shared/EmptyState";
import { PageHeader } from "../components/shared/PageHeader";
import { IhSearchField } from "../components/shared/ih-form-fields";
import { StatCard } from "../components/shared/StatCard";
import { useCollaboratorId } from "../hooks/use-collaborator-id";
import {
  IDEA_LIFECYCLE_STATUSES,
  type IdeaLifecycleStatus,
  type IdeaStatus,
  type ProjectStatus,
} from "../domain/status";

const PROJECT_IN_DEVELOPMENT: ProjectStatus[] = [
  "PLANNING",
  "PROTOTYPING",
  "IN_DEVELOPMENT",
  "IN_TESTING",
  "IN_REVIEW",
  "STAGING",
  "WAITING_RELEASE",
];

const LEGACY_STATUS_FILTERS: Array<{ value: IdeaStatus | "ALL"; labelKey: string }> = [
  { value: "ALL", labelKey: "ideas.filterAll" },
  { value: "DRAFT", labelKey: "status.draft" },
  { value: "IN_DISCOVERY", labelKey: "status.inDiscovery" },
  { value: "WAITING_APPROVAL", labelKey: "status.waitingApproval" },
  { value: "APPROVED", labelKey: "status.approved" },
];

const LIFECYCLE_STATUS_FILTERS: Array<{ value: IdeaLifecycleStatus | "ALL"; labelKey: string }> = [
  { value: "ALL", labelKey: "ideas.filterAll" },
  ...IDEA_LIFECYCLE_STATUSES.map((value) => ({
    value,
    labelKey:
      value === "DRAFT"
        ? "status.draft"
        : value === "PROTOTYPED"
          ? "status.prototyped"
          : value === "IN_DEVELOPMENT"
            ? "status.inDevelopmentLifecycle"
            : value === "WAITING_ADJUSTMENTS"
              ? "status.waitingAdjustments"
              : value === "PUBLISHED"
                ? "status.published"
                : "status.deliveredLifecycle",
  })),
];

export function IdeasListPage() {
  const { t } = useTranslation("innovationHub");
  const navigate = useNavigate();
  const collaboratorId = useCollaboratorId();
  const [statusFilter, setStatusFilter] = useState<IdeaStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const listFilters = useMemo((): IdeaListFilters | undefined => {
    if (env.useMockApi) return undefined;
    return {
      statusFilter,
      q: search.trim() || undefined,
    };
  }, [search, statusFilter]);
  const allIdeas = ideaService.useList(listFilters);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<IdeaListItem | null>(null);

  const myIdeas = useMemo(() => {
    if (!env.useMockApi) return allIdeas;
    return allIdeas.filter((i) => i.submitterUserId === collaboratorId);
  }, [allIdeas, collaboratorId]);

  const filtered = useMemo(() => {
    if (!env.useMockApi) return myIdeas;
    const q = search.trim().toLowerCase();
    return myIdeas.filter((idea) => {
      if (statusFilter !== "ALL" && idea.status !== statusFilter) return false;
      if (!q) return true;
      return (
        idea.title.toLowerCase().includes(q) ||
        idea.id.toLowerCase().includes(q) ||
        idea.departmentName.toLowerCase().includes(q)
      );
    });
  }, [myIdeas, search, statusFilter]);

  const stats = useMemo(() => {
    if (!env.useMockApi) {
      return {
        total: myIdeas.length,
        discovery: myIdeas.filter((x) => x.status === "PROTOTYPED").length,
        review: myIdeas.filter((x) => x.status === "WAITING_ADJUSTMENTS").length,
        inDevelopment: myIdeas.filter((x) => x.status === "IN_DEVELOPMENT").length,
        approved: myIdeas.filter((x) => x.status === "PUBLISHED").length,
        delivered: myIdeas.filter((x) => x.status === "DELIVERED").length,
      };
    }
    const discovery = myIdeas.filter((x) =>
      ["IN_DISCOVERY", "WAITING_INFORMATION"].includes(x.status),
    ).length;
    const review = myIdeas.filter((x) =>
      ["WAITING_APPROVAL", "READY_FOR_SPECIFICATION", "CHANGES_REQUESTED"].includes(x.status),
    ).length;
    const approved = myIdeas.filter((x) => x.status === "APPROVED").length;
    const projectsById = new Map(projectService.list().map((p) => [p.id, p]));
    const inDevelopment = myIdeas.filter((idea) => {
      if (!idea.projectId) return false;
      const project = projectsById.get(idea.projectId);
      return project ? PROJECT_IN_DEVELOPMENT.includes(project.status) : false;
    }).length;
    return { total: myIdeas.length, discovery, review, inDevelopment, approved, delivered: approved };
  }, [myIdeas]);

  function handleStatusFilterChange(key: Key) {
    setStatusFilter(key as IdeaStatus | "ALL");
  }

  return (
    <InnovationHubLayout>
      <PageHeader
        title={t("ideas.title")}
        subtitle={t("ideas.subtitle")}
        actions={
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" aria-hidden />
            {t("ideas.newCta")}
          </button>
        }
      />

      <IdeaCreateDrawer
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(ideaId) => navigate(innovationPaths.collaborator.ideaDetail(ideaId))}
      />

      {editingIdea ? (
        <IdeaOverviewEditDrawer
          ideaId={editingIdea.id}
          open={Boolean(editingIdea)}
          onOpenChange={(open) => {
            if (!open) setEditingIdea(null);
          }}
          values={{
            title: editingIdea.title,
            problem: editingIdea.problem,
            impact: editingIdea.impact,
            solution: editingIdea.solution,
            beneficiaries: editingIdea.beneficiaries,
          }}
        />
      ) : null}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard icon={Lightbulb} label={t("stats.myIdeas")} value={stats.total} />
        <StatCard icon={MessageSquare} tone="blue" label={t("stats.inDiscovery")} value={stats.discovery} />
        <StatCard icon={ClipboardList} tone="amber" label={t("stats.inReview")} value={stats.review} />
        <StatCard icon={Code2} label={t("stats.inDevelopment")} value={stats.inDevelopment} />
        <StatCard
          icon={Rocket}
          tone="green"
          label={t("stats.deployed")}
          value={env.useMockApi ? stats.approved : stats.delivered}
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] shadow-[0_2px_5px_#19234105]">
        <div className="flex flex-col gap-3 border-b border-[var(--ih-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            orientation="horizontal"
            selectedKey={statusFilter}
            onSelectionChange={handleStatusFilterChange}
            className="nexu-pill-tabs nexu-pill-tabs--menu min-w-0 max-w-full shrink-0"
          >
            <Tabs.ListContainer>
              <Tabs.List
                aria-label={t("ideas.filterAriaLabel")}
                className="!inline-flex !w-auto !flex-row !flex-wrap !items-center"
              >
                {(env.useMockApi ? LEGACY_STATUS_FILTERS : LIFECYCLE_STATUS_FILTERS).map(({ value, labelKey }) => (
                  <Tabs.Tab key={value} id={value} className="!w-auto shrink-0">
                    {t(labelKey)}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
          <IhSearchField
            className="w-full sm:max-w-xs"
            value={search}
            onChange={setSearch}
            placeholder={t("ideas.searchPlaceholder")}
            prefix={
              <Search
                className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-[var(--ih-muted)]"
                aria-hidden
              />
            }
          />
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={Lightbulb} title={t("ideas.empty")} description={t("ideas.emptyHint")} />
        ) : (
          <IdeasDataTable
            ideas={filtered}
            detailPath={innovationPaths.collaborator.ideaDetail}
            onEditOverview={setEditingIdea}
          />
        )}
      </section>
    </InnovationHubLayout>
  );
}