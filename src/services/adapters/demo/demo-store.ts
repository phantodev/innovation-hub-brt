import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { canTransitionIdea } from "@/features/innovation-hub/domain/status";
import type {
  Approval,
  ChatMessage,
  CreateIdeaInput,
  CreateIdeaModuleInput,
  BusinessRule,
  CreateRequirementInput,
  Department,
  InnovationIdea,
  IdeaModule,
  Requirement,
  RequirementVersion,
  UpdateIdeaInput,
  User,
} from "@/features/innovation-hub/domain/types";

import {
  buildDemoSeed,
  nextDemoChatReply,
  resetDemoChatScriptCursor,
  type DemoSeedBundle,
} from "./seed-data";

const STORAGE_KEY = "ih-demo-v4";

function isoNow(): string {
  return new Date().toISOString();
}

function nextIdeaId(ideas: InnovationIdea[]): string {
  const max = ideas.reduce((acc, idea) => {
    const num = Number.parseInt(idea.id.replace("IDE-", ""), 10);
    return Number.isFinite(num) ? Math.max(acc, num) : acc;
  }, 0);
  return `IDE-${String(max + 1).padStart(4, "0")}`;
}

function ideaSlug(ideaId: string): string {
  return ideaId.replace(/^IDE-/u, "");
}

function nextRequirementCode(ideaId: string, requirements: Requirement[]): string {
  const mine = requirements.filter((r) => r.ideaId === ideaId);
  let index = 1;
  while (mine.some((r) => r.code === `RF-${String(index).padStart(3, "0")}`)) {
    index += 1;
  }
  return `RF-${String(index).padStart(3, "0")}`;
}

function nextRequirementRowId(ideaId: string, requirements: Requirement[]): string {
  const slug = ideaSlug(ideaId);
  const prefix = `REQ-${slug}-`;
  const max = requirements
    .filter((r) => r.ideaId === ideaId && r.id.startsWith(prefix))
    .reduce((acc, r) => {
      const tail = Number.parseInt(r.id.slice(prefix.length), 10);
      return Number.isFinite(tail) ? Math.max(acc, tail) : acc;
    }, 0);
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

export type DemoStoreState = DemoSeedBundle & {
  sendChatMessage: (ideaId: string, content: string, authorUserId: string) => void;
  answerPendingQuestion: (questionId: string, answer: string) => void;
  createIdea: (input: CreateIdeaInput) => InnovationIdea;
  updateIdea: (id: string, patch: UpdateIdeaInput) => InnovationIdea | undefined;
  deleteIdea: (id: string) => void;
  approveIdea: (ideaId: string, approverUserId: string, notes?: string) => void;
  rejectIdea: (ideaId: string, approverUserId: string, notes?: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  upsertDepartment: (department: Department) => void;
  upsertUser: (user: User) => void;
  deleteRequirement: (requirementId: string) => void;
  updateRequirement: (
    id: string,
    patch: Partial<
      Pick<Requirement, "title" | "summary" | "module" | "category" | "status" | "architectComplement">
    >,
  ) => void;
  updateIdeaModule: (id: string, patch: Partial<Pick<IdeaModule, "description" | "status" | "name">>) => void;
  deleteIdeaModule: (id: string) => void;
  createIdeaModule: (input: CreateIdeaModuleInput) => IdeaModule | undefined;
  createRequirement: (input: CreateRequirementInput) => Requirement | undefined;
  createBusinessRule: (input: {
    ideaId: string;
    description: string;
    requirementId?: string;
    code?: string;
  }) => BusinessRule;
  updateBusinessRule: (
    id: string,
    patch: Partial<Pick<BusinessRule, "description" | "requirementId">>,
  ) => void;
  deleteBusinessRule: (id: string) => void;
  appendRequirementVersion: (requirementId: string, content: string, authorUserId?: string) => void;
  resetDemoData: () => void;
  getIdeasByDepartment: (departmentId: string) => InnovationIdea[];
};

function withFreshSeed(): DemoSeedBundle {
  resetDemoChatScriptCursor();
  return buildDemoSeed();
}

export const useDemoStore = create<DemoStoreState>()(
  persist(
    (set, get) => ({
      ...withFreshSeed(),

      getIdeasByDepartment: (departmentId) =>
        get().ideas.filter((i) => i.departmentId === departmentId),

      createIdea: (input) => {
        const id = nextIdeaId(get().ideas);
        const timestamp = isoNow();
        const idea: InnovationIdea = {
          ...input,
          id,
          status: input.status ?? "DRAFT",
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        set((state) => ({
          ideas: [idea, ...state.ideas],
          auditEvents: [
            {
              id: `AUD-${id}`,
              entityType: "InnovationIdea",
              entityId: id,
              action: "CREATED",
              actorUserId: input.submitterUserId,
              metadata: {
                changeArea: "DESCRIPTION",
                summary: "Ideia cadastrada no hub de inovação.",
              },
              createdAt: timestamp,
            },
            ...state.auditEvents,
          ],
        }));
        return idea;
      },

      updateIdea: (id, patch) => {
        let updated: InnovationIdea | undefined;
        set((state) => ({
          ideas: state.ideas.map((idea) => {
            if (idea.id !== id) return idea;
            updated = { ...idea, ...patch, updatedAt: isoNow() };
            return updated;
          }),
        }));
        return updated;
      },

      deleteIdea: (id) => {
        set((state) => ({
          ideas: state.ideas.filter((i) => i.id !== id),
        }));
      },

      deleteRequirement: (requirementId) => {
        set((state) => ({
          requirements: state.requirements.filter((r) => r.id !== requirementId),
          requirementVersions: state.requirementVersions.filter(
            (v) => v.requirementId !== requirementId,
          ),
          requirementSources: state.requirementSources.filter((s) => s.requirementId !== requirementId),
          businessRules: state.businessRules.filter((r) => r.requirementId !== requirementId),
        }));
      },

      updateRequirement: (id, patch) => {
        set((state) => ({
          requirements: state.requirements.map((r) =>
            r.id === id ? { ...r, ...patch, updatedAt: isoNow() } : r,
          ),
        }));
      },

      updateIdeaModule: (id, patch) => {
        set((state) => ({
          ideaModules: state.ideaModules.map((mod) =>
            mod.id === id ? { ...mod, ...patch, updatedAt: isoNow() } : mod,
          ),
        }));
      },

      deleteIdeaModule: (id) => {
        set((state) => ({
          ideaModules: state.ideaModules.filter((m) => m.id !== id),
        }));
      },

      createIdeaModule: (input) => {
        const timestamp = isoNow();
        const slug = ideaSlug(input.ideaId);
        const moduleSlug = input.moduleId ?? "importacao";
        const mod: IdeaModule = {
          id: `MOD-${slug}-${moduleSlug}-${Date.now()}`,
          ideaId: input.ideaId,
          moduleId: moduleSlug,
          name: input.name.trim(),
          description: input.description.trim(),
          status: input.status,
          updatedAt: timestamp,
        };
        set((s) => ({ ideaModules: [...s.ideaModules, mod] }));
        return mod;
      },

      createRequirement: (input) => {
        const state = get();
        const timestamp = isoNow();
        const code =
          input.code?.trim() || nextRequirementCode(input.ideaId, state.requirements);
        const reqId = nextRequirementRowId(input.ideaId, state.requirements);
        const verId = reqId.replace(/^REQ/u, "RQV");

        const requirement: Requirement = {
          id: reqId,
          ideaId: input.ideaId,
          code,
          title: input.title.trim(),
          summary: input.summary.trim(),
          module: input.module,
          category: input.category,
          status: input.status,
          currentVersionId: verId,
          updatedAt: timestamp,
        };

        const version: RequirementVersion = {
          id: verId,
          requirementId: reqId,
          version: 1,
          content: `DESCRIÇÃO\n\n${input.summary.trim()}`,
          status: input.status,
          createdAt: timestamp,
          authorUserId: "USR-MARINA",
        };

        set((s) => ({
          requirements: [...s.requirements, requirement],
          requirementVersions: [...s.requirementVersions, version],
        }));

        return requirement;
      },

      createBusinessRule: (input) => {
        const state = get();
        const code =
          input.code?.trim() ||
          (() => {
            let n = 1;
            const rules = state.businessRules.filter((r) => r.ideaId === input.ideaId);
            while (rules.some((r) => r.code === `RN-${String(n).padStart(3, "0")}`)) n += 1;
            return `RN-${String(n).padStart(3, "0")}`;
          })();
        const rule: BusinessRule = {
          id: `RN-${code}-${Date.now()}`,
          ideaId: input.ideaId,
          code,
          description: input.description.trim(),
          requirementId: input.requirementId,
        };
        set((s) => ({ businessRules: [...s.businessRules, rule] }));
        return rule;
      },

      updateBusinessRule: (id, patch) => {
        set((state) => ({
          businessRules: state.businessRules.map((rule) =>
            rule.id === id ? { ...rule, ...patch } : rule,
          ),
        }));
      },

      deleteBusinessRule: (id) => {
        set((state) => ({
          businessRules: state.businessRules.filter((rule) => rule.id !== id),
        }));
      },

      appendRequirementVersion: (requirementId, content, authorUserId = "USR-DEMO") => {
        const timestamp = isoNow();
        set((state) => {
          const requirement = state.requirements.find((r) => r.id === requirementId);
          if (!requirement) return state;
          const prev = state.requirementVersions.filter((v) => v.requirementId === requirementId);
          const version = (prev.reduce((max, v) => Math.max(max, v.version), 0) || 0) + 1;
          const verId = `${requirementId}-v${version}`;
          const row: RequirementVersion = {
            id: verId,
            requirementId,
            version,
            content,
            status: requirement.status,
            createdAt: timestamp,
            authorUserId,
          };
          return {
            requirementVersions: [...state.requirementVersions, row],
            requirements: state.requirements.map((r) =>
              r.id === requirementId
                ? { ...r, currentVersionId: verId, updatedAt: timestamp }
                : r,
            ),
          };
        });
      },

      sendChatMessage: (ideaId, content, authorUserId) => {
        const timestamp = isoNow();
        const session =
          get().interviewSessions.find((s) => s.ideaId === ideaId) ??
          get().interviewSessions[0];
        if (!session) return;

        const userMessageId = `MSG-${Date.now()}-u`;
        const messages: ChatMessage[] = [
          {
            id: userMessageId,
            sessionId: session.id,
            ideaId,
            role: "USER",
            content,
            createdAt: timestamp,
          },
        ];

        const reply = nextDemoChatReply(ideaId);
        if (reply) {
          messages.push({
            id: `MSG-${Date.now()}-a`,
            sessionId: session.id,
            ideaId,
            role: "ASSISTANT",
            content: reply,
            createdAt: isoNow(),
            isDemoScripted: true,
          });
        }

        set((state) => ({
          chatMessages: [...state.chatMessages, ...messages],
          auditEvents: [
            {
              id: `AUD-CHAT-${userMessageId}`,
              entityType: "ChatMessage",
              entityId: userMessageId,
              action: "SENT",
              actorUserId: authorUserId,
              metadata: {
                ideaId,
                changeArea: "INTERVIEW",
                summary:
                  content.length > 96 ? `${content.slice(0, 93).trimEnd()}…` : content,
              },
              createdAt: timestamp,
            },
            ...state.auditEvents,
          ],
        }));
      },

      answerPendingQuestion: (questionId, answer) => {
        const answeredAt = isoNow();
        set((state) => ({
          pendingQuestions: state.pendingQuestions.map((q) =>
            q.id === questionId
              ? { ...q, status: "ANSWERED", answer, answeredAt }
              : q,
          ),
        }));
      },

      approveIdea: (ideaId, approverUserId, notes) => {
        const state = get();
        const idea = state.ideas.find((i) => i.id === ideaId);
        if (!idea || !canTransitionIdea(idea.status, "APPROVED")) return;

        const decidedAt = isoNow();
        const spec = state.specifications.find((s) => s.ideaId === ideaId);
        const specVersion = spec
          ? state.specificationVersions.find((v) => v.id === spec.currentVersionId)
          : undefined;

        const approval: Approval = {
          id: `APR-${ideaId}`,
          ideaId,
          specificationVersionId: specVersion?.id ?? "N/A",
          decision: "APPROVED",
          notes,
          decidedByUserId: approverUserId,
          decidedAt,
          priority: "MEDIUM",
        };

        const projectId = `PRJ-${ideaId.replace("IDE-", "")}`;
        const projectExists = state.projects.some((p) => p.ideaId === ideaId);

        set({
          ideas: state.ideas.map((i) =>
            i.id === ideaId
              ? { ...i, status: "APPROVED", updatedAt: decidedAt, projectId }
              : i,
          ),
          approvals: [approval, ...state.approvals],
          projects: projectExists
            ? state.projects
            : [
                {
                  id: projectId,
                  ideaId,
                  name: idea.title,
                  departmentId: idea.departmentId,
                  status: "APPROVED_BACKLOG",
                  currentStage: "PLANNING",
                  progressPercent: 5,
                  updatedAt: decidedAt,
                },
                ...state.projects,
              ],
          notifications: [
            {
              id: `NTF-${projectId}`,
              userId: idea.submitterUserId,
              type: "APPROVAL",
              title: "Ideia aprovada",
              body: `A especificação de "${idea.title}" foi aprovada.`,
              ideaId,
              projectId,
              createdAt: decidedAt,
            },
            ...state.notifications,
          ],
          auditEvents: [
            {
              id: `AUD-APR-${ideaId}`,
              entityType: "InnovationIdea",
              entityId: ideaId,
              action: "APPROVED",
              actorUserId: approverUserId,
              metadata: notes ? { notes } : undefined,
              createdAt: decidedAt,
            },
            ...state.auditEvents,
          ],
        });
      },

      rejectIdea: (ideaId, approverUserId, notes) => {
        const idea = get().ideas.find((i) => i.id === ideaId);
        if (!idea || !canTransitionIdea(idea.status, "REJECTED")) return;
        const decidedAt = isoNow();
        set((state) => ({
          ideas: state.ideas.map((i) =>
            i.id === ideaId ? { ...i, status: "REJECTED", updatedAt: decidedAt } : i,
          ),
          approvals: [
            {
              id: `APR-REJ-${ideaId}`,
              ideaId,
              specificationVersionId: "N/A",
              decision: "REJECTED",
              notes,
              decidedByUserId: approverUserId,
              decidedAt,
            },
            ...state.approvals,
          ],
        }));
      },

      markNotificationRead: (notificationId) => {
        const readAt = isoNow();
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, readAt: n.readAt ?? readAt } : n,
          ),
        }));
      },

      markAllNotificationsRead: (userId) => {
        const readAt = isoNow();
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.userId === userId ? { ...n, readAt: n.readAt ?? readAt } : n,
          ),
        }));
      },

      upsertDepartment: (department) => {
        set((state) => {
          const exists = state.departments.some((d) => d.id === department.id);
          return {
            departments: exists
              ? state.departments.map((d) => (d.id === department.id ? department : d))
              : [department, ...state.departments],
          };
        });
      },

      upsertUser: (user) => {
        set((state) => {
          const exists = state.users.some((u) => u.id === user.id);
          return {
            users: exists
              ? state.users.map((u) => (u.id === user.id ? user : u))
              : [user, ...state.users],
          };
        });
      },

      resetDemoData: () => {
        set(withFreshSeed());
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => {
        const {
          sendChatMessage: _s,
          answerPendingQuestion: _a,
          createIdea: _c,
          updateIdea: _u,
          deleteIdea: _d,
          approveIdea: _ap,
          rejectIdea: _rj,
          markNotificationRead: _mr,
          markAllNotificationsRead: _ma,
          upsertDepartment: _ud,
          upsertUser: _uu,
          resetDemoData: _r,
          getIdeasByDepartment: _g,
          ...data
        } = state;
        return data;
      },
      merge: (persisted, current) => {
        const data = persisted as Partial<DemoSeedBundle>;
        return {
          ...current,
          ...data,
          ideaModules: data.ideaModules ?? withFreshSeed().ideaModules,
        };
      },
    },
  ),
);

export function ensureDemoStoreHydrated(): void {
  useDemoStore.persist.rehydrate();
}