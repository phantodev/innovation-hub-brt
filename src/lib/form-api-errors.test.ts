import { describe, expect, it, vi } from "vite-plus/test";

import { ApiError } from "./api-client";
import { applyApiFieldErrors, getApiErrorCode, getApiFieldErrors } from "./form-api-errors";

describe("form API error helpers", () => {
  it("extracts only string field error codes from the API envelope", () => {
    const error = new ApiError("VALIDATION_ERROR", 400, {
      message: "VALIDATION_ERROR",
      fieldErrors: { email: "EMAIL_INVALID", ignored: 12 },
    });

    expect(getApiFieldErrors(error)).toEqual({ email: "EMAIL_INVALID" });
    expect(getApiErrorCode(error, "email")).toBe("EMAIL_INVALID");
    expect(getApiErrorCode(error)).toBe("VALIDATION_ERROR");
  });

  it("applies only fields recognized by the feature resolver", () => {
    const apply = vi.fn();
    const mapped = applyApiFieldErrors(
      new ApiError("VALIDATION_ERROR", 400, {
        fieldErrors: { email: "EMAIL_INVALID", unknown: "OTHER_ERROR" },
      }),
      apply,
      (field, code) =>
        field === "email" && code === "EMAIL_INVALID"
          ? { field: "email", message: "Invalid email" }
          : null,
    );

    expect(mapped).toBe(true);
    expect(apply).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledWith("email", "Invalid email");
  });

  it("reports when no field errors can be applied", () => {
    const apply = vi.fn();

    expect(applyApiFieldErrors(new ApiError("CONFLICT", 409), apply, () => null)).toBe(false);
    expect(apply).not.toHaveBeenCalled();
  });
});
