import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type { IdeaModuleStatus } from "@/features/innovation-hub/domain/types";
import { apiClient } from "@/lib/api-client";

export type ApiIdeaModuleResponse = {
  id: string;
  ideaId: string;
  name: string;
  description: string;
  status: IdeaModuleStatus;
  updatedAt: string;
};

export type CreateIdeaModuleBody = {
  name: string;
  description: string;
  status?: IdeaModuleStatus;
};

export type UpdateIdeaModuleBody = Partial<CreateIdeaModuleBody>;

export type EraldinhoModuleDiscoveryResponse = {
  created: ApiIdeaModuleResponse[];
  skippedDuplicates: number;
  modelLabel: string;
};

export const ideaModulesHttpApi = {
  list(ideaId: string): Promise<ApiIdeaModuleResponse[]> {
    return apiClient.get<ApiIdeaModuleResponse[]>(`/ideas/${ideaId}/modules`);
  },

  getById(ideaId: string, moduleId: string): Promise<ApiIdeaModuleResponse> {
    return apiClient.get<ApiIdeaModuleResponse>(`/ideas/${ideaId}/modules/${moduleId}`);
  },

  async create(ideaId: string, body: CreateIdeaModuleBody): Promise<ApiIdeaModuleResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<ApiIdeaModuleResponse>(`/ideas/${ideaId}/modules`, body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async discoverWithEraldinho(ideaId: string): Promise<EraldinhoModuleDiscoveryResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<EraldinhoModuleDiscoveryResponse>(
      `/ideas/${ideaId}/modules/eraldinho-discovery`,
      {},
      {
        headers: { [CSRF_HEADER_NAME]: csrfToken },
        silent: true,
      },
    );
  },

  async update(
    ideaId: string,
    moduleId: string,
    body: UpdateIdeaModuleBody,
  ): Promise<ApiIdeaModuleResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.patch<ApiIdeaModuleResponse>(`/ideas/${ideaId}/modules/${moduleId}`, body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async delete(
    ideaId: string,
    moduleId: string,
  ): Promise<{ cascadedRequirementsCount: number }> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.delete<{ cascadedRequirementsCount: number }>(
      `/ideas/${ideaId}/modules/${moduleId}`,
      {
        headers: { [CSRF_HEADER_NAME]: csrfToken },
        silent: true,
      },
    );
  },
};