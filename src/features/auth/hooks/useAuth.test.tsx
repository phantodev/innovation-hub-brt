// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { ApiError } from "@/lib/api-client";
import type { AuthSession } from "@/types/auth";

import { authQueryKeys } from "../query-keys";
import { useAuth } from "./useAuth";

const { loadSessionMock } = vi.hoisted(() => ({
  loadSessionMock: vi.fn(),
}));

vi.mock("../services/auth.service", () => ({
  authService: {
    loadSession: loadSessionMock,
  },
}));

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

describe("useAuth", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
  });

  it("loads session through authService.loadSession", async () => {
    loadSessionMock.mockResolvedValueOnce(session);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(loadSessionMock).toHaveBeenCalledOnce();
    expect(result.current.session).toEqual(session);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it("treats 401 as settled unauthenticated state", async () => {
    loadSessionMock.mockResolvedValueOnce(null);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.session).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("surfaces transient load failures without creating authenticated state", async () => {
    loadSessionMock.mockRejectedValueOnce(new ApiError("KEYCLOAK_UNAVAILABLE", 503));

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.session).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("does not retry session loading after failure", async () => {
    loadSessionMock.mockRejectedValueOnce(new ApiError("KEYCLOAK_UNAVAILABLE", 503));

    renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(loadSessionMock).toHaveBeenCalledOnce();
    });
  });

  it("updates only the canonical session query on setSession", async () => {
    loadSessionMock.mockResolvedValueOnce(null);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    result.current.setSession(session);

    await waitFor(() => {
      expect(result.current.session).toEqual(session);
    });

    expect(queryClient.getQueryData(authQueryKeys.session())).toEqual(session);
  });

  it("clears only the canonical session query on clearSession", async () => {
    loadSessionMock.mockResolvedValueOnce(session);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    result.current.clearSession();

    await waitFor(() => {
      expect(result.current.session).toBeNull();
    });

    expect(queryClient.getQueryData(authQueryKeys.session())).toBeNull();
  });

  it("exposes signOut as clearSession", async () => {
    loadSessionMock.mockResolvedValueOnce(session);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    result.current.signOut();

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  it("rebuilds session from loadSession on remount (F5 simulation)", async () => {
    loadSessionMock.mockResolvedValueOnce(null);

    const firstClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const first = renderHook(() => useAuth(), {
      wrapper: createWrapper(firstClient),
    });

    await waitFor(() => {
      expect(first.result.current.isLoading).toBe(false);
    });

    first.unmount();

    loadSessionMock.mockResolvedValueOnce(session);

    const reloadedClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const second = renderHook(() => useAuth(), {
      wrapper: createWrapper(reloadedClient),
    });

    await waitFor(() => {
      expect(second.result.current.session).toEqual(session);
    });
  });
});
