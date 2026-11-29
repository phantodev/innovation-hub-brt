import { toast } from "@heroui/react";
import type { TFunction } from "i18next";

import { ApiError } from "@/lib/api-client";

export type CrudDomain = "ideas" | "ideaModules";
export type CrudAction = "created" | "updated" | "deleted";

const API_ERROR_CODES = [
  "IDEA_NOT_EDITABLE",
  "IDEA_NOT_DELETABLE",
  "IDEA_ALREADY_DELETED",
  "IDEA_NOT_FOUND",
  "IDEA_MODULE_NOT_FOUND",
  "IDEA_MODULE_ALREADY_DELETED",
  "FORBIDDEN",
  "VALIDATION_FAILED",
] as const;

type ApiErrorCode = (typeof API_ERROR_CODES)[number];

function isApiErrorCode(value: string): value is ApiErrorCode {
  return (API_ERROR_CODES as readonly string[]).includes(value);
}

export function extractApiErrorCode(error: unknown): string | undefined {
  if (!(error instanceof ApiError)) return undefined;
  const fromMessage = error.message.trim();
  if (isApiErrorCode(fromMessage)) return fromMessage;
  if (error.body && typeof error.body === "object" && "message" in error.body) {
    const code = (error.body as { message?: unknown }).message;
    if (typeof code === "string" && code.trim()) return code.trim();
  }
  return undefined;
}

function successMessageKey(
  domain: CrudDomain,
  action: CrudAction,
  cascadedRequirements?: number,
): string {
  if (domain === "ideaModules" && action === "deleted" && cascadedRequirements && cascadedRequirements > 0) {
    return "ideaModules.toast.deletedWithRequirements";
  }
  const prefix = domain === "ideas" ? "ideas" : "ideaModules";
  return `${prefix}.toast.${action}`;
}

function safeToastSuccess(message: string): void {
  try {
    toast.success(message);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[crud-toast] toast.success failed", error);
    }
  }
}

function safeToastDanger(message: string): void {
  try {
    toast.danger(message);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[crud-toast] toast.danger failed", error);
    }
  }
}

export function showCrudSuccess(
  t: TFunction<"innovationHub">,
  domain: CrudDomain,
  action: CrudAction,
  options?: { cascadedRequirements?: number },
): void {
  const key = successMessageKey(domain, action, options?.cascadedRequirements);
  const message =
    key === "ideaModules.toast.deletedWithRequirements"
      ? t(key, { count: options?.cascadedRequirements ?? 0 })
      : t(key);
  // Evita conflito com view-transition do HeroUI ao fechar drawer/modal no mesmo tick.
  queueMicrotask(() => safeToastSuccess(message));
}

export function showCrudError(t: TFunction<"innovationHub">, error: unknown): void {
  const code = extractApiErrorCode(error);
  const fallback = t("crudToast.errors.generic");
  const message = code
    ? t(`crudToast.errors.${code}`, { defaultValue: fallback })
    : fallback;
  safeToastDanger(message);
}

export async function runCrudMutation<T>(
  t: TFunction<"innovationHub">,
  options: {
    domain: CrudDomain;
    action: CrudAction;
    run: () => Promise<T>;
    cascadedRequirements?: number;
    onSuccess?: (data: T) => void | Promise<void>;
  },
): Promise<{ ok: true; data: T } | { ok: false }> {
  let data: T;
  try {
    data = await options.run();
  } catch (error) {
    showCrudError(t, error);
    return { ok: false };
  }

  showCrudSuccess(t, options.domain, options.action, {
    cascadedRequirements: options.cascadedRequirements,
  });

  try {
    await options.onSuccess?.(data);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[crud-toast] onSuccess failed after successful mutation", error);
    }
  }

  return { ok: true, data };
}