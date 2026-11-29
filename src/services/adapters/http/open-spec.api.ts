import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type { OpenSpecCompleteness, OpenSpecV1 } from "@/features/innovation-hub/domain/open-spec";
import { apiClient } from "@/lib/api-client";

export type ApiOpenSpecResponse = {
  openSpec: OpenSpecV1;
  completeness: OpenSpecCompleteness;
  anchorRequirementId: string;
};

export type ApiOpenSpecSummary = {
  moduleId: string;
  hasSpec: boolean;
  anchorRequirementId?: string;
  completeness: OpenSpecCompleteness;
};

export const openSpecHttpApi = {
  listSummaries(ideaId: string): Promise<ApiOpenSpecSummary[]> {
    return apiClient.get<ApiOpenSpecSummary[]>(`/ideas/${ideaId}/open-spec-summaries`);
  },

  get(ideaId: string, moduleId: string): Promise<ApiOpenSpecResponse> {
    return apiClient.get<ApiOpenSpecResponse>(`/ideas/${ideaId}/modules/${moduleId}/open-spec`);
  },

  async put(ideaId: string, moduleId: string, body: OpenSpecV1): Promise<ApiOpenSpecResponse> {
    const csrf = await authApi.fetchCsrfToken();
    return apiClient.put<ApiOpenSpecResponse>(
      `/ideas/${ideaId}/modules/${moduleId}/open-spec`,
      body,
      { headers: { [CSRF_HEADER_NAME]: csrf }, silent: true },
    );
  },
};