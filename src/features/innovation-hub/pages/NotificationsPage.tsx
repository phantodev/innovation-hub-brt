import { Bell } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { notificationService } from "@/services/notificationService";

import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { EmptyState } from "../components/shared/EmptyState";
import { PageHeader } from "../components/shared/PageHeader";
import { useCollaboratorId } from "../hooks/use-collaborator-id";
import { useDemoCatalog } from "../hooks/use-demo-catalog";
import { formatDateTime } from "../utils/format-date";

export function NotificationsPage() {
  const { t } = useTranslation("innovationHub");
  const userId = useCollaboratorId();
  const notifications = useDemoCatalog((s) =>
    s.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  return (
    <InnovationHubLayout>
      <PageHeader
        title={t("notifications.title")}
        subtitle={t("notifications.subtitle")}
        actions={
          <button
            type="button"
            onClick={() => notificationService.markAllRead(userId)}
            className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold"
          >
            {t("notifications.markAll")}
          </button>
        }
      />
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title={t("notifications.empty")} />
      ) : (
        <ul className="divide-y divide-[var(--ih-border)] overflow-hidden rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between ${
                n.readAt ? "bg-transparent" : "bg-[var(--ih-brand-soft)]/30"
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-[var(--ih-text)]">{n.title}</p>
                <p className="mt-1 text-sm text-[var(--ih-muted)]">{n.body}</p>
                {n.ideaId ? (
                  <Link
                    to={innovationPaths.collaborator.ideaDetail(n.ideaId)}
                    className="mt-2 inline-block text-xs font-semibold text-[var(--ih-brand)]"
                  >
                    {t("notifications.viewIdea")}
                  </Link>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <time className="text-xs text-[var(--ih-subtle)]">{formatDateTime(n.createdAt)}</time>
                {!n.readAt ? (
                  <button
                    type="button"
                    onClick={() => notificationService.markRead(n.id)}
                    className="text-xs font-semibold text-[var(--ih-brand)]"
                  >
                    {t("notifications.markRead")}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </InnovationHubLayout>
  );
}