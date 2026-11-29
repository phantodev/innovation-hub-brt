import { Tabs } from "@heroui/react";
import { FileText, MessageSquare } from "lucide-react";
import { useEffect, useMemo, useState, type Key, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams, useSearchParams } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { ideaService } from "@/services/ideaService";
import { IdeaStatusBadge } from "../components/IdeaStatusBadge";
import { IdeaChangeHistoryTab } from "../components/history/IdeaChangeHistoryTab";
import { IdeaModulesTab } from "../components/modules/IdeaModulesTab";
import { IdeaObservationsTab } from "../components/observations/IdeaObservationsTab";
import { IdeaRequirementsTab } from "../components/requirements/IdeaRequirementsTab";
import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { EmptyState } from "../components/shared/EmptyState";
import { PageHeader } from "../components/shared/PageHeader";
import { formatIdeaDate } from "../utils/format-date";

type Tab = "overview" | "requirements" | "modules" | "observations" | "files" | "history";

export function IdeaDetailPage() {
  const { t } = useTranslation("innovationHub");
  const { ideaId } = useParams<{ ideaId: string }>();
  const ideas = ideaService.useList();
  const idea = useMemo(
    () => (ideaId ? ideas.find((i) => i.id === ideaId) : undefined),
    [ideas, ideaId],
  );
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    const requested = searchParams.get("tab");
    if (
      requested === "overview" ||
      requested === "requirements" ||
      requested === "modules" ||
      requested === "observations" ||
      requested === "files" ||
      requested === "history"
    ) {
      setTab(requested);
    }
  }, [searchParams]);
  const showInterviewCta = useMemo(() => {
    if (!idea) return false;
    return ["SUBMITTED", "IN_DISCOVERY", "WAITING_INFORMATION", "CHANGES_REQUESTED"].includes(
      idea.status,
    );
  }, [idea]);

  if (!idea || !ideaId) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: t("ideaDetail.tabs.overview") },
    { id: "modules", label: t("ideaDetail.tabs.modules") },
    { id: "requirements", label: t("ideaDetail.tabs.requirements") },
    { id: "observations", label: t("ideaDetail.tabs.observations") },
    { id: "files", label: t("ideaDetail.tabs.files") },
    { id: "history", label: t("ideaDetail.tabs.history") },
  ];

  function handleTabChange(key: Key) {
    setTab(key as Tab);
  }

  return (
    <InnovationHubLayout>
      <PageHeader
        breadcrumbs={[
          { label: t("ideas.title"), to: innovationPaths.collaborator.ideas },
          { label: t("ideaDetail.title") },
        ]}
        title={idea.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <IdeaStatusBadge status={idea.status} />
            <span>
              {idea.departmentName} · {t("ideaDetail.updated", { date: formatIdeaDate(idea.updatedAt) })}
            </span>
          </span>
        }
        actions={
          showInterviewCta ? (
            <Link
              to={innovationPaths.collaborator.ideaInterview(ideaId)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
            >
              <MessageSquare className="size-4" aria-hidden />
              {t("ideaDetail.interviewCta")}
            </Link>
          ) : undefined
        }
      />

      <Tabs
        orientation="horizontal"
        selectedKey={tab}
        onSelectionChange={handleTabChange}
        className="nexu-pill-tabs nexu-pill-tabs--menu mb-4"
      >
        <Tabs.ListContainer>
          <Tabs.List
            aria-label={t("ideaDetail.tabsAriaLabel")}
            className="!inline-flex !w-auto !flex-row !flex-wrap !items-center"
          >
            {tabs.map((item) => (
              <Tabs.Tab key={item.id} id={item.id} className="!w-auto shrink-0">
                {item.label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      {tab === "modules" ? (
        <IdeaModulesTab ideaId={ideaId} ideaStatus={idea.status} />
      ) : tab === "requirements" ? (
        <IdeaRequirementsTab ideaId={ideaId} idea={idea} />
      ) : tab === "observations" ? (
        <IdeaObservationsTab
          ideaId={ideaId}
          submitterUserId={idea.submitterUserId}
          ideaStatus={idea.status}
        />
      ) : tab === "history" ? (
        <IdeaChangeHistoryTab ideaId={ideaId} />
      ) : tab === "overview" ? (
        <IdeaDetailPanel title={t("ideaDetail.tabs.overview")} subtitle={t("ideaDetail.overviewHint")}>
          <dl className="flex flex-col gap-5 text-sm text-[var(--ih-muted)]">
            <Field label={t("form.problem")} value={idea.problem} />
            <Field label={t("form.impact")} value={idea.impact} />
            {idea.solution ? <Field label={t("form.solution")} value={idea.solution} /> : null}
            {idea.beneficiaries ? <Field label={t("form.beneficiaries")} value={idea.beneficiaries} /> : null}
          </dl>
        </IdeaDetailPanel>
      ) : (
        <IdeaDetailPanel title={t("ideaDetail.tabs.files")} subtitle={t("ideaDetail.filesHint")}>
          <EmptyState
            icon={FileText}
            title={t("ideaDetail.filesEmpty")}
            description={t("ideaDetail.filesEmptyHint")}
          />
        </IdeaDetailPanel>
      )}
    </InnovationHubLayout>
  );
}

function IdeaDetailPanel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
      <div className="border-b border-[var(--ih-border)] bg-[var(--surface)] px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--ih-text)]">{title}</h2>
            <p className="mt-1 text-xs text-[var(--ih-muted)]">{subtitle}</p>
          </div>
          {action}
        </div>
      </div>
      <div className="bg-[var(--surface)] px-5 py-5">{children}</div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-[var(--ih-text)]">{label}</dt>
      <dd className="mt-1 leading-relaxed">{value}</dd>
    </div>
  );
}
