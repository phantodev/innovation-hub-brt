import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { apiClient } from "./api-client";

describe("apiClient authenticated mutations", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uses authenticated client and mutation headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await apiClient.post("/operational-cells", { name: "Time A" }, {
      headers: { "X-BRT-CSRF": "csrf-value" },
    });

    const [, request] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(request.credentials).toBe("include");
    expect(new Headers(request.headers).get("X-BRT-CSRF")).toBe("csrf-value");
    expect(request.method).toBe("POST");
  });
});
