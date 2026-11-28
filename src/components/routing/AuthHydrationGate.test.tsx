// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { authQueryKeys } from "@/features/auth/query-keys";
import type { AuthSession } from "@/types/auth";

import { AuthHydrationGate } from "./AuthHydrationGate";

const { loadSessionMock } = vi.hoisted(() => ({
  loadSessionMock: vi.fn(),
}));

vi.mock("@/features/auth/services/auth.service", () => ({
  authService: {
    loadSession: loadSessionMock,
  },
}));

vi.mock("@heroui/react", () => ({
  Spinner: () => <div data-testid="auth-spinner" />,
}));

const session: AuthSession = {
  user: {
    id: "user-1",
    email: "admin@grupobrt.com.br",
    name: "Admin",
  },
};

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function renderGate(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthHydrationGate>
        <div data-testid="app-content">ready</div>
      </AuthHydrationGate>
    </QueryClientProvider>,
  );
}

describe("AuthHydrationGate", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the loading shell while the session query is pending", () => {
    loadSessionMock.mockReturnValue(new Promise(() => undefined));
    renderGate(createQueryClient());

    expect(screen.getByTestId("auth-spinner")).toBeTruthy();
    expect(screen.queryByTestId("app-content")).toBeNull();
  });

  it("renders children after a successful session load", async () => {
    loadSessionMock.mockResolvedValueOnce(session);
    renderGate(createQueryClient());

    await waitFor(() => {
      expect(screen.getByTestId("app-content")).toBeTruthy();
    });

    expect(screen.queryByTestId("auth-spinner")).toBeNull();
  });

  it("renders children after 401 settles to unauthenticated", async () => {
    loadSessionMock.mockResolvedValueOnce(null);
    renderGate(createQueryClient());

    await waitFor(() => {
      expect(screen.getByTestId("app-content")).toBeTruthy();
    });
  });

  it("does not create authenticated state on transient failure", async () => {
    loadSessionMock.mockRejectedValueOnce(new Error("network down"));
    const queryClient = createQueryClient();

    renderGate(queryClient);

    await waitFor(() => {
      expect(screen.getByTestId("app-content")).toBeTruthy();
    });

    expect(queryClient.getQueryData(authQueryKeys.session())).toBeUndefined();
  });

  it("rebuilds from loadSession on reload with a fresh query client", async () => {
    loadSessionMock.mockResolvedValueOnce(null);
    const firstClient = createQueryClient();
    const first = renderGate(firstClient);

    await waitFor(() => {
      expect(screen.getByTestId("app-content")).toBeTruthy();
    });

    first.unmount();
    cleanup();

    loadSessionMock.mockResolvedValueOnce(session);
    const reloadedClient = createQueryClient();
    renderGate(reloadedClient);

    await waitFor(() => {
      expect(reloadedClient.getQueryData(authQueryKeys.session())).toEqual(session);
    });
  });

  it("shows the loading shell again on a fresh mount before session settles", () => {
    loadSessionMock.mockReturnValue(new Promise(() => undefined));
    renderGate(createQueryClient());
    expect(screen.getByTestId("auth-spinner")).toBeTruthy();
  });

  it("keeps children hidden until the initial session query settles", async () => {
    let resolveSession: (value: AuthSession | null) => void = () => undefined;
    loadSessionMock.mockReturnValueOnce(
      new Promise<AuthSession | null>((resolve) => {
        resolveSession = resolve;
      }),
    );

    renderGate(createQueryClient());
    expect(screen.queryByTestId("app-content")).toBeNull();

    resolveSession(session);

    await waitFor(() => {
      expect(screen.getByTestId("app-content")).toBeTruthy();
    });
  });
});
