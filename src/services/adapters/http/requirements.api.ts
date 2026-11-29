import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type { RequirementStatus } from "@/features/innovation-hub/domain/status";
import type { Requirement } from "@/features/innovation-hub/domain/types";
import { apiClient } from "@/lib/api-client";

export type ApiRequirementResponse = {
  id: string;
  ideaId: string;
  ideaModuleId: string;
  code: string;
  title: string;
  summary: string;
  category: Requirement["category"];
  layer: "BUSINESS" | "TECHNICAL";
  status: RequirementStatus;
  architectComplement?: string | null;
  currentVersionId: string;
  updatedAt: string;
  currentVersion?: {
    id: string;
    requirementId: string;
    version: number;
    content: string;
    authorUserId: string;
    createdAt: string;
  };
};

export type ApiRequirementVersionResponse = {
  id: string;
  requirementId: string;
  version: number;
  content: string;
  authorUserId: string;
  createdAt: string;
};

export type CreateRequirementBody = {
  code?: string;
  title: string;
  summary: string;
  ideaModuleId: string;
  category: Requirement["category"];
  status?: RequirementStatus;
  layer?: "BUSINESS" | "TECHNICAL";
};

export type UpdateRequirementBody = Partial<
  Pick<CreateRequirementBody, "title" | "summary" | "category" | "status"> & {
    ideaModuleId: string;
  }
>;

export const requirementsHttpApi = {
  list(ideaId: string): Promise<ApiRequirementResponse[]> {
    return apiClient.get<ApiRequirementResponse[]>(`/ideas/${ideaId}/requirements`);
  },

  getById(ideaId: string, requirementId: string): Promise<ApiRequirementResponse> {
    return apiClient.get<ApiRequirementResponse>(
      `/ideas/${ideaId}/requirements/${requirementId}`,
    );
  },

  async create(
    ideaId: string,
    body: CreateRequirementBody,
  ): Promise<ApiRequirementResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<ApiRequirementResponse>(`/ideas/${ideaId}/requirements`, body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async update(
    ideaId: string,
    requirementId: string,
    body: UpdateRequirementBody,
  ): Promise<ApiRequirementResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.patch<ApiRequirementResponse>(
      `/ideas/${ideaId}/requirements/${requirementId}`,
      body,
      { headers: { [CSRF_HEADER_NAME]: csrfToken }, silent: true },
    );
  },

  async updateContent(
    ideaId: string,
    requirementId: string,
    content: string,
  ): Promise<ApiRequirementResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.patch<ApiRequirementResponse>(
      `/ideas/${ideaId}/requirements/${requirementId}/content`,
      { content },
      { headers: { [CSRF_HEADER_NAME]: csrfToken }, silent: true },
    );
  },

  async updateObservations(
    ideaId: string,
    requirementId: string,
    architectComplement: string,
  ): Promise<ApiRequirementResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.patch<ApiRequirementResponse>(
      `/ideas/${ideaId}/requirements/${requirementId}/observations`,
      { architectComplement },
      { headers: { [CSRF_HEADER_NAME]: csrfToken }, silent: true },
    );
  },

  listVersions(
    ideaId: string,
    requirementId: string,
  ): Promise<ApiRequirementVersionResponse[]> {
    return apiClient.get<ApiRequirementVersionResponse[]>(
      `/ideas/${ideaId}/requirements/${requirementId}/versions`,
    );
  },

  async delete(ideaId: string, requirementId: string): Promise<void> {
    const { csrfToken } = await authApi.csrf();
    await apiClient.delete<void>(`/ideas/${ideaId}/requirements/${requirementId}`, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },
};