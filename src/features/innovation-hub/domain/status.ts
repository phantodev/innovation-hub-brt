export type IdeaLifecycleStatus =
  | "DRAFT"
  | "PROTOTYPED"
  | "IN_DEVELOPMENT"
  | "WAITING_ADJUSTMENTS"
  | "PUBLISHED"
  | "DELIVERED";

export const IDEA_LIFECYCLE_STATUSES = [
  "DRAFT",
  "PROTOTYPED",
  "IN_DEVELOPMENT",
  "WAITING_ADJUSTMENTS",
  "PUBLISHED",
  "DELIVERED",
] as const satisfies readonly IdeaLifecycleStatus[];

export const IDEA_NON_DELETABLE_STATUSES: IdeaLifecycleStatus[] = ["PUBLISHED", "DELIVERED"];

export function isIdeaDeletable(status: IdeaStatus): boolean {
  if (IDEA_NON_DELETABLE_STATUSES.includes(status as IdeaLifecycleStatus)) {
    return false;
  }
  return true;
}

export type IdeaStatus =
  | IdeaLifecycleStatus
  | "SUBMITTED"
  | "IN_DISCOVERY"
  | "WAITING_INFORMATION"
  | "READY_FOR_SPECIFICATION"
  | "GENERATING_SPECIFICATION"
  | "WAITING_APPROVAL"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

/** @deprecated Prefer APPROVED — alias usado em seeds antigos. */
export type LegacyIdeaStatus = IdeaStatus | "DEPLOYED";

export type ProjectStatus =
  | "APPROVED_BACKLOG"
  | "PLANNING"
  | "PROTOTYPING"
  | "IN_DEVELOPMENT"
  | "IN_TESTING"
  | "IN_REVIEW"
  | "STAGING"
  | "WAITING_RELEASE"
  | "DEPLOYED"
  | "BLOCKED"
  | "CANCELLED";

export type RequirementStatus =
  | "IDENTIFIED"
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "CONFLICTING"
  | "MISSING"
  | "SUPERSEDED";

export type IdeaStatusTone = "" | "purple" | "blue" | "amber" | "green" | "red";

export const IDEA_STATUS_META: Record<
  IdeaStatus,
  { labelKey: string; tone: IdeaStatusTone }
> = {
  DRAFT: { labelKey: "status.draft", tone: "amber" },
  PROTOTYPED: { labelKey: "status.prototyped", tone: "purple" },
  IN_DEVELOPMENT: { labelKey: "status.inDevelopmentLifecycle", tone: "blue" },
  WAITING_ADJUSTMENTS: { labelKey: "status.waitingAdjustments", tone: "amber" },
  PUBLISHED: { labelKey: "status.published", tone: "green" },
  DELIVERED: { labelKey: "status.deliveredLifecycle", tone: "green" },
  SUBMITTED: { labelKey: "status.submitted", tone: "purple" },
  IN_DISCOVERY: { labelKey: "status.inDiscovery", tone: "blue" },
  WAITING_INFORMATION: { labelKey: "status.waitingInformation", tone: "amber" },
  READY_FOR_SPECIFICATION: { labelKey: "status.readyForSpecification", tone: "green" },
  GENERATING_SPECIFICATION: { labelKey: "status.generatingSpecification", tone: "blue" },
  WAITING_APPROVAL: { labelKey: "status.waitingApproval", tone: "amber" },
  CHANGES_REQUESTED: { labelKey: "status.changesRequested", tone: "amber" },
  APPROVED: { labelKey: "status.approved", tone: "green" },
  REJECTED: { labelKey: "status.rejected", tone: "red" },
  CANCELLED: { labelKey: "status.cancelled", tone: "" },
};

const IDEA_TRANSITIONS: Partial<Record<IdeaStatus, IdeaStatus[]>> = {
  DRAFT: ["SUBMITTED", "CANCELLED"],
  SUBMITTED: ["IN_DISCOVERY", "CANCELLED"],
  IN_DISCOVERY: ["WAITING_INFORMATION", "READY_FOR_SPECIFICATION", "CANCELLED"],
  WAITING_INFORMATION: ["IN_DISCOVERY", "CANCELLED"],
  READY_FOR_SPECIFICATION: ["GENERATING_SPECIFICATION", "CANCELLED"],
  GENERATING_SPECIFICATION: ["WAITING_APPROVAL", "CANCELLED"],
  WAITING_APPROVAL: ["APPROVED", "CHANGES_REQUESTED", "REJECTED", "CANCELLED"],
  CHANGES_REQUESTED: ["WAITING_APPROVAL", "IN_DISCOVERY", "CANCELLED"],
  APPROVED: [],
  REJECTED: [],
  CANCELLED: [],
};

const PROJECT_TRANSITIONS: Partial<Record<ProjectStatus, ProjectStatus[]>> = {
  APPROVED_BACKLOG: ["PLANNING", "CANCELLED", "BLOCKED"],
  PLANNING: ["PROTOTYPING", "BLOCKED", "CANCELLED"],
  PROTOTYPING: ["IN_DEVELOPMENT", "BLOCKED", "CANCELLED"],
  IN_DEVELOPMENT: ["IN_TESTING", "BLOCKED", "CANCELLED"],
  IN_TESTING: ["IN_REVIEW", "BLOCKED", "CANCELLED"],
  IN_REVIEW: ["STAGING", "BLOCKED", "CANCELLED"],
  STAGING: ["WAITING_RELEASE", "BLOCKED", "CANCELLED"],
  WAITING_RELEASE: ["DEPLOYED", "BLOCKED", "CANCELLED"],
  DEPLOYED: [],
  BLOCKED: ["PLANNING", "IN_DEVELOPMENT", "CANCELLED"],
  CANCELLED: [],
};

const REQUIREMENT_TRANSITIONS: Partial<Record<RequirementStatus, RequirementStatus[]>> = {
  IDENTIFIED: ["PENDING_CONFIRMATION", "CONFIRMED", "MISSING"],
  PENDING_CONFIRMATION: ["CONFIRMED", "CONFLICTING", "MISSING"],
  CONFIRMED: ["SUPERSEDED"],
  CONFLICTING: ["PENDING_CONFIRMATION", "CONFIRMED", "MISSING"],
  MISSING: ["IDENTIFIED", "PENDING_CONFIRMATION"],
  SUPERSEDED: [],
};

export function canTransitionIdea(from: IdeaStatus, to: IdeaStatus): boolean {
  return IDEA_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canTransitionProject(from: ProjectStatus, to: ProjectStatus): boolean {
  return PROJECT_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canTransitionRequirement(from: RequirementStatus, to: RequirementStatus): boolean {
  return REQUIREMENT_TRANSITIONS[from]?.includes(to) ?? false;
}

export function normalizeLegacyIdeaStatus(status: LegacyIdeaStatus): IdeaStatus {
  if (status === "DEPLOYED") return "APPROVED";
  return status;
}

export function ideaStatusBadgeClass(tone: IdeaStatusTone): string {
  const toneClass: Record<IdeaStatusTone, string> = {
    "": "bg-[var(--ih-soft)] text-[var(--ih-muted)]",
    purple: "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]",
    blue: "bg-[var(--ih-blue-soft)] text-[var(--ih-blue)]",
    amber: "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]",
    green: "bg-[var(--ih-green-soft)] text-[var(--ih-green)]",
    red: "bg-[var(--ih-red-soft,#fde8e8)] text-[var(--ih-red,#b42318)]",
  };
  return toneClass[tone];
}