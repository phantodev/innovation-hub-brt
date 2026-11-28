import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const interviewService = {
  getByIdeaId(ideaId: string) {
    return useDemoStore.getState().interviews.find((i) => i.ideaId === ideaId);
  },

  getSessionByIdeaId(ideaId: string) {
    return useDemoStore.getState().interviewSessions.find((s) => s.ideaId === ideaId);
  },

  listMessages(ideaId: string) {
    return useDemoStore
      .getState()
      .chatMessages.filter((m) => m.ideaId === ideaId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  sendMessage(ideaId: string, content: string, authorUserId: string) {
    useDemoStore.getState().sendChatMessage(ideaId, content, authorUserId);
    return interviewService.listMessages(ideaId);
  },

  listPendingQuestions(ideaId?: string) {
    const items = useDemoStore.getState().pendingQuestions;
    return ideaId ? items.filter((q) => q.ideaId === ideaId) : items;
  },

  answerPending(questionId: string, answer: string) {
    useDemoStore.getState().answerPendingQuestion(questionId, answer);
  },
};