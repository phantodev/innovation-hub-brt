import { useCallback, useState } from "react";

import { env } from "@/config/env";
import {
  applySuggestedOverview,
  requestOverviewReview,
  useInvalidateOverviewReview,
  useOverviewReviewState,
  type OverviewSnapshot,
} from "@/services/overviewReviewService";

const MOCK_DELAY_MS = 1400;

type Args = {
  ideaId: string;
  snapshot: OverviewSnapshot;
  enabled?: boolean;
};

export function useEraldinhoOverviewReview({ ideaId, snapshot, enabled = true }: Args) {
  const [evaluating, setEvaluating] = useState(false);
  const [applying, setApplying] = useState(false);
  const invalidate = useInvalidateOverviewReview();
  const { uiState, refetch } = useOverviewReviewState(
    enabled ? ideaId : "",
    snapshot,
  );

  const requestReview = useCallback(async () => {
    if (!enabled || evaluating) return;
    setEvaluating(true);
    try {
      if (env.useMockApi) {
        await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
      }
      await requestOverviewReview(ideaId, snapshot);
      if (env.useMockApi) {
        invalidate(ideaId);
      } else {
        await refetch();
      }
    } finally {
      setEvaluating(false);
    }
  }, [enabled, evaluating, ideaId, invalidate, refetch, snapshot]);

  const applySuggested = useCallback(async () => {
    if (!enabled || applying) return;
    setApplying(true);
    try {
      await applySuggestedOverview(ideaId);
      invalidate(ideaId);
      await refetch();
    } finally {
      setApplying(false);
    }
  }, [applying, enabled, ideaId, invalidate, refetch]);

  return {
    uiState: enabled ? uiState : { kind: "none" as const },
    evaluating,
    applying,
    requestReview,
    applySuggested,
  };
}