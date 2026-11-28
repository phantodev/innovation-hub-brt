import { authApi } from "@/features/auth/api/auth.api";
import type { LoginInput, LoginResult } from "@/features/auth/types";
import { ApiError } from "@/lib/api-client";
import type { AuthSession } from "@/types/auth";

export const authService = {
  async login(input: LoginInput): Promise<LoginResult> {
    return authApi.login(input);
  },

  async loadSession(): Promise<AuthSession | null> {
    try {
      return await authApi.session();
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
        return null;
      }
      throw error;
    }
  },

  logout(): Promise<void> {
    return authApi.logout();
  },
};