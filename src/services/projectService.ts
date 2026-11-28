import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const projectService = {
  list() {
    return useDemoStore.getState().projects;
  },

  getById(projectId: string) {
    return useDemoStore.getState().projects.find((p) => p.id === projectId);
  },

  getByIdeaId(ideaId: string) {
    return useDemoStore.getState().projects.find((p) => p.ideaId === ideaId);
  },
};