import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import { env } from "@/config/env";
import type {
  CreateIdeaModuleInput,
  IdeaModule,
  IdeaModuleStatus,
  RequirementModuleId,
} from "@/features/innovation-hub/domain/types";
import {
  ideaModulesHttpApi,
  type ApiIdeaModuleResponse,
} from "@/services/adapters/http/idea-modules.api";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const ideaModuleQueryKeys = {
  all: ["ideaModules"] as const,
  list: (ideaId: string) => [...ideaModuleQueryKeys.all, ideaId] as const,
};

function mapApiModule(row: ApiIdeaModuleResponse): IdeaModule {
  return {
    id: row.id,
    ideaId: row.ideaId,
    name: row.name,
    description: row.description,
    status: row.status,
    updatedAt: row.updatedAt,
  };
}

const demoIdeaModuleService = {
  listByIdea(ideaId: string): IdeaModule[] {
    return useDemoStore.getState().ideaModules.filter((m) => m.ideaId === ideaId);
  },

  getById(id: string): IdeaModule | undefined {
    return useDemoStore.getState().ideaModules.find((m) => m.id === id);
  },

  getName(ideaId: string, moduleRef: RequirementModuleId | string): string | undefined {
    const mod = useDemoStore
      .getState()
      .ideaModules.find(
        (m) => m.ideaId === ideaId && (m.id === moduleRef || m.moduleId === moduleRef),
      );
    return mod?.name;
  },

  async create(input: CreateIdeaModuleInput) {
    return useDemoStore.getState().createIdeaModule(input);
  },

  async update(
    _ideaId: string,
    id: string,
    patch: Partial<Pick<IdeaModule, "name" | "description" | "status">>,
  ) {
    useDemoStore.getState().updateIdeaModule(id, patch);
  },

  /** @deprecated use update */
  updateDescription(id: string, description: string) {
    useDemoStore.getState().updateIdeaModule(id, { description: description.trim() });
  },

  async remove(_ideaId: string, id: string) {
    useDemoStore.getState().deleteIdeaModule(id);
    return { cascadedRequirementsCount: 0 };
  },

  useListByIdea(ideaId: string): IdeaModule[] {
    const ideaModules = useDemoStore(useShallow((s) => s.ideaModules));
    return useMemo(
      () => ideaModules.filter((m) => m.ideaId === ideaId),
      [ideaModules, ideaId],
    );
  },

  useModulesState(ideaId: string) {
    const modules = demoIdeaModuleService.useListByIdea(ideaId);
    return { modules, isLoading: false };
  },
};

const httpListCache = new Map<string, IdeaModule[]>();

const httpIdeaModuleService = {
  async listByIdea(ideaId: string): Promise<IdeaModule[]> {
    const rows = await ideaModulesHttpApi.list(ideaId);
    const mapped = rows.map(mapApiModule);
    httpListCache.set(ideaId, mapped);
    for (const mod of mapped) {
      moduleByIdCache.set(mod.id, mod);
    }
    return mapped;
  },

  getById(id: string): IdeaModule | undefined {
    return moduleByIdCache.get(id);
  },

  getName(ideaId: string, moduleRef: string): string | undefined {
    const list = httpListCache.get(ideaId) ?? [];
    const mod = list.find((m) => m.id === moduleRef);
    return mod?.name;
  },

  async create(input: CreateIdeaModuleInput): Promise<IdeaModule | undefined> {
    const created = await ideaModulesHttpApi.create(input.ideaId, {
      name: input.name,
      description: input.description,
      status: input.status,
    });
    const mapped = mapApiModule(created);
    moduleByIdCache.set(mapped.id, mapped);
    return mapped;
  },

  async update(
    ideaId: string,
    id: string,
    patch: Partial<Pick<IdeaModule, "name" | "description" | "status">>,
  ) {
    const updated = await ideaModulesHttpApi.update(ideaId, id, patch);
    const mapped = mapApiModule(updated);
    moduleByIdCache.set(mapped.id, mapped);
    return mapped;
  },

  updateDescription(id: string, description: string) {
    const mod = moduleByIdCache.get(id);
    if (!mod) return;
    return httpIdeaModuleService.update(mod.ideaId, id, { description: description.trim() });
  },

  async remove(ideaId: string, id: string) {
    const result = await ideaModulesHttpApi.delete(ideaId, id);
    moduleByIdCache.delete(id);
    httpListCache.delete(ideaId);
    return result;
  },

  useListByIdea(ideaId: string): IdeaModule[] {
    return httpIdeaModuleService.useModulesState(ideaId).modules;
  },

  useModulesState(ideaId: string) {
    const q = useQuery({
      queryKey: ideaModuleQueryKeys.list(ideaId),
      queryFn: () => httpIdeaModuleService.listByIdea(ideaId),
    });
    return {
      modules: q.data ?? [],
      isLoading: q.isLoading,
    };
  },
};

const moduleByIdCache = new Map<string, IdeaModule>();

export const ideaModuleService = env.useMockApi ? demoIdeaModuleService : httpIdeaModuleService;

export function useInvalidateIdeaModules() {
  const queryClient = useQueryClient();
  return (ideaId: string) => {
    if (!env.useMockApi) {
      void queryClient.invalidateQueries({ queryKey: ideaModuleQueryKeys.list(ideaId) });
    }
  };
}

export function isIdeaModuleMutationLocked(ideaStatus: string | undefined): boolean {
  return ideaStatus === "PUBLISHED" || ideaStatus === "DELIVERED";
}