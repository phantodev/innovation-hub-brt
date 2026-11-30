import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type {
  EraldinhoOverviewAssistanceMode,
  EraldinhoOverviewFieldScore,
  EraldinhoOverviewReviewVerdict,
  SuggestedOverviewDraft,
} from "@/features/innovation-hub/domain/eraldinho-overview-review";
import { apiClient } from "@/lib/api-client";

export type ApiOverviewReview = {
  id: string;
  ideaId: string;
  overallScore: number;
  verdict: EraldinhoOverviewReviewVerdict;
  fields: EraldinhoOverviewFieldScore[];
  summary: string;
  assistanceMode: EraldinhoOverviewAssistanceMode;
  suggestedOverview: SuggestedOverviewDraft | null;
  canApplySuggestedOverview: boolean;
  overviewFingerprint: string;
  evaluatedAt: string;
  modelLabel: string;
  isStale: boolean;
  isApprovedForModules: boolean;
};

export type ApiOverviewReviewLatest = {
  review: ApiOverviewReview | null;
  isStale: boolean;
  isApprovedForModules: boolean;
};

export const overviewReviewHttpApi = {
  getLatest(ideaId: string): Promise<ApiOverviewReviewLatest> {
    return apiClient.get<ApiOverviewReviewLatest>(`/ideas/${ideaId}/overview-reviews/latest`);
  },

  async requestReview(ideaId: string): Promise<ApiOverviewReview> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<ApiOverviewReview>(
      `/ideas/${ideaId}/overview-reviews`,
      {},
      {
        headers: { [CSRF_HEADER_NAME]: csrfToken },
        silent: true,
      },
    );
  },

  async applySuggestedOverview(ideaId: string): Promise<ApiOverviewReviewLatest> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<ApiOverviewReviewLatest>(
      `/ideas/${ideaId}/overview-reviews/apply-suggested-overview`,
      {},
      {
        headers: { [CSRF_HEADER_NAME]: csrfToken },
        silent: true,
      },
    );
  },
};