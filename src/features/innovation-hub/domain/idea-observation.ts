import type { UserProfile } from "./types";

export type ObservationApprovalLevel =
  | "NONE"
  | "OWNER_AND_ARCHITECT"
  | "OWNER_ARCHITECT_PM"
  | "OWNER_ARCHITECT_PM_VP";

export type ObservationStatus = "EFFECTIVE" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED";

export type ObservationSlotStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ObservationApproverProfile =
  | "COLLABORATOR"
  | "ARCHITECT"
  | "PRODUCT_MANAGER"
  | "VICE_PRESIDENCY";

export const OBSERVATION_APPROVER_PROFILES: ObservationApproverProfile[] = [
  "COLLABORATOR",
  "ARCHITECT",
  "PRODUCT_MANAGER",
  "VICE_PRESIDENCY",
];

export type ObservationApprovalSlot = {
  requiredProfile: UserProfile;
  status: ObservationSlotStatus;
  actorDisplayName: string | null;
  actedAt: string | null;
};

export type IdeaObservation = {
  id: string;
  ideaId: string;
  title: string;
  description: string;
  approvalLevel: ObservationApprovalLevel;
  status: ObservationStatus;
  createdAt: string;
  createdByUserId: string;
  approvalSlots: ObservationApprovalSlot[];
};

/** COLLABORATOR slot = dono da ideia. */
export function userCanApproveSlot(
  userId: string,
  userProfile: UserProfile,
  ideaSubmitterId: string,
  slot: ObservationApprovalSlot,
): boolean {
  if (slot.status !== "PENDING") return false;
  if (slot.requiredProfile === "COLLABORATOR") return userId === ideaSubmitterId;
  if (slot.requiredProfile === "VICE_PRESIDENCY") {
    return userProfile === "VICE_PRESIDENCY" || userProfile === "EXECUTIVE";
  }
  return userProfile === slot.requiredProfile;
}

export function observationNeedsMyApproval(
  userId: string,
  userProfile: UserProfile,
  ideaSubmitterId: string,
  observation: IdeaObservation,
): boolean {
  if (observation.status !== "PENDING_APPROVAL") return false;
  return observation.approvalSlots.some((slot) =>
    userCanApproveSlot(userId, userProfile, ideaSubmitterId, slot),
  );
}