import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { approvalService } from "@/services/approvalService";
import { ideaService } from "@/services/ideaService";
import { requirementService } from "@/services/requirementService";

import { IdeaStatusBadge } from "../../components/IdeaStatusBadge";
import { IhTextAreaField } from "../../components/shared/ih-form-fields";
import { InnovationHubLayout } from "../../components/InnovationHubLayout";
import { PageHeader } from "../../components/shared/PageHeader";
import { DEMO_ADMIN_USER_ID } from "../../hooks/use-collaborator-id";
import { useDemoCatalog } from "../../hooks/use-demo-catalog";

type Tab = "overview" | "requirements" | "actions";

export function AdminIdeaDetailPage() {
  const { t } = useTranslation("innovationHub");
  const { ideaId } = useParams<{ ideaId: string }>();
  const idea = useDemoCatalog((s) => (ideaId ? s.ideas.find((i) => i.id === ideaId) : undefined));
  const enriched = ideaId && idea ? ideaService.getById(ideaId) : undefined;
  const [tab, setTab] = useState<Tab>("overview");
  const [notes, setNotes] = useState("");
  const requirements = ideaId ? requirementService.listByIdea(ideaId) : [];
  const canApprove = enriched?.status === "WAITING_APPROVAL";

  if (!idea || !ideaId || !enriched) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  function approve() {
    approvalService.approve(ideaId!, DEMO_ADMIN_USER_ID, notes || undefined);
    setNotes("");
  }

  function reject() {
    approvalService.reject(ideaId!, DEMO_ADMIN_USER_ID, notes || undefined);
    setNotes("");
  }

  return (
    <InnovationHubLayout>
      <PageHeader title={enriched.title} subtitle={t("adminIdeaDetail.subtitle")} eyebrow={enriched.id} />
      <IdeaStatusBadge status={enriched.status} />
      <div className="mt-4 flex flex-wrap gap-2">
        {(["overview", "requirements", "actions"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === id ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]" : "text-[var(--ih-muted)]"
            }`}
          >
            {t(`adminIdeaDetail.tabs.${id}`)}
          </button>
        ))}
      </div>
      <section className="mt-4 rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-6 text-sm">
        {tab === "overview" ? (
          <>
            <p className="text-[var(--ih-muted)]">{enriched.problem}</p>
            <p className="mt-3 text-[var(--ih-muted)]">{enriched.impact}</p>
            <Link
              to={innovationPaths.admin.ideaSpecifications(ideaId)}
              className="mt-4 inline-block text-xs font-semibold text-[var(--ih-brand)]"
            >
              {t("adminIdeaDetail.viewSpecs")}
            </Link>
          </>
        ) : null}
        {tab === "requirements" ? (
          <ul className="space-y-2">
            {requirements.map((r) => (
              <li key={r.id} className="rounded-lg border border-[var(--ih-border)] p-3">
                {r.code} — {r.title}
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "actions" ? (
          <div>
            <p className="text-xs text-[var(--ih-muted)]">{t("adminIdeaDetail.actionsHint")}</p>
            <div className="mt-3">
              <IhTextAreaField
                label={t("adminIdeaDetail.notesPlaceholder")}
                value={notes}
                onChange={setNotes}
                placeholder={t("adminIdeaDetail.notesPlaceholder")}
                rows={3}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!canApprove}
                onClick={approve}
                className="rounded-lg bg-[var(--ih-green)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                {t("adminIdeaDetail.approve")}
              </button>
              <button
                type="button"
                disabled={!canApprove}
                onClick={reject}
                className="rounded-lg bg-[var(--ih-red,#b42318)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                {t("adminIdeaDetail.reject")}
              </button>
            </div>
            {!canApprove ? (
              <p className="mt-2 text-xs text-[var(--ih-amber)]">{t("adminIdeaDetail.notEligible")}</p>
            ) : null}
          </div>
        ) : null}
      </section>
    </InnovationHubLayout>
  );
}