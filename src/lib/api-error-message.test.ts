import { describe, expect, it } from "vite-plus/test";

import { ApiError } from "@/lib/api-client";
import { getUserFacingErrorMessage, isNetworkError } from "@/lib/api-error-message";

describe("api-error-message", () => {
  it("treats browser fetch failures as network errors", () => {
    expect(isNetworkError(new TypeError("Failed to fetch"))).toBe(true);
    expect(
      isNetworkError(new TypeError("NetworkError when attempting to fetch resource.")),
    ).toBe(true);
    expect(isNetworkError(new Error("Load failed"))).toBe(true);
    expect(isNetworkError(new ApiError("DUPLICATE_NAME", 409))).toBe(false);
  });

  it("uses fallback instead of Failed to fetch", () => {
    expect(getUserFacingErrorMessage(new TypeError("Failed to fetch"), "fallback")).toBe(
      "fallback",
    );
    expect(getUserFacingErrorMessage(new ApiError("DUPLICATE_NAME", 409), "fallback")).toBe(
      "fallback",
    );
    expect(getUserFacingErrorMessage(new ApiError("INTERNAL_ERROR", 500), "fallback")).toBe(
      "fallback",
    );
    expect(getUserFacingErrorMessage(new ApiError("Erro HTTP 500", 500), "fallback")).toBe(
      "fallback",
    );
  });
});
