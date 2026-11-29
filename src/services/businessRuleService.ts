import { env } from "@/config/env";
import type { BusinessRule } from "@/features/innovation-hub/domain/types";
import {
  businessRulesHttpApi,
  mapApiBusinessRule,
} from "@/services/adapters/http/business-rules.api";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

function nextRnCode(rules: BusinessRule[]): string {
  let index = 1;
  while (rules.some((r) => r.code === `RN-${String(index).padStart(3, "0")}`)) {
    index += 1;
  }
  return `RN-${String(index).padStart(3, "0")}`;
}

const demoBusinessRuleService = {
  listByIdea(ideaId: string) {
    return useDemoStore.getState().businessRules.filter((r) => r.ideaId === ideaId);
  },

  create(input: { ideaId: string; description: string; requirementId?: string; code?: string }) {
    return useDemoStore.getState().createBusinessRule(input);
  },

  update(id: string, patch: Partial<Pick<BusinessRule, "description" | "requirementId">>) {
    useDemoStore.getState().updateBusinessRule(id, patch);
  },

  remove(_ideaId: string, id: string) {
    useDemoStore.getState().deleteBusinessRule(id);
  },

  suggestCode(ideaId: string) {
    return nextRnCode(demoBusinessRuleService.listByIdea(ideaId));
  },
};

const httpBusinessRuleService = {
  async listByIdea(ideaId: string) {
    const rows = await businessRulesHttpApi.list(ideaId);
    return rows.map(mapApiBusinessRule);
  },

  async create(input: { ideaId: string; description: string; requirementId?: string; code?: string }) {
    const row = await businessRulesHttpApi.create(input.ideaId, {
      code: input.code,
      description: input.description,
      requirementId: input.requirementId,
    });
    return mapApiBusinessRule(row);
  },

  async update(
    ideaId: string,
    id: string,
    patch: Partial<Pick<BusinessRule, "description" | "requirementId">>,
  ) {
    const row = await businessRulesHttpApi.update(ideaId, id, patch);
    return mapApiBusinessRule(row);
  },

  async remove(ideaId: string, id: string) {
    await businessRulesHttpApi.delete(ideaId, id);
  },

  suggestCode(ideaId: string) {
    return nextRnCode([]);
  },
};

export const businessRuleService = env.useMockApi ? demoBusinessRuleService : httpBusinessRuleService;