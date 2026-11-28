import type { LoginInput, LoginResult } from "@/features/auth/types";
import { ApiError } from "@/lib/api-client";

import {
  persistMockSession,
  readPersistedMockSession,
  resolveMockLogin,
} from "../auth.mock";
import { mockDelay } from "../mock-delay";

import type { CsrfResult } from "@/features/auth/api/auth.api";

export const authMockApi = {
  async csrf(): Promise<CsrfResult> {
    await mockDelay(40);
    return { csrfToken: "mock-csrf-token" };
  },

  async login(input: LoginInput): Promise<LoginResult> {
    await mockDelay();
    const result = resolveMockLogin(input);
    if (!result) {
      throw new ApiError("INVALID_CREDENTIALS", 401);
    }
    persistMockSession(result);
    return result;
  },

  async session(): Promise<LoginResult> {
    await mockDelay(60);
    const persisted = readPersistedMockSession();
    if (!persisted) {
      throw new ApiError("UNAUTHORIZED", 401);
    }
    return persisted;
  },

  async logout(): Promise<void> {
    await mockDelay(40);
    persistMockSession(null);
  },
};