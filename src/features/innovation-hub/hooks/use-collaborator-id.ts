import { useDemoProfileStore } from "@/stores/demo-profile-store";

/** Demo user id for colaborador actions (seed: USR-DEMO). */
export const DEMO_COLLABORATOR_USER_ID = "USR-DEMO";
export const DEMO_ADMIN_USER_ID = "USR-ADMIN";

export function useCollaboratorId(): string {
  const profile = useDemoProfileStore((s) => s.profile);
  return profile === "ADMIN" ? DEMO_ADMIN_USER_ID : DEMO_COLLABORATOR_USER_ID;
}