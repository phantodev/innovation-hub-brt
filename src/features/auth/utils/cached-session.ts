import { queryClient } from "@/app/query-client";
import type { AuthSession } from "@/types/auth";

import { authQueryKeys } from "../query-keys";

export function getCachedSession(): AuthSession | null {
  return queryClient.getQueryData<AuthSession | null>(authQueryKeys.session()) ?? null;
}

export function getCachedActorName(fallback = "Administrador BRT"): string {
  return getCachedSession()?.user.name ?? fallback;
}
