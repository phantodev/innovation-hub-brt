import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import type { CreateIdeaInput, InnovationIdea, UpdateIdeaInput } from "@/features/innovation-hub/domain/types";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export type IdeaListItem = InnovationIdea & { departmentName: string };

function enrichIdea(idea: InnovationIdea): IdeaListItem {
  const departments = useDemoStore.getState().departments;
  const departmentName =
    departments.find((d) => d.id === idea.departmentId)?.name ?? idea.departmentId;
  return { ...idea, departmentName };
}

export const ideaService = {
  list(): IdeaListItem[] {
    return useDemoStore.getState().ideas.map(enrichIdea);
  },

  getById(id: string): IdeaListItem | undefined {
    const idea = useDemoStore.getState().ideas.find((i) => i.id === id);
    return idea ? enrichIdea(idea) : undefined;
  },

  create(input: CreateIdeaInput) {
    return enrichIdea(useDemoStore.getState().createIdea(input));
  },

  update(id: string, patch: UpdateIdeaInput) {
    const updated = useDemoStore.getState().updateIdea(id, patch);
    return updated ? enrichIdea(updated) : undefined;
  },

  remove(id: string) {
    useDemoStore.getState().deleteIdea(id);
  },

  useList(): IdeaListItem[] {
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