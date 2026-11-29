import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type { IdeaStatus } from "@/features/innovation-hub/domain/status";
import { apiClient } from "@/lib/api-client";

export type ApiIdeaResponse = {
  id: string;
  title: string;
  problem: string;
  impact: string;
  solution: string | null;
  beneficiaries: string | null;
  status: IdeaStatus;
  departmentId: string;
  departmentName: string;
  submitterUserId: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateIdeaBody = {
  title: string;
  problem: string;
  impact: string;
  solution?: string;
  beneficiaries?: string;
};

export type ListIdeasQuery = {
  status?: IdeaStatus;
  q?: string;
};

function buildListPath(query?: ListIdeasQuery): string {
  if (!query) return "/ideas";
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.q) params.set("q", query.q);
  const qs = params.toString();
  return qs ? `/ideas?${qs}` : "/ideas";
}

export const ideasHttpApi = {
  list(query?: ListIdeasQuery): Promise<ApiIdeaResponse[]> {
    return apiClient.get<ApiIdeaResponse[]>(buildListPath(query));
  },

  getById(id: string): Promise<ApiIdeaResponse> {
    return apiClient.get<ApiIdeaResponse>(`/ideas/${id}`);
  },

  async create(body: CreateIdeaBody): Promise<ApiIdeaResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<ApiIdeaResponse>("/ideas", body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async update(id: string, body: Partial<CreateIdeaBody>): Promise<ApiIdeaResponse> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.patch<ApiIdeaResponse>(`/ideas/${id}`, body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async delete(id: string): Promise<void> {
    const { csrfToken } = await authApi.csrf();
    await apiClient.delete<void>(`/ideas/${id}`, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },
};