import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi, type ReactNode } from "vitest";

vi.mock("@/config/env", () => ({
  env: { useMockApi: false, apiBaseUrl: "http://localhost:3001/api/v1" },
}));

const listMock = vi.fn();

vi.mock("@/services/adapters/http/ideas.api", () => ({
  ideasHttpApi: {
    list: (...args: unknown[]) => listMock(...args),
  },
}));

import { ideaService } from "./ideaService";

describe("ideaService http", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("useList_maps_api_rows", async () => {
    listMock.mockResolvedValueOnce([
      {
        id: "idea-1",
        title: "Ideia",
        problem: "Problema longo o suficiente",
        impact: "Impacto",
        solution: null,
        beneficiaries: null,
        status: "DRAFT",
        departmentId: "dept-1",
        departmentName: "TI",
        submitterUserId: "user-1",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
      },
    ]);

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => ideaService.useList(), { wrapper });

    await waitFor(() => {
      expect(result.current.length).toBe(1);
    });
    expect(result.current[0]?.departmentName).toBe("TI");
    expect(result.current[0]?.status).toBe("DRAFT");
  });
});