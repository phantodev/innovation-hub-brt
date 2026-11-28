import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { authService } from "../services/auth.service";
import { useAuth } from "./useAuth";

export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clearSession } = useAuth();

  return async function logout() {
    try {
      await authService.logout();
    } catch {
      // Local session ends even when revoke fails (AHS-08 / backend logout contract).
    } finally {
      clearSession();
      queryClient.clear();
      void navigate("/login", { replace: true });
    }
  };
}
