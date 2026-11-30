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

import { ideaModulesHttpApi } from "./idea-modules.api";

describe("ideaModulesHttpApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    csrfMock.mockResolvedValue({ csrfToken: "csrf-modules" });
  });

  it("delete_sends_csrf", async () => {
    deleteMock.mockResolvedValueOnce({ cascadedRequirementsCount: 2 });
    const res = await ideaModulesHttpApi.delete("idea-1", "mod-1");
    expect(res.cascadedRequirementsCount).toBe(2);
    expect(csrfMock).toHaveBeenCalled();
    expect(deleteMock).toHaveBeenCalledWith("/ideas/idea-1/modules/mod-1", {
      headers: { [CSRF_HEADER_NAME]: "csrf-modules" },
      silent: true,
    });
  });

  it("crud_http", async () => {
    getMock.mockResolvedValueOnce([]);
    await ideaModulesHttpApi.list("idea-1");
    expect(getMock).toHaveBeenCalledWith("/ideas/idea-1/modules");
  });

  it("create_business_payload", async () => {
    postMock.mockResolvedValueOnce({ id: "mod-new" });
    const body = {
      name: "Auth",
      description: "Login e permissões",
      status: "IN_DISCOVERY" as const,
    };
    await ideaModulesHttpApi.create("idea-1", body);
    expect(postMock).toHaveBeenCalledWith("/ideas/idea-1/modules", body, {
      headers: { [CSRF_HEADER_NAME]: "csrf-modules" },
      silent: true,
    });
  });

  it("eraldinho_discovery_posts_csrf", async () => {
    postMock.mockResolvedValueOnce({
      created: [{ id: "mod-a" }],
      skippedDuplicates: 0,
      modelLabel: "mock",
    });
    const res = await ideaModulesHttpApi.discoverWithEraldinho("idea-1");
    expect(res.created).toHaveLength(1);
    expect(postMock).toHaveBeenCalledWith(
      "/ideas/idea-1/modules/eraldinho-discovery",
      {},
      {
        headers: { [CSRF_HEADER_NAME]: "csrf-modules" },
        silent: true,
      },
    );
  });
});