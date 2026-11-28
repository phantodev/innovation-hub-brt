import { useMemo } from "react";

import type { AuthSession } from "@/types/auth";
import { useDemoProfileStore } from "@/stores/demo-profile-store";

import { buildAdminNav } from "./admin-nav";
import { buildCollaboratorNav } from "./collaborator-nav";
import type { AppNavEntry } from "./types";

export function filterInteegraAdminNav(_session: AuthSession | null): AppNavEntry[] {
  const profile = useDemoProfileStore.getState().profile;
  return profile === "ADMIN" ? buildAdminNav() : buildCollaboratorNav();
}

export function useInnovationNav(_session: AuthSession | null): AppNavEntry[] {
  const profile = useDemoProfileStore((s) => s.profile);
  return useMemo(
    () => (profile === "ADMIN" ? buildAdminNav() : buildCollaboratorNav()),
    [profile],
  );
}