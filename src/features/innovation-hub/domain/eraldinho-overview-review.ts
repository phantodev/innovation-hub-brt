export type EraldinhoOverviewFieldKey = "problem" | "impact" | "solution" | "beneficiaries";

export type EraldinhoOverviewFieldScore = {
  key: EraldinhoOverviewFieldKey;
  score: number;
  feedback: string;
  example?: string;
};

export type EraldinhoOverviewReviewVerdict = "APPROVED" | "REJECTED";

export type EraldinhoOverviewAssistanceMode =
  | "NEEDS_MORE_DETAIL"
  | "REALIGN_SUGGESTED"
  | "EVALUATION_ONLY";

export type SuggestedOverviewDraft = {
  problem: string;
  impact: string;
  solution: string;
  beneficiaries: string;
};

export type EraldinhoOverviewReview = {
  id: string;
  ideaId: string;
  overallScore: number;
  verdict: EraldinhoOverviewReviewVerdict;
  fields: EraldinhoOverviewFieldScore[];
  summary: string;
  assistanceMode?: EraldinhoOverviewAssistanceMode;
  suggestedOverview?: SuggestedOverviewDraft | null;
  canApplySuggestedOverview?: boolean;
  overviewFingerprint: string;
  evaluatedAt: string;
  modelLabel: string;
};

export type EraldinhoOverviewReviewUiState =
  | { kind: "none" }
  | { kind: "stale"; review: EraldinhoOverviewReview }
  | { kind: "current"; review: EraldinhoOverviewReview };

export const ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE = 90;

export function isEraldinhoOverviewApproved(
  state: EraldinhoOverviewReviewUiState,
): boolean {
  return (
    state.kind === "current" &&
    state.review.verdict === "APPROVED" &&
    state.review.overallScore >= ERALDINHO_OVERVIEW_APPROVAL_MIN_SCORE
  );
}