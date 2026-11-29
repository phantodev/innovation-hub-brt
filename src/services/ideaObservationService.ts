import { useQuery, useQueryClient } from "@tanstack/react-query";

import { env } from "@/config/env";
import type { IdeaObservation } from "@/features/innovation-hub/domain/idea-observation";
import {
  ideaObservationsHttpApi,
  type CreateIdeaObservationBody,
} from "@/services/adapters/http/idea-observations.api";

export const ideaObservationQueryKeys = {
  all: ["ideaObservations"] as const,
  list: (ideaId: string) => [...ideaObservationQueryKeys.all, ideaId] as const,
};

const httpService = {
  list(ideaId: string): Promise<IdeaObservation[]> {
    return ideaObservationsHttpApi.list(ideaId);
  },

  create(ideaId: string, body: CreateIdeaObservationBody) {
    return ideaObservationsHttpApi.create(ideaId, body);
  },

  approve(ideaId: string, observationId: string) {
    return ideaObservationsHttpApi.approve(ideaId, observationId);
  },

  useList(ideaId: string): IdeaObservation[] {
    const { data = [] } = useQuery({
      queryKey: ideaObservationQueryKeys.list(ideaId),
      queryFn: () => httpService.list(ideaId),
      enabled: Boolean(ideaId) && !env.useMockApi,
    });
    return data;
  },
};

const demoService = {
  list(_ideaId: string): IdeaObservation[] {
    return [];
  },
  useList(_ideaId: string): IdeaObservation[] {
    return [];
  },
  async create(_ideaId: string, _body: CreateIdeaObservationBody): Promise<IdeaObservation> {
    throw new Error("MOCK_API");
  },
  async approve(_ideaId: string, _observationId: string): Promise<IdeaObservation> {
    throw new Error("MOCK_API");
  },
};

export const ideaObservationService = env.useMockApi ? demoService : httpService;

export function useInvalidateIdeaObservations() {
  const queryClient = useQueryClient();
  return (ideaId: string) => {
    void queryClient.invalidateQueries({ queryKey: ideaObservationQueryKeys.list(ideaId) });
  };
}