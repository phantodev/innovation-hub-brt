import { z } from "zod";

import type { IdeaStatus, ProjectStatus, RequirementStatus } from "./status";

export type DemoProfile = "COLLABORATOR" | "ADMIN";

export const demoProfileSchema = z.enum(["COLLABORATOR", "ADMIN"]);

export type UserProfile =
  | "COLLABORATOR"
  | "ADMIN"
  | "ARCHITECT"
  | "EXECUTIVE"
  | "PRODUCT_MANAGER"
  | "VICE_PRESIDENCY";

export type EntityStatus = "ACTIVE" | "INACTIVE";

export type User = {
  id: string;
  name: string;
  email: string;
  departmentId: string;
  profile: UserProfile;
  status: EntityStatus;
  lastAccessAt?: string;
};

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  departmentId: z.string(),
  profile: z.enum([
    "COLLABORATOR",
    "ADMIN",
    "ARCHITECT",
    "EXECUTIVE",
    "PRODUCT_MANAGER",
    "VICE_PRESIDENCY",
  ]),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  lastAccessAt: z.string().optional(),
});

export type Department = {
  id: string;
  name: string;
  description: string;
  ownerUserId: string;
  collaboratorCount: number;
  demandCount: number;
  status: EntityStatus;
};

export const departmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  ownerUserId: z.string(),
  collaboratorCount: z.number().int().nonnegative(),
  demandCount: z.number().int().nonnegative(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type InnovationIdea = {
  id: string;
  title: string;
  departmentId: string;
  submitterUserId: string;
  problem: string;
  impact: string;
  solution?: string;
  beneficiaries?: string;
  frequency?: string;
  timeSpent?: string;
  notes?: string;
  status: IdeaStatus;
  interviewSessionId?: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
};

export const innovationIdeaSchema = z.object({
  id: z.string(),
  title: z.string(),
  departmentId: z.string(),
  submitterUserId: z.string(),
  problem: z.string(),
  impact: z.string(),
  solution: z.string().optional(),
  beneficiaries: z.string().optional(),
  frequency: z.string().optional(),
  timeSpent: z.string().optional(),
  notes: z.string().optional(),
  status: z.custom<IdeaStatus>(),
  interviewSessionId: z.string().optional(),
  projectId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Interview = {
  id: string;
  ideaId: string;
  title: string;
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
  createdAt: string;
  updatedAt: string;
};

export type InterviewSession = {
  id: string;
  interviewId: string;
  ideaId: string;
  startedAt: string;
  endedAt?: string;
  maturityScore: number;
};

export type MessageRole = "USER" | "ASSISTANT" | "SYSTEM";

export type ChatMessage = {
  id: string;
  sessionId: string;
  ideaId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  attachmentIds?: string[];
  isDemoScripted?: boolean;
};

export type MessageAttachment = {
  id: string;
  messageId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  demoOnly: boolean;
};

export type RequirementSource = {
  id: string;
  requirementId: string;
  messageId?: string;
  excerpt: string;
};

export type RequirementVersion = {
  id: string;
  requirementId: string;
  version: number;
  content: string;
  status: RequirementStatus;
  createdAt: string;
  authorUserId?: string;
};

export const REQUIREMENT_MODULE_IDS = [
  "importacao",
  "conciliacao",
  "painel",
  "integracao",
  "seguranca",
] as const;

export type RequirementModuleId = (typeof REQUIREMENT_MODULE_IDS)[number];

export const IDEA_MODULE_STATUS_IDS = [
  "IN_DISCOVERY",
  "IN_SCOPE",
  "VALIDATED",
  "ON_HOLD",
] as const;

export type IdeaModuleStatus = (typeof IDEA_MODULE_STATUS_IDS)[number];

export type IdeaModule = {
  id: string;
  ideaId: string;
  /** Legado demo (slug); omitido em módulos HTTP. */
  moduleId?: RequirementModuleId;
  name: string;
  description: string;
  status: IdeaModuleStatus;
  updatedAt: string;
};

export type CreateIdeaModuleInput = {
  ideaId: string;
  moduleId?: RequirementModuleId;
  name: string;
  description: string;
  status: IdeaModuleStatus;
};

export type Requirement = {
  id: string;
  ideaId: string;
  code: string;
  title: string;
  summary: string;
  /** UUID do módulo (HTTP) ou slug demo legado */
  module: RequirementModuleId | string;
  category: "FUNCTIONAL" | "NON_FUNCTIONAL" | "BUSINESS_RULE" | "INTEGRATION";
  status: RequirementStatus;
  currentVersionId: string;
  updatedAt: string;
  architectComplement?: string;
};

export type CreateRequirementInput = {
  ideaId: string;
  code?: string;
  title: string;
  summary: string;
  module: RequirementModuleId | string;
  category: Requirement["category"];
  status: RequirementStatus;
};

export const requirementSchema = z.object({
  id: z.string(),
  ideaId: z.string(),
  code: z.string(),
  title: z.string(),
  summary: z.string(),
  module: z.string(),
  category: z.enum(["FUNCTIONAL", "NON_FUNCTIONAL", "BUSINESS_RULE", "INTEGRATION"]),
  status: z.custom<RequirementStatus>(),
  currentVersionId: z.string(),
  updatedAt: z.string(),
});

export type BusinessRule = {
  id: string;
  ideaId: string;
  code: string;
  description: string;
  requirementId?: string;
};

export type PendingQuestionStatus = "OPEN" | "ANSWERED" | "DISMISSED";

export type PendingQuestion = {
  id: string;
  ideaId: string;
  sessionId: string;
  question: string;
  context?: string;
  status: PendingQuestionStatus;
  answer?: string;
  createdAt: string;
  answeredAt?: string;
};

export type ReadinessAssessment = {
  id: string;
  ideaId: string;
  functionalCompleteness: number;
  nonFunctionalCompleteness: number;
  openQuestions: number;
  criticalGaps: number;
  readyForSpecification: boolean;
  updatedAt: string;
};

export type SpecificationDocument = {
  id: string;
  specificationVersionId: string;
  title: string;
  format: "MARKDOWN";
  content: string;
};

export type SpecificationVersion = {
  id: string;
  specificationId: string;
  version: number;
  status: "DRAFT" | "IN_REVIEW" | "APPROVED" | "REJECTED";
  createdAt: string;
  documentIds: string[];
};

export type Specification = {
  id: string;
  ideaId: string;
  title: string;
  currentVersionId: string;
  updatedAt: string;
};

export type ApprovalDecision = "APPROVED" | "CHANGES_REQUESTED" | "REJECTED";

export type Approval = {
  id: string;
  ideaId: string;
  specificationVersionId: string;
  decision: ApprovalDecision;
  priority?: "LOW" | "MEDIUM" | "HIGH";
  notes?: string;
  decidedByUserId: string;
  decidedAt: string;
};

export type ProjectStage =
  | "REQUIREMENTS"
  | "SPECIFICATION"
  | "APPROVAL"
  | "PLANNING"
  | "PROTOTYPING"
  | "BACKEND"
  | "FRONTEND"
  | "TESTING"
  | "HOMOLOGATION"
  | "RELEASE";

export type Project = {
  id: string;
  ideaId: string;
  name: string;
  departmentId: string;
  status: ProjectStatus;
  currentStage: ProjectStage;
  progressPercent: number;
  updatedAt: string;
};

export type NotificationType =
  | "IDEA_STATUS"
  | "PENDING_QUESTION"
  | "APPROVAL"
  | "PROJECT"
  | "SYSTEM";

export type Notification = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  ideaId?: string;
  projectId?: string;
  readAt?: string;
  createdAt: string;
};

export type AuditEvent = {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorUserId: string;
  metadata?: Record<string, string>;
  createdAt: string;
};

export type CreateIdeaInput = Omit<InnovationIdea, "id" | "createdAt" | "updatedAt" | "status"> & {
  status?: IdeaStatus;
};

export type UpdateIdeaInput = Partial<
  Omit<InnovationIdea, "id" | "createdAt" | "submitterUserId">
>;