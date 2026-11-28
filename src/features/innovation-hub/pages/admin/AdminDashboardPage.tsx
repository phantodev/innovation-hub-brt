import { CheckCircle2, ClipboardList, Lightbulb, Users } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { approvalService } from "@/services/approvalService";
import { ideaService } from "@/services/ideaService";
import { userService } from "@/services/userService";

import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { IdeasDataTable } from "../../components/shared/IdeasDataTable";
import { PageHeader } from "../../components/shared/PageHeader";
import { StatCard } from "../../components/shared/StatCard";

export function AdminInnovationDashboardPage() {
  const { t } = useTranslation("innovationHub");
  const ideas = ideaService.useList();
  const queue = approvalService.queue();
  const users = userService.useListWithStatus();

  const stats = useMemo(() => {
    const waiting = ideas.filter((i) => i.status === "WAITING_APPROVAL").length;
    const discovery = ideas.filter((i) => i.status === "IN_DISCOVERY" || i.status === "WAITING_INFORMATION").length;
    const activeUsers = users.filter(
      (u) => u.status === "ACTIVE" || ("apiStatus" in u && u.apiStatus === "ACTIVE"),
    ).length;
    return {
      total: ideas.length,
      waiting,
      discovery,
      users: activeUsers,
    };
  }, [ideas, users]);

  const recent = [...ideas].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  return (
    <InnovationHubLayout>
      <PageHeader title={t("adminDashboard.title")} subtitle={t("adminDashboard.subtitle")} />
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={Lightbulb} label={t("adminDashboard.stats.demands")} value={stats.total} />
        <StatCard icon={ClipboardList} tone="amber" label={t("adminDashboard.stats.queue")} value={queue.length} />
        <StatCard icon={CheckCircle2} tone="blue" label={t("adminDashboard.stats.discovery")} value={stats.discovery} />
        <StatCard icon={Users} tone="green" label={t("adminDashboard.stats.users")} value={stats.users} />
      </div>
      <QueueCard to={innovationPaths.admin.approvals} t={t} />
      <section className="overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
        <div className="flex items-center justify-between border-b border-[var(--ih-border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--ih-text)]">{t("adminDashboard.recentDemands")}</h2>
          <Link to={innovationPaths.admin.ideas} className="text-xs font-semibold text-[var(--ih-brand)]">
            {t("recent.viewAll")}
          </Link>
        </div>
        <IdeasDataTable ideas={recent} detailPath={innovationPaths.admin.ideaDetail} />
      </section>
    </InnovationHubLayout>
  );
}

function QueueCard({ to, t }: { to: string; t: (k: string) => string }) {
  const queue = approvalService.queue();
  return (
    <Link
      to={to}
      className="mb-6 block rounded-xl border border-[var(--ih-border)] bg-[var(--ih-amber-soft)] p-4 text-sm transition hover:border-[var(--ih-amber)]"
    >
      <strong className="text-[var(--ih-text)]">{t("adminDashboard.approvalBanner")}</strong>
      <p className="mt-1 text-[var(--ih-muted)]">
        {t("adminDashboard.approvalBannerBody").replace("{{count}}", String(queue.length))}
      </p>
    </Link>
  );
}