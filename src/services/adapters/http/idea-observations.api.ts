import { authApi, CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";
import type {
  IdeaObservation,
  ObservationApproverProfile,
} from "@/features/innovation-hub/domain/idea-observation";
import { apiClient } from "@/lib/api-client";

export type CreateIdeaObservationBody = {
  title: string;
  description: string;
  requiredProfiles: ObservationApproverProfile[];
};

export const ideaObservationsHttpApi = {
  list(ideaId: string): Promise<IdeaObservation[]> {
    return apiClient.get<IdeaObservation[]>(`/ideas/${ideaId}/observations`);
  },

  async create(ideaId: string, body: CreateIdeaObservationBody): Promise<IdeaObservation> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<IdeaObservation>(`/ideas/${ideaId}/observations`, body, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
      silent: true,
    });
  },

  async approve(ideaId: string, observationId: string): Promise<IdeaObservation> {
    const { csrfToken } = await authApi.csrf();
    return apiClient.post<IdeaObservation>(
      `/ideas/${ideaId}/observations/${observationId}/approve`,
      {},
      {
        headers: { [CSRF_HEADER_NAME]: csrfToken },
        silent: true,
      },
    );
  },
};