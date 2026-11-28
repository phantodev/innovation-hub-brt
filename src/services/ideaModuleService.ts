import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import type {
  CreateIdeaModuleInput,
  IdeaModule,
  RequirementModuleId,
} from "@/features/innovation-hub/domain/types";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const ideaModuleService = {
  listByIdea(ideaId: string): IdeaModule[] {
    return useDemoStore.getState().ideaModules.filter((m) => m.ideaId === ideaId);
  },

  getById(id: string): IdeaModule | undefined {
    return useDemoStore.getState().ideaModules.find((m) => m.id === id);
  },

  getName(ideaId: string, moduleId: RequirementModuleId): string | undefined {
    return useDemoStore
      .getState()
      .ideaModules.find((m) => m.ideaId === ideaId && m.moduleId === moduleId)?.name;
  },

  updateDescription(id: string, description: string) {
    useDemoStore.getState().updateIdeaModule(id, { description: description.trim() });
  },

  remove(id: string) {
    useDemoStore.getState().deleteIdeaModule(id);
  },

  create(input: CreateIdeaModuleInput) {
    return useDemoStore.getState().createIdeaModule(input);
  },

  useListByIdea(ideaId: string): IdeaModule[] {
    const ideaModules = useDemoStore(useShallow((s) => s.ideaModules));
    return useMemo(
      () => ideaModules.filter((m) => m.ideaId === ideaId),
      [ideaModules, ideaId],
    );
  },
};