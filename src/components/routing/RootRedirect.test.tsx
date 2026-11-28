// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { authQueryKeys } from "@/features/auth/query-keys";
import type { AuthSession } from "@/types/auth";

import { RootRedirect } from "./RootRedirect";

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

async function seedSession(queryClient: QueryClient, value: AuthSession | null) {
  loadSessionMock.mockResolvedValueOnce(value);
  await queryClient.prefetchQuery({
    queryKey: authQueryKeys.session(),
    queryFn: () => value,
  });
}

function renderRootRedirect(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<div data-testid="login-page">login</div>} />
          <Route
            path="/dashboard"
            element={<div data-testid="admin-home">admin home</div>}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("RootRedirect", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the spinner while the session query is loading", () => {
    loadSessionMock.mockReturnValue(new Promise(() => undefined));
    renderRootRedirect(createQueryClient());

    expect(screen.getByTestId("auth-spinner")).toBeTruthy();
  });

  it("redirects authenticated users to the events dashboard", async () => {
    const queryClient = createQueryClient();
    await seedSession(queryClient, session);
    renderRootRedirect(queryClient);

    await waitFor(() => {
      expect(screen.getByTestId("admin-home")).toBeTruthy();
    });
  });

  it("redirects unauthenticated users to login", async () => {
    const queryClient = createQueryClient();
    await seedSession(queryClient, null);
    renderRootRedirect(queryClient);

    await waitFor(() => {
      expect(screen.getByTestId("login-page")).toBeTruthy();
    });
  });

  it("hides the spinner after the session query settles unauthenticated", async () => {
    const queryClient = createQueryClient();
    await seedSession(queryClient, null);
    renderRootRedirect(queryClient);

    await waitFor(() => {
      expect(screen.getByTestId("login-page")).toBeTruthy();
    });

    expect(screen.queryByTestId("auth-spinner")).toBeNull();
  });
});
