// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { authQueryKeys } from "@/features/auth/query-keys";
import type { AuthSession } from "@/types/auth";

import { ProtectedRoute } from "./ProtectedRoute";

const { loadSessionMock } = vi.hoisted(() => ({
  loadSessionMock: vi.fn(),
}));

vi.mock("@/features/auth/services/auth.service", () => ({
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

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

async function seedSession(queryClient: QueryClient, value: AuthSession | null) {
  loadSessionMock.mockResolvedValueOnce(value);
  await queryClient.prefetchQuery({
    queryKey: authQueryKeys.session(),
    queryFn: () => authServiceLoadSession(value),
  });
}

async function authServiceLoadSession(value: AuthSession | null) {
  return value;
}

async function renderProtectedRoute(
  sessionValue: AuthSession | null,
  initialEntry = "/admin",
) {
  const queryClient = createQueryClient();
  await seedSession(queryClient, sessionValue);

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<div data-testid="login-page">login</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<div data-testid="protected-outlet">protected</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ProtectedRoute", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the outlet for an authenticated session", async () => {
    await renderProtectedRoute(session);

    await waitFor(() => {
      expect(screen.getByTestId("protected-outlet")).toBeTruthy();
    });
  });

  it("redirects unauthenticated users to login after hydration settles", async () => {
    await renderProtectedRoute(null);

    await waitFor(() => {
      expect(screen.getByTestId("login-page")).toBeTruthy();
    });
  });

  it("honors a custom redirect target for unauthenticated users", async () => {
    const queryClient = createQueryClient();
    await seedSession(queryClient, null);

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/admin"]}>
          <Routes>
            <Route path="/custom-login" element={<div data-testid="custom-login">custom</div>} />
            <Route element={<ProtectedRoute redirectTo="/custom-login" />}>
              <Route path="/admin" element={<div data-testid="protected-outlet">protected</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("custom-login")).toBeTruthy();
    });
  });
});
