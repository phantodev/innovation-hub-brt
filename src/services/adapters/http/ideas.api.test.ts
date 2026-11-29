import { beforeEach, describe, expect, it, vi } from "vitest";

import { CSRF_HEADER_NAME } from "@/features/auth/api/auth.api";

const getMock = vi.fn();
const postMock = vi.fn();
const patchMock = vi.fn();
const deleteMock = vi.fn();
const csrfMock = vi.fn();

vi.mock("@/lib/api-client", () => ({
  apiClient: {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    patch: (...args: unknown[]) => patchMock(...args),
    delete: (...args: unknown[]) => deleteMock(...args),
  },
}));

vi.mock("@/features/auth/api/auth.api", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/features/auth/api/auth.api")>();
  return {
    ...mod,
    authApi: {
      ...mod.authApi,
      csrf: () => csrfMock(),
    },
  };
});

import { ideasHttpApi } from "./ideas.api";

describe("ideasHttpApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    csrfMock.mockResolvedValue({ csrfToken: "csrf-ideas" });
  });

  it("delete_sends_csrf", async () => {
    deleteMock.mockResolvedValueOnce(undefined);
    await ideasHttpApi.delete("idea-1");
    expect(csrfMock).toHaveBeenCalled();
    expect(deleteMock).toHaveBeenCalledWith("/ideas/idea-1", {
      headers: { [CSRF_HEADER_NAME]: "csrf-ideas" },
    });
  });

  it("create_posts_overview_fields", async () => {
    postMock.mockResolvedValueOnce({ id: "new-id" });
    const body = {
      title: "Minha ideia",
      problem: "Problema descrito com detalhe",
      impact: "Impacto relevante",
      solution: "Solução",
      beneficiaries: "Operação",
    };
    await ideasHttpApi.create(body);
    expect(postMock).toHaveBeenCalledWith("/ideas", body, {
      headers: { [CSRF_HEADER_NAME]: "csrf-ideas" },
    });
  });
});