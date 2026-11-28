import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import type { CreateRequirementInput } from "@/features/innovation-hub/domain/types";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const requirementService = {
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

  listBusinessRulesForRequirement(requirementId: string) {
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