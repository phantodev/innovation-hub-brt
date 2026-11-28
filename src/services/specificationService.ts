import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const specificationService = {
  getByIdeaId(ideaId: string) {
    return useDemoStore.getState().specifications.find((s) => s.ideaId === ideaId);
  },

  getVersion(versionId: string) {
    return useDemoStore.getState().specificationVersions.find((v) => v.id === versionId);
  },

  listDocuments(versionId: string) {
    return useDemoStore
      .getState()
      .specificationDocuments.filter((d) => d.specificationVersionId === versionId);
  },
};