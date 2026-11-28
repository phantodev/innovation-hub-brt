import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import type { LoginInput, LoginResult } from "@/features/auth/types";
import { ApiError } from "@/lib/api-client";
import type { AuthSession } from "@/types/auth";

const { authApiMock, authMockApiMock } = vi.hoisted(() => ({
  authApiMock: {
    login: vi.fn(),
    session: vi.fn(),
    logout: vi.fn(),
  },
  authMockApiMock: {
    login: vi.fn(),
  },
}));

vi.mock("@/features/auth/api/auth.api", () => ({
  authApi: authApiMock,
}));

vi.mock("@/mocks/api/auth.mock-api", () => ({
  authMockApi: authMockApiMock,
}));

vi.mock("@/config/env", () => ({
  env: {
    useMockApi: true,
    apiBaseUrl: "http://localhost:3001/api/v1",
  },
}));

const loginInput: LoginInput = {
  email: "superadmin@nexxusmice.com.br",
  password: "DemoAccess123!",
};

const session: AuthSession = {
  user: {
    id: "user-1",
    email: loginInput.email,
    name: "Admin",
  },
};

const loginResult: LoginResult = session;

import { authService } from "./auth.service";

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates login exclusively to authApi", async () => {
    authApiMock.login.mockResolvedValueOnce(loginResult);

    await expect(authService.login(loginInput)).resolves.toEqual(loginResult);

    expect(authApiMock.login).toHaveBeenCalledWith(loginInput);
    expect(authMockApiMock.login).not.toHaveBeenCalled();
  });

  it("delegates loadSession exclusively to authApi.session", async () => {
    authApiMock.session.mockResolvedValueOnce(session);

    await expect(authService.loadSession()).resolves.toEqual(session);
    expect(authApiMock.session).toHaveBeenCalledOnce();
    expect(authMockApiMock.login).not.toHaveBeenCalled();
  });

  it("returns null when session loading receives 401", async () => {
    authApiMock.session.mockRejectedValueOnce(new ApiError("UNAUTHORIZED", 401));

    await expect(authService.loadSession()).resolves.toBeNull();
  });

  it("returns null when session loading receives 404 (BFF route not ready)", async () => {
    authApiMock.session.mockRejectedValueOnce(new ApiError("NOT_FOUND", 404));

    await expect(authService.loadSession()).resolves.toBeNull();
  });

  it("rethrows non-401 session failures", async () => {
    const failure = new ApiError("KEYCLOAK_UNAVAILABLE", 503);
    authApiMock.session.mockRejectedValueOnce(failure);

    await expect(authService.loadSession()).rejects.toBe(failure);
  });

  it("delegates logout exclusively to authApi", async () => {
    authApiMock.logout.mockResolvedValueOnce(undefined);

    await expect(authService.logout()).resolves.toBeUndefined();
    expect(authApiMock.logout).toHaveBeenCalledOnce();
    expect(authMockApiMock.login).not.toHaveBeenCalled();
  });

});
