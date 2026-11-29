import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import { env } from "@/config/env";
import type { CreateRequirementInput, Requirement, RequirementVersion } from "@/features/innovation-hub/domain/types";
import {
  businessRulesHttpApi,
  mapApiBusinessRule,
} from "@/services/adapters/http/business-rules.api";
import {
  requirementsHttpApi,
  type ApiRequirementResponse,
  type ApiRequirementVersionResponse,
} from "@/services/adapters/http/requirements.api";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const requirementQueryKeys = {
  all: ["requirements"] as const,
  list: (ideaId: string) => [...requirementQueryKeys.all, ideaId] as const,
  versions: (ideaId: string, requirementId: string) =>
    [...requirementQueryKeys.all, "versions", ideaId, requirementId] as const,
  businessRules: (ideaId: string) => [...requirementQueryKeys.all, "businessRules", ideaId] as const,
};

function mapApiRequirement(row: ApiRequirementResponse): Requirement {
  return {
    id: row.id,
    ideaId: row.ideaId,
    code: row.code,
    title: row.title,
    summary: row.summary,
    module: row.ideaModuleId,
    category: row.category,
    status: row.status,
    currentVersionId: row.currentVersionId,
    updatedAt: row.updatedAt,
    architectComplement: row.architectComplement ?? undefined,
  };
}

function mapApiVersion(row: ApiRequirementVersionResponse, status: Requirement["status"]): RequirementVersion {
  return {
    id: row.id,
    requirementId: row.requirementId,
    version: row.version,
    content: row.content,
    status,
    createdAt: row.createdAt,
    authorUserId: row.authorUserId,
  };
}

const demoRequirementService = {
  listByIdea(ideaId: string) {
    return useDemoStore.getState().requirements.filter((r) => r.ideaId === ideaId);
  },

  getById(requirementId: string) {
    return useDemoStore.getState().requirements.find((r) => r.id === requirementId);
  },

  getVersion(versionId: string) {
    return useDemoStore.getState().requirementVersions.find((v) => v.id === versionId);
  },

  listSources(requirementId: string) {
    return useDemoStore.getState().requirementSources.filter((s) => s.requirementId === requirementId);
  },

  listBusinessRules(ideaId: string) {
    return useDemoStore.getState().businessRules.filter((r) => r.ideaId === ideaId);
  },

  listBusinessRulesForRequirement(_ideaId: string, requirementId: string) {
    return useDemoStore.getState().businessRules.filter((r) => r.requirementId === requirementId);
  },

  getUser(userId: string) {
    return useDemoStore.getState().users.find((u) => u.id === userId);
  },

  getChatMessage(messageId: string) {
    return useDemoStore.getState().chatMessages.find((m) => m.id === messageId);
  },

  getReadiness(ideaId: string) {
    return useDemoStore.getState().readinessAssessments.find((r) => r.ideaId === ideaId);
  },

  remove(requirementId: string) {
    useDemoStore.getState().deleteRequirement(requirementId);
  },

  update(
    _ideaId: string,
    requirementId: string,
    patch: Partial<
      Pick<Requirement, "title" | "summary" | "module" | "category" | "status" | "architectComplement">
    >,
  ) {
    useDemoStore.getState().updateRequirement(requirementId, patch);
  },

  updateObservations(_ideaId: string, requirementId: string, architectComplement: string) {
    useDemoStore.getState().updateRequirement(requirementId, { architectComplement });
  },

  updateContent(_ideaId: string, requirementId: string, content: string) {
    useDemoStore.getState().appendRequirementVersion(requirementId, content);
    return useDemoStore.getState().requirements.find((r) => r.id === requirementId);
  },

  async listVersions(_ideaId: string, requirementId: string) {
    return useDemoStore
      .getState()
      .requirementVersions.filter((v) => v.requirementId === requirementId)
      .sort((a, b) => b.version - a.version);
  },

  create(input: CreateRequirementInput) {
    return useDemoStore.getState().createRequirement(input);
  },

  suggestCode(ideaId: string): string {
    const requirements = useDemoStore.getState().requirements.filter((r) => r.ideaId === ideaId);
    let index = 1;
    while (requirements.some((r) => r.code === `RF-${String(index).padStart(3, "0")}`)) {
      index += 1;
    }
    return `RF-${String(index).padStart(3, "0")}`;
  },

  useListByIdea(ideaId: string) {
    const requirements = useDemoStore(useShallow((s) => s.requirements));
    return useMemo(() => requirements.filter((r) => r.ideaId === ideaId), [requirements, ideaId]);
  },
};

const requirementByIdCache = new Map<string, Requirement>();
const versionByIdCache = new Map<string, RequirementVersion>();
const httpListCache = new Map<string, Requirement[]>();
const businessRulesCache = new Map<string, ReturnType<typeof mapApiBusinessRule>[]>();

const httpRequirementService = {
  async listByIdea(ideaId: string): Promise<Requirement[]> {
    const rows = await requirementsHttpApi.list(ideaId);
    const mapped = rows.map((r) => {
      const req = mapApiRequirement(r);
      requirementByIdCache.set(req.id, req);
      if (r.currentVersion) {
        versionByIdCache.set(
          r.currentVersion.id,
          mapApiVersion(r.currentVersion, req.status),
        );
      }
      return req;
    });
    httpListCache.set(ideaId, mapped);
    return mapped;
  },

  getById(requirementId: string): Requirement | undefined {
    return requirementByIdCache.get(requirementId);
  },

  getVersion(versionId: string): RequirementVersion | undefined {
    return versionByIdCache.get(versionId);
  },

  listSources() {
    return [];
  },

  async listBusinessRules(ideaId: string) {
    const rows = await businessRulesHttpApi.list(ideaId);
    const mapped = rows.map(mapApiBusinessRule);
    businessRulesCache.set(ideaId, mapped);
    return mapped;
  },

  listBusinessRulesForRequirement(ideaId: string, requirementId: string) {
    const rules = businessRulesCache.get(ideaId) ?? [];
    return rules.filter((r) => r.requirementId === requirementId);
  },

  getUser() {
    return undefined;
  },

  getChatMessage() {
    return undefined;
  },

  getReadiness() {
    return undefined;
  },

  async create(input: CreateRequirementInput) {
    const created = await requirementsHttpApi.create(input.ideaId, {
      code: input.code,
      title: input.title,
      summary: input.summary,
      ideaModuleId: input.module,
      category: input.category,
      status: input.status,
    });
    const mapped = mapApiRequirement(created);
    requirementByIdCache.set(mapped.id, mapped);
    if (created.currentVersion) {
      versionByIdCache.set(
        created.currentVersion.id,
        mapApiVersion(created.currentVersion, mapped.status),
      );
    }
    return mapped;
  },

  async update(
    ideaId: string,
    requirementId: string,
    patch: Partial<Pick<Requirement, "title" | "summary" | "category" | "status" | "module">>,
  ) {
    const updated = await requirementsHttpApi.update(ideaId, requirementId, {
      title: patch.title,
      summary: patch.summary,
      category: patch.category,
      status: patch.status,
      ideaModuleId: patch.module,
    });
    const mapped = mapApiRequirement(updated);
    requirementByIdCache.set(mapped.id, mapped);
    return mapped;
  },

  async updateContent(ideaId: string, requirementId: string, content: string) {
    const updated = await requirementsHttpApi.updateContent(ideaId, requirementId, content);
    const mapped = mapApiRequirement(updated);
    requirementByIdCache.set(mapped.id, mapped);
    if (updated.currentVersion) {
      versionByIdCache.set(
        updated.currentVersion.id,
        mapApiVersion(updated.currentVersion, mapped.status),
      );
    }
    return mapped;
  },

  async updateObservations(ideaId: string, requirementId: string, architectComplement: string) {
    const updated = await requirementsHttpApi.updateObservations(
      ideaId,
      requirementId,
      architectComplement,
    );
    const mapped = mapApiRequirement(updated);
    requirementByIdCache.set(mapped.id, mapped);
    return mapped;
  },

  async listVersions(ideaId: string, requirementId: string) {
    const rows = await requirementsHttpApi.listVersions(ideaId, requirementId);
    const req = requirementByIdCache.get(requirementId);
    const status = req?.status ?? "IDENTIFIED";
    return rows.map((r) => mapApiVersion(r, status));
  },

  async remove(ideaId: string, requirementId: string) {
    await requirementsHttpApi.delete(ideaId, requirementId);
    requirementByIdCache.delete(requirementId);
  },

  suggestCode(ideaId: string): string {
    const list = httpListCache.get(ideaId) ?? [];
    let index = 1;
    while (list.some((r) => r.code === `RF-${String(index).padStart(3, "0")}`)) {
      index += 1;
    }
    return `RF-${String(index).padStart(3, "0")}`;
  },

  useListByIdea(ideaId: string) {
    return httpRequirementService.useRequirementsState(ideaId).requirements;
  },

  useRequirementsState(ideaId: string) {
    const q = useQuery({
      queryKey: requirementQueryKeys.list(ideaId),
      queryFn: async () => {
        const [requirements, rules] = await Promise.all([
          httpRequirementService.listByIdea(ideaId),
          businessRulesHttpApi.list(ideaId).then((rows) => rows.map(mapApiBusinessRule)),
        ]);
        businessRulesCache.set(ideaId, rules);
        return requirements;
      },
    });
    return {
      requirements: q.data ?? [],
      isLoading: q.isLoading,
    };
  },
};

export const requirementService = env.useMockApi ? demoRequirementService : httpRequirementService;

export function useInvalidateRequirements() {
  const queryClient = useQueryClient();
  return (ideaId: string) => {
    if (!env.useMockApi) {
      void queryClient.invalidateQueries({ queryKey: requirementQueryKeys.list(ideaId) });
    }
  };
}

export function isRequirementMutationLocked(ideaStatus: string | undefined): boolean {
  return ideaStatus === "PUBLISHED" || ideaStatus === "DELIVERED";
}

export function countRequirementsByModule(ideaId: string, moduleId: string): number {
  if (env.useMockApi) {
    return useDemoStore
      .getState()
      .requirements.filter((r) => r.ideaId === ideaId && r.module === moduleId).length;
  }
  const list = httpListCache.get(ideaId) ?? [];
  return list.filter((r) => r.module === moduleId).length;
}