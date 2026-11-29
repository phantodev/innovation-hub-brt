import { describe, expect, it, vi } from "vitest";

const toastSuccess = vi.hoisted(() => vi.fn());
const toastDanger = vi.hoisted(() => vi.fn());

vi.mock("@heroui/react", () => ({
  toast: { success: toastSuccess, danger: toastDanger },
}));

import { ApiError } from "@/lib/api-client";

import { extractApiErrorCode, runCrudMutation, showCrudError, showCrudSuccess } from "./crud-toast";

const t = ((key: string, opts?: { count?: number; defaultValue?: string }) => {
  if (opts?.count !== undefined) return `${key}:${opts.count}`;
  if (opts?.defaultValue === "") return key;
  return `tr:${key}`;
}) as Parameters<typeof showCrudSuccess>[0];

describe("crud-toast", () => {
  it("maps ApiError message codes", () => {
    expect(extractApiErrorCode(new ApiError("IDEA_NOT_EDITABLE", 409))).toBe("IDEA_NOT_EDITABLE");
  });

  it("success uses green toast class", async () => {
    toastSuccess.mockReset();
    showCrudSuccess(t, "ideas", "created");
    await Promise.resolve();
    expect(toastSuccess).toHaveBeenCalledWith("tr:ideas.toast.created");
  });

  it("delete module with requirements uses extended copy", async () => {
    toastSuccess.mockReset();
    showCrudSuccess(t, "ideaModules", "deleted", { cascadedRequirements: 3 });
    await Promise.resolve();
    expect(toastSuccess).toHaveBeenCalledWith("ideaModules.toast.deletedWithRequirements:3");
  });

  it("error prefers localized API code", () => {
    toastDanger.mockReset();
    showCrudError(t, new ApiError("IDEA_NOT_EDITABLE", 409));
    expect(toastDanger).toHaveBeenCalledWith("tr:crudToast.errors.IDEA_NOT_EDITABLE");
    expect(toastDanger).not.toHaveBeenCalledWith("tr:crudToast.errors.generic");
  });

  it("error falls back to generic", () => {
    toastDanger.mockReset();
    showCrudError(t, new Error("network"));
    expect(toastDanger).toHaveBeenCalledWith("tr:crudToast.errors.generic");
  });

  it("runCrudMutation returns ok when onSuccess throws after successful run", async () => {
    toastSuccess.mockReset();
    toastDanger.mockReset();
    const onSuccess = vi.fn(async () => {
      throw new Error("onSuccess");
    });
    const result = await runCrudMutation(t, {
      domain: "ideas",
      action: "updated",
      run: async () => ({ id: "1" }),
      onSuccess,
    });
    await Promise.resolve();
    expect(result.ok).toBe(true);
    expect(toastSuccess).toHaveBeenCalled();
    expect(toastDanger).not.toHaveBeenCalled();
  });

  it("runCrudMutation does not call onSuccess when run fails", async () => {
    const onSuccess = vi.fn();
    const result = await runCrudMutation(t, {
      domain: "ideas",
      action: "updated",
      run: async () => {
        throw new ApiError("IDEA_NOT_EDITABLE", 409);
      },
      onSuccess,
    });
    expect(result.ok).toBe(false);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(toastDanger).toHaveBeenCalled();
  });
});