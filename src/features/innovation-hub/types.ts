/** Compatibilidade com componentes existentes — domínio canônico em `domain/`. */
export type { IdeaStatus, ProjectStatus, RequirementStatus } from "./domain/status";
export type { InnovationIdea } from "./domain/types";

/** Linha simplificada usada no dashboard legado. */
export type InnovationIdeaRow = {
  id: string;
  title: string;
  department: string;
  status: import("./domain/status").IdeaStatus;
  updated: string;
};