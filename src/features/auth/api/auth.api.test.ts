import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import type { LoginInput, LoginResult } from "@/features/auth/types";

import { CSRF_HEADER_NAME, authApi } from "./auth.api";

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: {
    get: getMock,
    post: postMock,
  },
}));

vi.mock("@/config/env", () => ({
  env: {
    useMockApi: false,
    apiBaseUrl: "http://localhost:3001/api/v1",
  },
}));

const loginInput: LoginInput = {
  email: "admin@grupobrt.com.br",
  password: "Backoffice123!",
};

const loginResult: LoginResult = {
  user: {
    id: "user-1",
    email: loginInput.email,
    name: "Admin",
  },
};

describe("authApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requests CSRF from GET /auth/csrf", async () => {
    getMock.mockResolvedValueOnce({ csrfToken: "csrf-anon" });

    await expect(authApi.csrf()).resolves.toEqual({ csrfToken: "csrf-anon" });
    expect(getMock).toHaveBeenCalledWith("/auth/csrf");
  });

  it("obtains CSRF before login and sends X-BRT-CSRF", async () => {
    getMock.mockResolvedValueOnce({ csrfToken: "csrf-login" });
    postMock.mockResolvedValueOnce(loginResult);

    await expect(authApi.login(loginInput)).resolves.toEqual(loginResult);

    expect(getMock).toHaveBeenCalledBefore(postMock);
    expect(getMock).toHaveBeenCalledWith("/auth/csrf");
    expect(postMock).toHaveBeenCalledWith("/auth/login", loginInput, {
      headers: { [CSRF_HEADER_NAME]: "csrf-login" },
    });
  });

  it("loads the current session from GET /auth/session", async () => {
    getMock.mockResolvedValueOnce(loginResult);

    await expect(authApi.session()).resolves.toEqual(loginResult);
    expect(getMock).toHaveBeenCalledWith("/auth/session", { silent: true });
  });

  it("obtains session-bound CSRF before logout and posts to /auth/logout", async () => {
    getMock.mockResolvedValueOnce({ csrfToken: "csrf-logout" });
    postMock.mockResolvedValueOnce(undefined);

    await expect(authApi.logout()).resolves.toBeUndefined();

    expect(getMock).toHaveBeenCalledBefore(postMock);
    expect(getMock).toHaveBeenCalledWith("/auth/csrf");
    expect(postMock).toHaveBeenCalledWith("/auth/logout", undefined, {
      headers: { [CSRF_HEADER_NAME]: "csrf-logout" },
    });
  });

  it("never places credentials or tokens in GET paths", async () => {
    getMock.mockResolvedValueOnce({ csrfToken: "csrf-anon" });
    getMock.mockResolvedValueOnce(loginResult);

    await authApi.login(loginInput);
    await authApi.session();

    for (const [path] of getMock.mock.calls) {
      expect(String(path)).not.toContain(loginInput.password);
      expect(String(path)).not.toContain("csrf-anon");
    }
  });

});
