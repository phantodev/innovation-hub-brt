import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import { env } from "@/config/env";
import type { CreateIdeaInput, InnovationIdea, UpdateIdeaInput } from "@/features/innovation-hub/domain/types";
import type { IdeaStatus } from "@/features/innovation-hub/domain/status";
import { useDemoStore } from "@/services/adapters/demo/demo-store";
import {
  ideasHttpApi,
  type ApiIdeaResponse,
  type CreateIdeaBody,
  type ListIdeasQuery,
} from "@/services/adapters/http/ideas.api";

export type IdeaListItem = InnovationIdea & { departmentName: string };

export type IdeaListFilters = ListIdeasQuery & { statusFilter?: IdeaStatus | "ALL" };

export const ideaQueryKeys = {
  all: ["ideas"] as const,
  list: (filters?: IdeaListFilters) => [...ideaQueryKeys.all, "list", filters ?? {}] as const,
  detail: (id: string) => [...ideaQueryKeys.all, "detail", id] as const,
};

function enrichIdea(idea: InnovationIdea): IdeaListItem {
  const departments = useDemoStore.getState().departments;
  const departmentName =
    departments.find((d) => d.id === idea.departmentId)?.name ?? idea.departmentId;
  return { ...idea, departmentName };
}

const httpIdeaCache = new Map<string, IdeaListItem>();

function cacheHttpIdeas(items: IdeaListItem[]): void {
  for (const item of items) {
    httpIdeaCache.set(item.id, item);
  }
}

function mapApiIdea(row: ApiIdeaResponse): IdeaListItem {
  return {
    id: row.id,
    title: row.title,
    problem: row.problem,
    impact: row.impact,
    solution: row.solution ?? undefined,
    beneficiaries: row.beneficiaries ?? undefined,
    status: row.status,
    departmentId: row.departmentId,
    departmentName: row.departmentName,
    submitterUserId: row.submitterUserId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function toHttpCreateBody(input: CreateIdeaInput): CreateIdeaBody {
  return {
    title: input.title,
    problem: input.problem,
    impact: input.impact,
    solution: input.solution,
    beneficiaries: input.beneficiaries,
  };
}

const demoIdeaService = {
  list(): IdeaListItem[] {
    return useDemoStore.getState().ideas.map(enrichIdea);
  },

  getById(id: string): IdeaListItem | undefined {
    const idea = useDemoStore.getState().ideas.find((i) => i.id === id);
    return idea ? enrichIdea(idea) : undefined;
  },

  async create(input: CreateIdeaInput) {
    return enrichIdea(useDemoStore.getState().createIdea(input));
  },

  async update(id: string, patch: UpdateIdeaInput) {
    const updated = useDemoStore.getState().updateIdea(id, patch);
    return updated ? enrichIdea(updated) : undefined;
  },

  async remove(id: string) {
    useDemoStore.getState().deleteIdea(id);
  },

  useList(_filters?: IdeaListFilters): IdeaListItem[] {
    const [ideas, departments] = useDemoStore(
      useShallow((s) => [s.ideas, s.departments] as const),
    );
    return useMemo(
      () =>
        ideas.map((idea) => {
          const departmentName =
            departments.find((d) => d.id === idea.departmentId)?.name ?? idea.departmentId;
          return { ...idea, departmentName };
        }),
      [ideas, departments],
    );
  },
};

const httpIdeaService = {
  async list(filters?: IdeaListFilters): Promise<IdeaListItem[]> {
    const query: ListIdeasQuery = {};
    if (filters?.statusFilter && filters.statusFilter !== "ALL") {
      query.status = filters.statusFilter;
    }
    if (filters?.q) query.q = filters.q;
    const rows = await ideasHttpApi.list(Object.keys(query).length ? query : undefined);
    const mapped = rows.map(mapApiIdea);
    cacheHttpIdeas(mapped);
    return mapped;
  },

  getById(id: string): IdeaListItem | undefined {
    return httpIdeaCache.get(id);
  },

  async create(input: CreateIdeaInput): Promise<IdeaListItem> {
    const created = await ideasHttpApi.create(toHttpCreateBody(input));
    const mapped = mapApiIdea(created);
    httpIdeaCache.set(mapped.id, mapped);
    return mapped;
  },

  async update(id: string, patch: UpdateIdeaInput): Promise<IdeaListItem | undefined> {
    const updated = await ideasHttpApi.update(id, {
      title: patch.title,
      problem: patch.problem,
      impact: patch.impact,
      solution: patch.solution,
      beneficiaries: patch.beneficiaries,
    });
    const mapped = mapApiIdea(updated);
    httpIdeaCache.set(mapped.id, mapped);
    return mapped;
  },

  async remove(id: string): Promise<void> {
    await ideasHttpApi.delete(id);
    httpIdeaCache.delete(id);
  },

  useList(filters?: IdeaListFilters): IdeaListItem[] {
    const q = useQuery({
      queryKey: ideaQueryKeys.list(filters),
      queryFn: () => httpIdeaService.list(filters),
    });
    return q.data ?? [];
  },
};

export const ideaService = env.useMockApi ? demoIdeaService : httpIdeaService;

export function useInvalidateIdeas() {
  const queryClient = useQueryClient();
  return () => {
    if (!env.useMockApi) {
      void queryClient.invalidateQueries({ queryKey: ideaQueryKeys.all });
    }
  };
}