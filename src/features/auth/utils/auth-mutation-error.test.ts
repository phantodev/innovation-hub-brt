import { describe, expect, it } from "vite-plus/test";

import { ApiError } from "@/lib/api-client";

import { toAuthMutationError } from "./auth-mutation-error";

describe("toAuthMutationError", () => {
  it("maps unauthorized login to invalid credentials", () => {
    const cause = new ApiError("INVALID_CREDENTIALS", 401);

    expect(toAuthMutationError(cause, "login")).toEqual({
      messageKey: "invalidCredentials",
      status: 401,
      cause,
    });
  });

  it("maps unprovisioned login to identityNotProvisioned", () => {
    const cause = new ApiError("IDENTITY_NOT_PROVISIONED", 403);

    expect(toAuthMutationError(cause, "login")).toEqual({
      messageKey: "identityNotProvisioned",
      status: 403,
      cause,
    });
  });

  it("maps ambiguous identity login to identityAmbiguous", () => {
    const cause = new ApiError("IDENTITY_AMBIGUOUS", 409);

    expect(toAuthMutationError(cause, "login")).toEqual({
      messageKey: "identityAmbiguous",
      status: 409,
      cause,
    });
  });

  it("does not expose an unknown 401 backend message", () => {
    const cause = new ApiError("Unauthorized prose", 401);

    expect(toAuthMutationError(cause, "login")).toEqual({
      messageKey: "loginError",
      status: 401,
      cause,
    });
  });

  it("maps login failures to a safe fallback", () => {
    const cause = new Error("internal details");

    expect(toAuthMutationError(cause, "login")).toEqual({
      messageKey: "loginError",
      status: null,
      cause,
    });
  });

  it("preserves the HTTP status without exposing the backend message", () => {
    const cause = new ApiError("Sensitive backend message", 503);

    expect(toAuthMutationError(cause, "login")).toEqual({
      messageKey: "loginError",
      status: 503,
      cause,
    });
  });
});