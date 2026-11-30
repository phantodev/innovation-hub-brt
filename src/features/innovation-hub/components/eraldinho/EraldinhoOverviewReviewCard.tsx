import { env } from "@/config/env";
import { AlertCircle, Bot, CheckCircle2, Clock, Loader2, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SubtleChip } from "@/components/ui/SubtleChip";

import { formatIdeaDate } from "../../utils/format-date";
import type {
  EraldinhoOverviewFieldKey,
  EraldinhoOverviewReviewUiState,
  SuggestedOverviewDraft,
} from "../../domain/eraldinho-overview-review";
import { ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE, isEraldinhoOverviewApproved } from "../../domain/eraldinho-overview-review";

type Props = {
  uiState: EraldinhoOverviewReviewUiState;
  evaluating: boolean;
  applying?: boolean;
  onRequestReview: () => void;
  onApplySuggested?: () => void;
  /** Dentro do painel Visão geral (sem borda externa duplicada). */
  embedded?: boolean;
};

const FIELD_I18N: Record<EraldinhoOverviewFieldKey, string> = {
  problem: "form.problem",
  impact: "form.impact",
  solution: "form.solution",
  beneficiaries: "form.beneficiaries",
};

export function EraldinhoOverviewReviewCard({
  uiState,
  evaluating,
  applying = false,
  onRequestReview,
  onApplySuggested,
  embedded = false,
}: Props) {
  const { t } = useTranslation("innovationHub");

  const approved =
    uiState.kind === "current" &&
    uiState.review.verdict === "APPROVED" &&
    uiState.review.overallScore >= ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE;

  const canEvaluate =
    !evaluating &&
    !approved &&
    (uiState.kind === "none" ||
      uiState.kind === "stale" ||
      (uiState.kind === "current" && uiState.review.verdict === "REJECTED"));

  const statusChip = (() => {
    if (evaluating) {
      return <SubtleChip tone="violet">{t("eraldinhoOverview.status.evaluating")}</SubtleChip>;
    }
    if (uiState.kind === "none") {
      return <SubtleChip tone="slate">{t("eraldinhoOverview.status.notEvaluated")}</SubtleChip>;
    }
    if (uiState.kind === "stale") {
      return <SubtleChip tone="amber">{t("eraldinhoOverview.status.stale")}</SubtleChip>;
    }
    if (approved) {
      return (
        <SubtleChip tone="emerald">
          {t("eraldinhoOverview.status.approved", { score: uiState.review.overallScore })}
        </SubtleChip>
      );
    }
    return (
      <SubtleChip tone="rose">
        {t("eraldinhoOverview.status.rejected", { score: uiState.review.overallScore })}
      </SubtleChip>
    );
  })();

  const lastReview = uiState.kind === "none" ? null : uiState.review;

  const showRealign =
    uiState.kind === "current" &&
    lastReview?.canApplySuggestedOverview &&
    lastReview.suggestedOverview &&
    !approved;

  const showNeedsMore =
    uiState.kind === "current" &&
    lastReview?.assistanceMode === "NEEDS_MORE_DETAIL" &&
    !approved;

  const sectionClass = embedded
    ? "bg-[var(--ih-brand-soft)]/40"
    : "rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)]";

  return (
    <section className={sectionClass} aria-labelledby="eraldinho-overview-heading">
      <div className="flex flex-col gap-4 border-b border-[var(--ih-border)]/80 bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]">
              <Bot className="size-5" aria-hidden />
            </span>
            <div>
              <h3
                id="eraldinho-overview-heading"
                className="text-sm font-semibold text-[var(--ih-text)]"
              >
                {t("eraldinhoOverview.title")}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--ih-muted)]">{t("eraldinhoOverview.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">{statusChip}</div>
      </div>

      <div className="space-y-4 px-5 py-5">
        {uiState.kind === "none" ? (
          <p className="text-sm leading-relaxed text-[var(--ih-muted)]">{t("eraldinhoOverview.emptyHint")}</p>
        ) : null}

        {uiState.kind === "stale" ? (
          <ReviewFlash
            icon={AlertCircle}
            title={t("eraldinhoOverview.staleTitle")}
            body={t("eraldinhoOverview.staleBody")}
            tone="amber"
          />
        ) : null}

        {lastReview ? (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ih-muted)]">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {t("eraldinhoOverview.evaluatedAt", {
                  date: formatIdeaDate(lastReview.evaluatedAt),
                })}
              </span>
              <span className="text-[var(--ih-border)]" aria-hidden>
                ·
              </span>
              <span>{t("eraldinhoOverview.model", { model: lastReview.modelLabel })}</span>
            </div>

            {uiState.kind !== "stale" ? (
              <p className="text-sm leading-relaxed text-[var(--ih-text)]">{lastReview.summary}</p>
            ) : null}

            {!showRealign &&
            uiState.kind === "current" &&
            lastReview &&
            !approved &&
            lastReview.overallScore >= 80 &&
            lastReview.assistanceMode === "EVALUATION_ONLY" ? (
              <ReviewFlash
                icon={AlertCircle}
                title={t("eraldinhoOverview.refineNearGateTitle")}
                body={t("eraldinhoOverview.refineNearGateBody")}
                tone="amber"
              />
            ) : null}

            {showNeedsMore ? (
              <ReviewFlash
                icon={AlertCircle}
                title={t("eraldinhoOverview.needsMoreTitle")}
                body={t("eraldinhoOverview.needsMoreBody")}
                tone="amber"
              />
            ) : null}

            {showRealign && lastReview.suggestedOverview ? (
              <SuggestedOverviewPanel
                draft={lastReview.suggestedOverview}
                applying={applying}
                onApply={() => onApplySuggested?.()}
              />
            ) : null}

            {uiState.kind === "stale" || lastReview.verdict === "REJECTED" ? (
              <ul className="space-y-2">
                {lastReview.fields
                  .filter((f) => f.score < ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE)
                  .sort((a, b) => a.score - b.score)
                  .map((f) => (
                    <li
                      key={f.key}
                      className="rounded-lg border border-[var(--ih-border)] bg-[var(--surface)] px-3 py-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--ih-text)]">
                          {t(FIELD_I18N[f.key])}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[var(--ih-muted)]">
                          {t("eraldinhoOverview.fieldScore", { score: f.score })}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ih-muted)]">{f.feedback}</p>
                      {f.example ? (
                        <p className="mt-2 rounded-md border border-dashed border-[var(--ih-amber)] bg-[var(--ih-amber-soft)] px-2.5 py-2 text-xs leading-relaxed text-[var(--ih-text)]">
                          <span className="font-semibold text-[var(--ih-amber)]">
                            {t("eraldinhoOverview.fieldExampleLabel")}{" "}
                          </span>
                          {f.example}
                        </p>
                      ) : null}
                    </li>
                  ))}
              </ul>
            ) : null}

            {isEraldinhoOverviewApproved(uiState) ? (
              <ReviewFlash
                icon={CheckCircle2}
                title={t("eraldinhoOverview.approvedTitle")}
                body={t("eraldinhoOverview.approvedBody")}
                tone="emerald"
              />
            ) : null}
          </>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canEvaluate}
            onClick={() => void onRequestReview()}
          >
            {evaluating ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="size-4" aria-hidden />
            )}
            {approved
              ? t("eraldinhoOverview.cta.approvedDone")
              : evaluating
                ? t("eraldinhoOverview.cta.evaluating")
                : uiState.kind === "none"
                  ? t("eraldinhoOverview.cta.evaluate")
                  : t("eraldinhoOverview.cta.reEvaluate")}
          </button>
          {approved ? (
            <span className="text-xs text-[var(--ih-muted)]">{t("eraldinhoOverview.cta.approvedHint")}</span>
          ) : (
            <span className="text-xs text-[var(--ih-muted)]">
              {t("eraldinhoOverview.thresholdHint", { min: ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE })}
            </span>
          )}
        </div>

        {env.useMockApi ? (
          <p className="border-t border-dashed border-[var(--ih-border)] pt-3 text-[10px] uppercase tracking-wide text-[var(--ih-muted)]">
            {t("eraldinhoOverview.mockBanner")}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function SuggestedOverviewPanel({
  draft,
  applying,
  onApply,
}: {
  draft: SuggestedOverviewDraft;
  applying: boolean;
  onApply: () => void;
}) {
  const { t } = useTranslation("innovationHub");
  const entries: { key: keyof SuggestedOverviewDraft; labelKey: string }[] = [
    { key: "problem", labelKey: FIELD_I18N.problem },
    { key: "impact", labelKey: FIELD_I18N.impact },
    { key: "solution", labelKey: FIELD_I18N.solution },
    { key: "beneficiaries", labelKey: FIELD_I18N.beneficiaries },
  ];

  return (
    <div className="rounded-lg border border-[var(--ih-amber)] bg-[var(--ih-amber-soft)] px-3 py-3">
      <p className="text-sm font-semibold text-[var(--ih-text)]">{t("eraldinhoOverview.realignTitle")}</p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--ih-muted)]">
        {t("eraldinhoOverview.realignBody")}
      </p>
      <dl className="mt-3 space-y-3">
        {entries.map(({ key, labelKey }) => (
          <div key={key}>
            <dt className="text-xs font-semibold text-[var(--ih-text)]">{t(labelKey)}</dt>
            <dd className="mt-1 rounded-md border border-[var(--ih-border)] bg-[var(--surface)] px-2.5 py-2 text-xs leading-relaxed text-[var(--ih-muted)]">
              {draft[key]}
            </dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--ih-brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={applying}
        onClick={() => onApply()}
      >
        {applying ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <CheckCircle2 className="size-4" aria-hidden />
        )}
        {applying ? t("eraldinhoOverview.cta.applyingSuggestion") : t("eraldinhoOverview.cta.acceptSuggestion")}
      </button>
    </div>
  );
}

function ReviewFlash({
  icon: Icon,
  title,
  body,
  tone,
}: {
  icon: typeof AlertCircle;
  title: string;
  body: string;
  tone: "amber" | "emerald";
}) {
  const toneClass =
    tone === "amber"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-100"
      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100";

  return (
    <div className={`rounded-lg border px-3 py-2.5 text-sm ${toneClass}`}>
      <p className="flex items-center gap-2 font-semibold">
        <Icon className="size-4 shrink-0" aria-hidden />
        {title}
      </p>
      <p className="mt-1 text-xs leading-relaxed opacity-90">{body}</p>
    </div>
  );
}