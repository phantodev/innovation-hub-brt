import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import type { AuthSession } from "@/types/auth";

import { authQueryKeys } from "../query-keys";
import { authService } from "../services/auth.service";

export function useAuth() {
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: authQueryKeys.session(),
    queryFn: () => authService.loadSession(),
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const session = sessionQuery.data ?? null;

  const setSession = useCallback(
    (next: AuthSession) => {
      queryClient.setQueryData(authQueryKeys.session(), next);
    },
    [queryClient],
  );

  const clearSession = useCallback(() => {
    queryClient.setQueryData(authQueryKeys.session(), null);
  }, [queryClient]);

  return {
    session,
    isAuthenticated: session !== null,
    isLoading: sessionQuery.isPending,
    setSession,
    clearSession,
    signOut: clearSession,
  };
}
