import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type { BusinessRule } from "@/features/innovation-hub/domain/types";
import { apiClient } from "@/lib/api-client";

export type ApiBusinessRuleResponse = {
  id: string;
  ideaId: string;
  code: string;
  description: string;
  requirementId?: string | null;
  updatedAt: string;
};

export type CreateBusinessRuleBody = {
  code?: string;
  description: string;
  requirementId?: string;
};

export type UpdateBusinessRuleBody = Partial<CreateBusinessRuleBody>;

export const businessRulesHttpApi = {
  list(ideaId: string): Promise<ApiBusinessRuleResponse[]> {
    return apiClient.get<ApiBusinessRuleResponse[]>(`/ideas/${ideaId}/business-rules`);
  },

  async create(ideaId: string, body: CreateBusinessRuleBody): Promise<ApiBusinessRuleResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<ApiBusinessRuleResponse>(`/ideas/${ideaId}/business-rules`, body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async update(
    ideaId: string,
    ruleId: string,
    body: UpdateBusinessRuleBody,
  ): Promise<ApiBusinessRuleResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.patch<ApiBusinessRuleResponse>(
      `/ideas/${ideaId}/business-rules/${ruleId}`,
      body,
      { headers: { [CSRF_HEADER_NAME]: csrfToken }, silent: true },
    );
  },

  async delete(ideaId: string, ruleId: string): Promise<void> {
    const { csrfToken } = await authApi.csrf();
    await apiClient.delete<void>(`/ideas/${ideaId}/business-rules/${ruleId}`, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },
};

export function mapApiBusinessRule(row: ApiBusinessRuleResponse): BusinessRule {
  return {
    id: row.id,
    ideaId: row.ideaId,
    code: row.code,
    description: row.description,
    requirementId: row.requirementId ?? undefined,
  };
}