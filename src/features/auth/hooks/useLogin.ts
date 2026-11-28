import { useMutation } from "@tanstack/react-query";
import { useCallback } from "react";
import { useNavigate } from "react-router";

import { authService } from "../services/auth.service";
import { useAuth } from "./useAuth";
import { AUTH_HOME, type LoginInput } from "../types";
import { authQueryKeys } from "../query-keys";
import { toAuthMutationError } from "../utils/auth-mutation-error";

export function useLogin() {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const mutation = useMutation({
    mutationKey: authQueryKeys.login(),
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (result) => {
      setSession(result);
      void navigate(AUTH_HOME, { replace: true });
    },
  });
  const { mutate } = mutation;

  const login = useCallback(
    (email: string, password: string) => {
      mutate({ email, password });
    },
    [mutate],
  );

  return {
    data: mutation.data,
    isLoading: mutation.isPending,
    error: mutation.isError ? toAuthMutationError(mutation.error, "login") : null,
    login,
    reset: mutation.reset,
  };
}
