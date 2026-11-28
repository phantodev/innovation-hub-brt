import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { ideaService } from "@/services/ideaService";
import { requirementService } from "@/services/requirementService";

import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { PageHeader } from "../components/shared/PageHeader";

export function RequirementsFullPage() {
  const { t } = useTranslation("innovationHub");
  const { ideaId } = useParams<{ ideaId: string }>();
  const idea = ideaId ? ideaService.getById(ideaId) : undefined;
  const requirements = ideaId ? requirementService.listByIdea(ideaId) : [];
  const [activeId, setActiveId] = useState(requirements[0]?.id ?? "");

  const active = requirements.find((r) => r.id === activeId) ?? requirements[0];
  const version = active ? requirementService.getVersion(active.currentVersionId) : undefined;

  if (!idea || !ideaId) {
    return (
      <InnovationHubLayout>
        <p className="text-sm text-[var(--ih-muted)]">{t("form.notFound")}</p>
      </InnovationHubLayout>
    );
  }

  return (
    <InnovationHubLayout>
      <PageHeader title={t("requirements.title")} subtitle={idea.title} />
      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-3">
          <p className="mb-2 text-[10px] font-bold uppercase text-[var(--ih-muted)]">{t("requirements.sections")}</p>
          <ul className="space-y-1">
            {requirements.map((req) => (
              <li key={req.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(req.id)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                    active?.id === req.id
                      ? "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]"
                      : "text-[var(--ih-muted)] hover:bg-[var(--ih-soft)]"
                  }`}
                >
                  {req.code}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <article className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-6">
          {active ? (
            <>
              <h2 className="text-lg font-bold text-[var(--ih-text)]">
                {active.code} — {active.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--ih-muted)]">{active.summary}</p>
              {version ? (
                <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-[var(--ih-bg)] p-4 text-xs leading-relaxed text-[var(--ih-text)]">
                  {version.content}
                </pre>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-[var(--ih-muted)]">{t("ideaDetail.noRequirements")}</p>
          )}
        </article>
      </div>
    </InnovationHubLayout>
  );
}