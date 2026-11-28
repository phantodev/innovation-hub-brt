// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { authQueryKeys } from "@/features/auth/query-keys";
import type { AuthSession } from "@/types/auth";

import { useLogout } from "./useLogout";

const { logoutMock, navigateMock, loadSessionMock } = vi.hoisted(() => ({
  logoutMock: vi.fn(),
  navigateMock: vi.fn(),
  loadSessionMock: vi.fn(),
}));

vi.mock("../services/auth.service", () => ({
  authService: {
    logout: logoutMock,
    loadSession: loadSessionMock,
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

describe("useLogout", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    loadSessionMock.mockResolvedValue(session);
    logoutMock.mockResolvedValue(undefined);
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  it("calls the BFF logout endpoint", async () => {
    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    await result.current();

    expect(logoutMock).toHaveBeenCalledOnce();
  });

  it("clears the canonical session query", async () => {
    queryClient.setQueryData(authQueryKeys.session(), session);
    queryClient.setQueryData(["events", "list"], { items: [] });

    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    await result.current();

    expect(queryClient.getQueryData(authQueryKeys.session())).toBeUndefined();
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
  });

  it("navigates to /login after logout", async () => {
    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    await result.current();

    expect(navigateMock).toHaveBeenCalledWith("/login", { replace: true });
  });

  it("clears client state even when BFF logout fails", async () => {
    logoutMock.mockRejectedValueOnce(new Error("network"));
    queryClient.setQueryData(authQueryKeys.session(), session);

    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    await result.current();

    expect(queryClient.getQueryData(authQueryKeys.session())).toBeUndefined();
    expect(navigateMock).toHaveBeenCalledWith("/login", { replace: true });
  });

  it("clears private queries before navigating to login", async () => {
    queryClient.setQueryData(authQueryKeys.session(), session);
    queryClient.setQueryData(["private", "events"], { items: [{ id: "1" }] });

    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    await result.current();

    expect(queryClient.getQueryData(["private", "events"])).toBeUndefined();
    expect(navigateMock).toHaveBeenCalledWith("/login", { replace: true });
  });

  it("exposes an async logout function", async () => {
    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    const pending = result.current();
    expect(pending).toBeInstanceOf(Promise);
    await pending;

    await waitFor(() => {
      expect(logoutMock).toHaveBeenCalledOnce();
    });
  });
});
