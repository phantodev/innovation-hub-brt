// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { authQueryKeys } from "@/features/auth/query-keys";
import { ApiError } from "@/lib/api-client";
import type { AuthSession } from "@/types/auth";

import { useLogin } from "./useLogin";

const { loginMock, navigateMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock("@/features/auth/services/auth.service", () => ({
  authService: {
    login: loginMock,
    loadSession: vi.fn().mockResolvedValue(null),
  },
}));

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

const session: AuthSession = {
  user: {
    id: "user-1",
    email: "admin@grupobrt.com.br",
    name: "Admin",
  },
};

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useLogin", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
  });

  it("starts idle without error", () => {
    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("seeds the canonical session query after successful login", async () => {
    loginMock.mockResolvedValueOnce(session);

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "DemoAccess123!");

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(queryClient.getQueryData(authQueryKeys.session())).toEqual(session);
  });

  it("navigates to the events dashboard after successful login", async () => {
    loginMock.mockResolvedValueOnce(session);

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "DemoAccess123!");

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/dashboard", { replace: true });
    });
  });

  it("maps INVALID_CREDENTIALS failures to translated invalidCredentials", async () => {
    loginMock.mockRejectedValueOnce(new ApiError("INVALID_CREDENTIALS", 401));

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "WrongPassword123!");

    await waitFor(() => {
      expect(result.current.error?.messageKey).toBe("invalidCredentials");
    });
  });

  it("maps non-401 failures to loginError", async () => {
    loginMock.mockRejectedValueOnce(new ApiError("KEYCLOAK_UNAVAILABLE", 503));

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "DemoAccess123!");

    await waitFor(() => {
      expect(result.current.error?.messageKey).toBe("loginError");
    });
  });

  it("does not seed session data when login fails", async () => {
    loginMock.mockRejectedValueOnce(new ApiError("INVALID_CREDENTIALS", 401));

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "WrongPassword123!");

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    expect(queryClient.getQueryData(authQueryKeys.session())).not.toEqual(session);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("exposes loading state while login is pending", async () => {
    let resolveLogin: (value: AuthSession) => void = () => {};
    loginMock.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveLogin = resolve;
      }),
    );

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "DemoAccess123!");

    await waitFor(() => {
      expect(result.current.isLoading).toBe(true);
    });

    resolveLogin(session);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it("clears mutation state through reset", async () => {
    loginMock.mockRejectedValueOnce(new ApiError("INVALID_CREDENTIALS", 401));

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.login("superadmin@nexxusmice.com.br", "WrongPassword123!");

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    result.current.reset();

    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });
  });
});
