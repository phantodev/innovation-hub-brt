import { useQuery, useQueryClient } from "@tanstack/react-query";

import { env } from "@/config/env";
import type { OpenSpecCompleteness, OpenSpecV1 } from "@/features/innovation-hub/domain/open-spec";
import { computeCompleteness, createEmptyOpenSpec } from "@/features/innovation-hub/domain/open-spec";
import {
  openSpecHttpApi,
  type ApiOpenSpecResponse,
  type ApiOpenSpecSummary,
} from "@/services/adapters/http/open-spec.api";

const demoStore = new Map<string, OpenSpecV1>();

function demoKey(ideaId: string, moduleId: string) {
  return `${ideaId}:${moduleId}`;
}

export const openSpecQueryKeys = {
  all: ["open-spec"] as const,
  summaries: (ideaId: string) => [...openSpecQueryKeys.all, "summaries", ideaId] as const,
  detail: (ideaId: string, moduleId: string) =>
    [...openSpecQueryKeys.all, "detail", ideaId, moduleId] as const,
};

const demoOpenSpecService = {
  listSummaries(ideaId: string, moduleIds: string[]): ApiOpenSpecSummary[] {
    return moduleIds.map((moduleId) => {
      const spec = demoStore.get(demoKey(ideaId, moduleId));
      if (!spec) {
        return {
          moduleId,
          hasSpec: false,
          completeness: computeCompleteness(createEmptyOpenSpec()),
        };
      }
      return {
        moduleId,
        hasSpec: true,
        anchorRequirementId: `demo-anchor-${moduleId}`,
        completeness: computeCompleteness(spec),
      };
    });
  },

  get(ideaId: string, moduleId: string): ApiOpenSpecResponse | null {
    const spec = demoStore.get(demoKey(ideaId, moduleId));
    if (!spec) return null;
    return {
      openSpec: spec,
      completeness: computeCompleteness(spec),
      anchorRequirementId: `demo-anchor-${moduleId}`,
    };
  },

  put(ideaId: string, moduleId: string, body: OpenSpecV1): ApiOpenSpecResponse {
    demoStore.set(demoKey(ideaId, moduleId), body);
    return {
      openSpec: body,
      completeness: computeCompleteness(body),
      anchorRequirementId: `demo-anchor-${moduleId}`,
    };
  },
};

export const openSpecService = {
  useSummariesState(ideaId: string, moduleIds: string[]) {
    const key = [...moduleIds].sort().join(",");
    const query = useQuery({
      queryKey: [...openSpecQueryKeys.summaries(ideaId), key],
      enabled: Boolean(ideaId) && moduleIds.length > 0,
      queryFn: async (): Promise<ApiOpenSpecSummary[]> => {
        if (env.useMockApi) {
          return demoOpenSpecService.listSummaries(ideaId, moduleIds);
        }
        return openSpecHttpApi.listSummaries(ideaId);
      },
    });

    const summaries = query.data ?? [];
    const byModule = new Map(summaries.map((s) => [s.moduleId, s]));

    return {
      summaries,
      byModule,
      isLoading: query.isLoading,
      error: query.error,
    };
  },

  useOpenSpecState(ideaId: string, moduleId: string) {
    const query = useQuery({
      queryKey: openSpecQueryKeys.detail(ideaId, moduleId),
      enabled: Boolean(ideaId) && Boolean(moduleId),
      queryFn: async (): Promise<OpenSpecV1 | null> => {
        if (env.useMockApi) {
          return demoOpenSpecService.get(ideaId, moduleId)?.openSpec ?? null;
        }
        try {
          const res = await openSpecHttpApi.get(ideaId, moduleId);
          return res.openSpec;
        } catch {
          return null;
        }
      },
    });

    return {
      openSpec: query.data,
      isLoading: query.isLoading,
      refetch: query.refetch,
    };
  },

  async save(ideaId: string, moduleId: string, body: OpenSpecV1): Promise<ApiOpenSpecResponse> {
    if (env.useMockApi) {
      return demoOpenSpecService.put(ideaId, moduleId, body);
    }
    return openSpecHttpApi.put(ideaId, moduleId, body);
  },

  completenessFor(spec: OpenSpecV1): OpenSpecCompleteness {
    return computeCompleteness(spec);
  },
};

export function useInvalidateOpenSpec() {
  const client = useQueryClient();
  return (ideaId: string) => {
    void client.invalidateQueries({ queryKey: openSpecQueryKeys.summaries(ideaId) });
    void client.invalidateQueries({ queryKey: openSpecQueryKeys.all });
  };
}