import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { ideaService } from "@/services/ideaService";

import { IdeaStatusBadge } from "../../components/IdeaStatusBadge";
import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { PageHeader } from "../../components/shared/PageHeader";

import { useDemoCatalog } from "../../hooks/use-demo-catalog";

import { ApprovalModal } from "./ApprovalModal";

export function ApprovalsPage() {
  const { t } = useTranslation("innovationHub");
  const ideas = useDemoCatalog((s) => s.ideas);
  const specifications = useDemoCatalog((s) => s.specifications);
  const queue = useMemo(
    () =>
      ideas
        .filter((i) => i.status === "WAITING_APPROVAL")
        .map((idea) => ({
          idea,
          specification: specifications.find((sp) => sp.ideaId === idea.id),
        })),
    [ideas, specifications],
  );
  const [modalIdeaId, setModalIdeaId] = useState<string | null>(null);

  const modalIdea = modalIdeaId ? ideaService.getById(modalIdeaId) : undefined;

  return (
    <InnovationHubLayout>
      <PageHeader title={t("adminApprovals.title")} subtitle={t("adminApprovals.subtitle")} />
      {queue.length === 0 ? (
        <p className="text-sm text-[var(--ih-muted)]">{t("adminApprovals.empty")}</p>
      ) : (
        <ul className="space-y-3">
          {queue.map(({ idea }) => (
            <li
              key={idea.id}
              className="flex flex-col gap-3 rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <IdeaStatusBadge status={idea.status} />
                <h2 className="mt-2 text-base font-bold text-[var(--ih-text)]">{idea.title}</h2>
                <p className="text-xs text-[var(--ih-muted)]">{idea.id}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setModalIdeaId(idea.id)}
                  className="rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
                >
                  {t("adminApprovals.decide")}
                </button>
                <Link
                  to={innovationPaths.admin.ideaDetail(idea.id)}
                  className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold"
                >
                  {t("adminApprovals.analyze")}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {modalIdea && modalIdeaId ? (
        <ApprovalModal
          ideaId={modalIdeaId}
          ideaTitle={modalIdea.title}
          onClose={() => setModalIdeaId(null)}
          onDone={() => setModalIdeaId(null)}
        />
      ) : null}
    </InnovationHubLayout>
  );
}