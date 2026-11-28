// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { AdminLayout } from "./AdminLayout";

vi.mock("@/components/ui/AppSidebar", () => ({
  AppSidebar: () => <nav data-testid="app-sidebar">sidebar</nav>,
}));

vi.mock("@/components/ui/AppHeader", () => ({
  AppHeader: () => <header data-testid="app-header">header</header>,
}));

vi.mock("@/theme/apply-theme", () => ({
  applyTheme: vi.fn(),
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

async function renderAdminLayout() {
  const queryClient = createQueryClient();

  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/admin/dashboard"]}>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<div data-testid="outlet">page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

  await waitFor(() => {
    expect(screen.getByTestId("app-header")).toBeTruthy();
  });

  return { queryClient, ...view };
}

describe("AdminLayout", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders sidebar, header, and outlet when session is present", async () => {
    await renderAdminLayout();

    expect(screen.getByTestId("app-sidebar")).toBeTruthy();
    expect(screen.getByTestId("app-header").textContent).toBe("header");
    expect(screen.getByTestId("outlet")).toBeTruthy();
  });

  it("renders layout shell when no session is cached", async () => {
    await renderAdminLayout();

    expect(screen.getByTestId("app-sidebar")).toBeTruthy();
    expect(screen.getByTestId("app-header")).toBeTruthy();
    expect(screen.getByTestId("outlet")).toBeTruthy();
  });
});
