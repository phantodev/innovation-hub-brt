import { useQuery, useQueryClient } from "@tanstack/react-query";

import { env } from "@/config/env";
import type { EraldinhoOverviewReviewUiState } from "@/features/innovation-hub/domain/eraldinho-overview-review";
import {
  applyEraldinhoSuggestedMock,
  fingerprintOverview,
  type OverviewSnapshot,
  resolveEraldinhoOverviewReviewUiState,
  runEraldinhoOverviewReviewMock,
} from "@/features/innovation-hub/mocks/eraldinho-overview-review-mock";
import {
  overviewReviewHttpApi,
  type ApiOverviewReview,
  type ApiOverviewReviewLatest,
} from "./adapters/http/overview-review.api";

export type { OverviewSnapshot };

function toUiState(
  latest: ApiOverviewReviewLatest,
): EraldinhoOverviewReviewUiState {
  if (!latest.review) return { kind: "none" };
  const review = mapApiToDomain(latest.review);
  if (latest.isStale) return { kind: "stale", review };
  return { kind: "current", review };
}

function mapApiToDomain(row: ApiOverviewReview) {
  return {
    id: row.id,
    ideaId: row.ideaId,
    overallScore: row.overallScore,
    verdict: row.verdict,
    fields: row.fields,
    summary: row.summary,
    assistanceMode: row.assistanceMode ?? "EVALUATION_ONLY",
    suggestedOverview: row.suggestedOverview,
    canApplySuggestedOverview: row.canApplySuggestedOverview ?? false,
    overviewFingerprint: row.overviewFingerprint,
    evaluatedAt: row.evaluatedAt,
    modelLabel: row.modelLabel,
  };
}

export function overviewReviewQueryKey(ideaId: string, snapshotEpoch?: string) {
  return ["overview-review", ideaId, snapshotEpoch ?? ""] as const;
}

export function useOverviewReviewState(ideaId: string, snapshot: OverviewSnapshot) {
  const fingerprint = fingerprintOverview(snapshot);

  const query = useQuery({
    queryKey: overviewReviewQueryKey(ideaId, fingerprint),
    queryFn: async (): Promise<EraldinhoOverviewReviewUiState> => {
      if (env.useMockApi) {
        return resolveEraldinhoOverviewReviewUiState(ideaId, snapshot);
      }
      const latest = await overviewReviewHttpApi.getLatest(ideaId);
      return toUiState(latest);
    },
    enabled: Boolean(ideaId),
  });

  return {
    uiState: query.data ?? ({ kind: "none" } as EraldinhoOverviewReviewUiState),
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useInvalidateOverviewReview() {
  const client = useQueryClient();
  return (ideaId: string) =>
    client.invalidateQueries({ queryKey: ["overview-review", ideaId] });
}

export async function requestOverviewReview(
  ideaId: string,
  snapshot: OverviewSnapshot,
): Promise<void> {
  if (env.useMockApi) {
    runEraldinhoOverviewReviewMock(ideaId, snapshot);
    return;
  }
  await overviewReviewHttpApi.requestReview(ideaId);
}

export async function applySuggestedOverview(ideaId: string): Promise<void> {
  if (env.useMockApi) {
    applyEraldinhoSuggestedMock(ideaId);
    return;
  }
  await overviewReviewHttpApi.applySuggestedOverview(ideaId);
}