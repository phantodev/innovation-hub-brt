import { useDemoStore } from "@/services/adapters/demo/demo-store";

import type {
  EraldinhoOverviewAssistanceMode,
  EraldinhoOverviewFieldKey,
  EraldinhoOverviewFieldScore,
  EraldinhoOverviewReview,
  EraldinhoOverviewReviewUiState,
  EraldinhoOverviewReviewVerdict,
  SuggestedOverviewDraft,
} from "../domain/eraldinho-overview-review";
import { ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE } from "../domain/eraldinho-overview-review";

export type OverviewSnapshot = {
  problem: string;
  impact: string;
  solution?: string;
  beneficiaries?: string;
};

const STORAGE_PREFIX = "ih-eraldinho-overview-review:";

function storageKey(ideaId: string): string {
  return `${STORAGE_PREFIX}${ideaId}`;
}

export function fingerprintOverview(snapshot: OverviewSnapshot): string {
  // Mantém o mesmo separador que a API (overview-fingerprint.ts).
  const parts = [
    snapshot.problem.trim(),
    snapshot.impact.trim(),
    (snapshot.solution ?? "").trim(),
    (snapshot.beneficiaries ?? "").trim(),
  ];
  return parts.join("\x1e");
}

export function loadEraldinhoOverviewReviewMock(ideaId: string): EraldinhoOverviewReview | null {
  try {
    const raw = localStorage.getItem(storageKey(ideaId));
    if (!raw) return null;
    return JSON.parse(raw) as EraldinhoOverviewReview;
  } catch {
    return null;
  }
}

export function saveEraldinhoOverviewReviewMock(review: EraldinhoOverviewReview): void {
  localStorage.setItem(storageKey(review.ideaId), JSON.stringify(review));
}

function scoreField(text: string, minChars: number): number {
  const len = text.trim().length;
  if (len === 0) return 35;
  if (len < minChars) return 52;
  if (len < minChars * 2) return 72;
  if (len < minChars * 3) return 86;
  return 94;
}

const MOCK_FEEDBACK: Record<EraldinhoOverviewFieldKey, { low: string; mid: string; high: string }> = {
  problem: {
    low: "Descreva o processo atual (ex.: planilhas, etapas, quem executa) em linguagem concreta.",
    mid: "O problema está razoável; detalhe volume, frequência ou exemplos do dia a dia.",
    high: "Problema claro o suficiente para derivar módulos depois.",
  },
  impact: {
    low: "Explique como isso atrasa o financeiro: tempo, retrabalho, risco de erro.",
    mid: "Impacto citado; tente quantificar (horas/semana, pessoas envolvidas).",
    high: "Impacto operacional bem articulado.",
  },
  solution: {
    low: "Indique que tipo de sistema substitui o Excel (cadastros, fluxos, relatórios).",
    mid: "Solução coerente; inclua o que entra no primeiro release.",
    high: "Solução alinhada ao problema e ao impacto.",
  },
  beneficiaries: {
    low: "Liste quem usa hoje (financeiro, gestão, BRT como um todo).",
    mid: "Beneficiários nomeados; falta deixar explícito o ganho para cada grupo.",
    high: "Beneficiários identificados com clareza.",
  },
};

function feedbackForScore(key: EraldinhoOverviewFieldKey, score: number): string {
  const bucket = score >= 85 ? "high" : score >= 65 ? "mid" : "low";
  return MOCK_FEEDBACK[key][bucket];
}

const MOCK_EXAMPLES: Record<EraldinhoOverviewFieldKey, string> = {
  problem: "Ferramentas usadas hoje, quem executa cada etapa e um exemplo concreto de falha.",
  impact: "Horas/semana ou ocorrências/mês e efeito no fechamento ou no retrabalho.",
  solution: "Dados de cada lançamento, regras dos alertas e o fluxo de conciliação de divergências.",
  beneficiaries: "O que cada papel faz no sistema (registrar, aprovar, consultar relatórios).",
};

function buildFieldScores(snapshot: OverviewSnapshot): EraldinhoOverviewFieldScore[] {
  const entries: { key: EraldinhoOverviewFieldKey; text: string; min: number }[] = [
    { key: "problem", text: snapshot.problem, min: 40 },
    { key: "impact", text: snapshot.impact, min: 25 },
    { key: "solution", text: snapshot.solution ?? "", min: 30 },
    { key: "beneficiaries", text: snapshot.beneficiaries ?? "", min: 20 },
  ];
  return entries.map(({ key, text, min }) => {
    const score = scoreField(text, min);
    return {
      key,
      score,
      feedback: feedbackForScore(key, score),
      example: MOCK_EXAMPLES[key],
    };
  });
}

function overallFromFields(fields: EraldinhoOverviewFieldScore[]): number {
  const sum = fields.reduce((acc, f) => acc + f.score, 0);
  return Math.round(sum / fields.length);
}

function verdictFromOverall(overall: number): EraldinhoOverviewReviewVerdict {
  return overall >= ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE ? "APPROVED" : "REJECTED";
}

function looksLikeImpact(text: string): boolean {
  return /\d+\s*(hora|h\/|dias|ocorr)/i.test(text) || /retrabalho|atraso|fechamento|diverg/i.test(text);
}

function looksLikeProblem(text: string): boolean {
  return /planilha|manual|e-mail|arquivo|processo|hoje|unidade|comprovante/i.test(text);
}

function buildSuggested(snapshot: OverviewSnapshot): SuggestedOverviewDraft | null {
  const problem = snapshot.problem.trim();
  const impact = snapshot.impact.trim();
  const swapNeeded =
    (looksLikeImpact(problem) && looksLikeProblem(impact)) ||
    (looksLikeImpact(problem) && !looksLikeProblem(problem) && looksLikeProblem(impact));
  if (!swapNeeded) return null;
  return {
    problem: impact,
    impact: problem,
    solution: (snapshot.solution ?? "").trim(),
    beneficiaries: (snapshot.beneficiaries ?? "").trim(),
  };
}

function resolveAssistance(snapshot: OverviewSnapshot): {
  mode: EraldinhoOverviewAssistanceMode;
  suggested: SuggestedOverviewDraft | null;
} {
  const thin =
    [snapshot.problem, snapshot.impact, snapshot.solution ?? "", snapshot.beneficiaries ?? ""].filter(
      (t) => t.trim().length < 28,
    ).length >= 2;
  if (thin) return { mode: "NEEDS_MORE_DETAIL", suggested: null };
  const suggested = buildSuggested(snapshot);
  if (suggested) return { mode: "REALIGN_SUGGESTED", suggested };
  return { mode: "EVALUATION_ONLY", suggested: null };
}

export function applyEraldinhoSuggestedMock(ideaId: string): void {
  const review = loadEraldinhoOverviewReviewMock(ideaId);
  if (!review || review.assistanceMode !== "REALIGN_SUGGESTED" || !review.suggestedOverview) {
    return;
  }
  const s = review.suggestedOverview;
  useDemoStore.getState().updateIdea(ideaId, {
    problem: s.problem,
    impact: s.impact,
    solution: s.solution,
    beneficiaries: s.beneficiaries,
  });
  saveEraldinhoOverviewReviewMock({
    ...review,
    assistanceMode: "EVALUATION_ONLY",
    suggestedOverview: null,
    canApplySuggestedOverview: false,
  });
}

function summaryFor(verdict: EraldinhoOverviewReviewVerdict, overall: number, fields: EraldinhoOverviewFieldScore[]): string {
  if (verdict === "APPROVED") {
    return `Nota ${overall}: visão geral aprovada. Você pode seguir para a etapa de módulos.`;
  }
  const weakest = [...fields].sort((a, b) => a.score - b.score).slice(0, 2);
  const keys = weakest.map((f) => f.key).join(", ");
  return `Nota ${overall}: ainda abaixo de ${ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE}. Priorize melhorar: ${keys}.`;
}

export function resolveEraldinhoOverviewReviewUiState(
  ideaId: string,
  snapshot: OverviewSnapshot,
): EraldinhoOverviewReviewUiState {
  const review = loadEraldinhoOverviewReviewMock(ideaId);
  if (!review) return { kind: "none" };
  const fp = fingerprintOverview(snapshot);
  if (review.overviewFingerprint !== fp) return { kind: "stale", review };
  return { kind: "current", review };
}

/** Simula chamada à IA (layout / fluxo). Persiste como se fosse o último registro no banco. */
export function runEraldinhoOverviewReviewMock(
  ideaId: string,
  snapshot: OverviewSnapshot,
): EraldinhoOverviewReview {
  const fields = buildFieldScores(snapshot);
  const { mode, suggested } = resolveAssistance(snapshot);
  let overallScore = overallFromFields(fields);
  if (mode === "REALIGN_SUGGESTED") overallScore = Math.min(88, Math.max(overallScore, 80));
  if (mode === "NEEDS_MORE_DETAIL") overallScore = Math.min(overallScore, 55);
  const verdict = verdictFromOverall(overallScore);
  const canApply =
    mode === "REALIGN_SUGGESTED" &&
    suggested != null &&
    (suggested.problem !== snapshot.problem.trim() ||
      suggested.impact !== snapshot.impact.trim());
  const review: EraldinhoOverviewReview = {
    id: crypto.randomUUID(),
    ideaId,
    overallScore,
    verdict,
    fields,
    summary:
      mode === "REALIGN_SUGGESTED"
        ? "Há conteúdo útil, mas alguns trechos estão no campo errado. Aceite a reorganização sugerida e avalie de novo."
        : summaryFor(verdict, overallScore, fields),
    assistanceMode: mode,
    suggestedOverview: suggested,
    canApplySuggestedOverview: canApply,
    overviewFingerprint: fingerprintOverview(snapshot),
    evaluatedAt: new Date().toISOString(),
    modelLabel: "Mock (GPT Luna 6 — OpenRouter na fase 2)",
  };
  saveEraldinhoOverviewReviewMock(review);
  return review;
}