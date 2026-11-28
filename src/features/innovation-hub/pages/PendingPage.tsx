import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { ideaService } from "@/services/ideaService";
import { interviewService } from "@/services/interviewService";

import { InnovationHubLayout } from "../components/InnovationHubLayout";
import { IhTextAreaField } from "../components/shared/ih-form-fields";
import { EmptyState } from "../components/shared/EmptyState";
import { PageHeader } from "../components/shared/PageHeader";
import { useDemoCatalog } from "../hooks/use-demo-catalog";

export function PendingPage() {
  const { t } = useTranslation("innovationHub");
  const pending = useDemoCatalog((s) => s.pendingQuestions.filter((q) => q.status === "OPEN"));
  const [answers, setAnswers] = useState<Record<string, string>>({});

  function submit(questionId: string) {
    const answer = answers[questionId]?.trim();
    if (!answer) return;
    interviewService.answerPending(questionId, answer);
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }

  return (
    <InnovationHubLayout>
      <PageHeader title={t("pending.title")} subtitle={t("pending.subtitle")} />
      {pending.length === 0 ? (
        <EmptyState icon={HelpCircle} title={t("pending.empty")} description={t("pending.emptyHint")} />
      ) : (
        <ul className="space-y-4">
          {pending.map((q) => {
            const idea = ideaService.getById(q.ideaId);
            return (
              <li
                key={q.id}
                className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] p-5 shadow-[0_2px_5px_#19234105]"
              >
                <p className="text-xs font-semibold text-[var(--ih-brand)]">
                  {idea?.title ?? q.ideaId}
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--ih-text)]">{q.question}</p>
                {q.context ? <p className="mt-1 text-xs text-[var(--ih-muted)]">{q.context}</p> : null}
                <div className="mt-3">
                  <IhTextAreaField
                    label={t("pending.answerPlaceholder")}
                    value={answers[q.id] ?? ""}
                    onChange={(next) => setAnswers((prev) => ({ ...prev, [q.id]: next }))}
                    placeholder={t("pending.answerPlaceholder")}
                    rows={3}
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => submit(q.id)}
                    className="rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    {t("pending.submit")}
                  </button>
                  <Link
                    to={innovationPaths.collaborator.ideaDetail(q.ideaId)}
                    className="rounded-lg border border-[var(--ih-border)] px-4 py-2 text-sm font-semibold"
                  >
                    {t("pending.viewIdea")}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </InnovationHubLayout>
  );
}