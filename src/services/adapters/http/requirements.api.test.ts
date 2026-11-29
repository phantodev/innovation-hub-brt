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

import { requirementsHttpApi } from "./requirements.api";

describe("requirementsHttpApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    csrfMock.mockResolvedValue({ csrfToken: "csrf-req" });
  });

  it("delete_sends_csrf", async () => {
    deleteMock.mockResolvedValueOnce(undefined);
    await requirementsHttpApi.delete("idea-1", "req-1");
    expect(csrfMock).toHaveBeenCalled();
    expect(deleteMock).toHaveBeenCalledWith("/ideas/idea-1/requirements/req-1", {
      headers: { [CSRF_HEADER_NAME]: "csrf-req" },
      silent: true,
    });
  });

  it("crud_http", async () => {
    getMock.mockResolvedValueOnce([]);
    await requirementsHttpApi.list("idea-1");
    expect(getMock).toHaveBeenCalledWith("/ideas/idea-1/requirements");

    postMock.mockResolvedValueOnce({ id: "req-new" });
    const body = {
      title: "T",
      summary: "S",
      ideaModuleId: "mod-1",
      category: "FUNCTIONAL" as const,
    };
    await requirementsHttpApi.create("idea-1", body);
    expect(postMock).toHaveBeenCalledWith("/ideas/idea-1/requirements", body, {
      headers: { [CSRF_HEADER_NAME]: "csrf-req" },
      silent: true,
    });

    patchMock.mockResolvedValueOnce({ id: "req-1" });
    await requirementsHttpApi.update("idea-1", "req-1", { title: "Novo" });
    expect(patchMock).toHaveBeenCalledWith(
      "/ideas/idea-1/requirements/req-1",
      { title: "Novo" },
      { headers: { [CSRF_HEADER_NAME]: "csrf-req" }, silent: true },
    );
  });
});