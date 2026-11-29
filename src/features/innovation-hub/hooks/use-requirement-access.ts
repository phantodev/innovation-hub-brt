import { env } from "@/config/env";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useDemoProfileStore } from "@/stores/demo-profile-store";

import { useCollaboratorId } from "./use-collaborator-id";
import { ideaService, type IdeaListItem } from "@/services/ideaService";
import { isRequirementMutationLocked } from "@/services/requirementService";

type IdeaRef = Pick<IdeaListItem, "submitterUserId" | "status">;

export function useRequirementAccess(ideaId: string, ideaFromPage?: IdeaRef) {
  const demoProfile = useDemoProfileStore((s) => s.profile);
  const { session } = useAuth();
  const profile = env.useMockApi
    ? demoProfile
    : (session?.user?.profile ?? "COLLABORATOR");
  const actorId = useCollaboratorId();
  const ideas = ideaService.useList();
  const idea =
    ideaFromPage ??
    ideas.find((i) => i.id === ideaId) ??
    ideaService.getById(ideaId);
  const submitterId = idea?.submitterUserId;

  const isOwner = Boolean(submitterId && actorId === submitterId);

  const mutationLocked = isRequirementMutationLocked(idea?.status);
  const isAdmin = profile === "ADMIN";
  const isArchitect = profile === "ARCHITECT";

  const canMutateRf = isOwner && !isAdmin && !mutationLocked;
  const canEditObservations = isArchitect && !mutationLocked;
  const canMutateRn = canMutateRf;

  const adminOwnerReadOnly = isOwner && isAdmin && !mutationLocked;

  return {
    profile,
    isOwner,
    mutationLocked,
    canMutateRf,
    canEditObservations,
    canMutateRn,
    adminOwnerReadOnly,
    readOnlyUi: isAdmin || (!isOwner && !isArchitect),
  };
}