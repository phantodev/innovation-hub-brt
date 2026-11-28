import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const approvalService = {
  list() {
    return useDemoStore.getState().approvals;
  },

  listByIdea(ideaId: string) {
    return useDemoStore.getState().approvals.filter((a) => a.ideaId === ideaId);
  },

  approve(ideaId: string, approverUserId: string, notes?: string) {
    useDemoStore.getState().approveIdea(ideaId, approverUserId, notes);
  },

  reject(ideaId: string, approverUserId: string, notes?: string) {
    useDemoStore.getState().rejectIdea(ideaId, approverUserId, notes);
  },

  queue() {
    return useDemoStore
      .getState()
      .ideas.filter((i) => i.status === "WAITING_APPROVAL")
      .map((idea) => ({
        idea,
        specification: useDemoStore
          .getState()
          .specifications.find((s) => s.ideaId === idea.id),
      }));
  },
};