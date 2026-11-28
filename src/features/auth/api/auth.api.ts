import { env } from "@/config/env";
import { authMockApi } from "@/mocks/api/auth.mock-api";
import { apiClient } from "@/lib/api-client";

import type { LoginInput, LoginResult } from "../types";
import type { AuthSession } from "@/types/auth";

export const CSRF_HEADER_NAME = "X-BRT-CSRF";

/**
 * App BFF contract under `/api/v1`. Keycloak realm/client paths stay open (T7).
 */
const BASE_PATH = "/auth";

export type CsrfResult = {
  csrfToken: string;
};

const authHttpApi = {
  csrf(): Promise<CsrfResult> {
    return apiClient.get<CsrfResult>(`${BASE_PATH}/csrf`);
  },

  async login(input: LoginInput): Promise<LoginResult> {
    const { csrfToken } = await authHttpApi.csrf();
    return apiClient.post<LoginResult>(`${BASE_PATH}/login`, input, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
    });
  },

  session(): Promise<AuthSession> {
    return apiClient.get<AuthSession>(`${BASE_PATH}/session`, { silent: true });
  },

  async logout(): Promise<void> {
    const { csrfToken } = await authHttpApi.csrf();
    await apiClient.post<void>(`${BASE_PATH}/logout`, undefined, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
    });
  },

  async acceptInvite(input: {
    token: string;
    password: string;
    name?: string;
  }): Promise<LoginResult> {
    const { csrfToken } = await authHttpApi.csrf();
    return apiClient.post<LoginResult>(`${BASE_PATH}/accept-invite`, input, {
      headers: { [CSRF_HEADER_NAME]: csrfToken },
    });
  },
};

export const authApi = env.useMockApi ? authMockApi : authHttpApi;