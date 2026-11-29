import { describe, expect, it, vi } from "vitest";

const toastSuccess = vi.hoisted(() => vi.fn());
const toastDanger = vi.hoisted(() => vi.fn());

vi.mock("@heroui/react", () => ({
  toast: { success: toastSuccess, danger: toastDanger },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { count?: number; defaultValue?: string }) => {
      if (opts?.count !== undefined) return `${key}:${opts.count}`;
      return key;
    },
  }),
}));

import { ApiError } from "@/lib/api-client";
import { runCrudMutation, showCrudError, showCrudSuccess } from "@/lib/crud-toast";

describe("idea CRUD toast contract", () => {
  it("success_toasts for all idea actions", async () => {
    toastSuccess.mockReset();
    const t = (key: string) => key;

    showCrudSuccess(t as never, "ideas", "created");
    showCrudSuccess(t as never, "ideas", "updated");
    showCrudSuccess(t as never, "ideas", "deleted");
    await Promise.resolve();

    expect(toastSuccess).toHaveBeenCalledTimes(3);
    expect(toastSuccess.mock.calls.map((c) => c[0])).toEqual([
      "ideas.toast.created",
      "ideas.toast.updated",
      "ideas.toast.deleted",
    ]);
  });

  it("error_toasts map common API failures", async () => {
    toastDanger.mockReset();
    const t = (key: string, opts?: { defaultValue?: string }) => {
      if (key === "crudToast.errors.IDEA_NOT_DELETABLE") return "Ideia bloqueada";
      if (key === "crudToast.errors.generic") return "Erro genérico";
      return opts?.defaultValue ?? key;
    };

    showCrudError(t as never, new ApiError("IDEA_NOT_DELETABLE", 409));
    showCrudError(t as never, new ApiError("UNKNOWN", 500));

    expect(toastDanger).toHaveBeenNthCalledWith(1, "Ideia bloqueada");
    expect(toastDanger).toHaveBeenNthCalledWith(2, "Erro genérico");
  });

  it("runCrudMutation success path closes flow", async () => {
    toastSuccess.mockReset();
    const onSuccess = vi.fn();
    const t = (key: string) => key;

    const result = await runCrudMutation(t as never, {
      domain: "ideas",
      action: "created",
      run: async () => ({ id: "1" }),
      onSuccess,
    });
    await Promise.resolve();

    expect(result.ok).toBe(true);
    expect(onSuccess).toHaveBeenCalledWith({ id: "1" });
    expect(toastSuccess).toHaveBeenCalledWith("ideas.toast.created");
  });
});