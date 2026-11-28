import { ApiError } from "@/lib/api-client";

export type ApiFieldErrorResolution<Field extends string> = {
  field: Field;
  message: string;
};

export function getApiFieldErrors(error: unknown): Record<string, string> | null {
  const body = getErrorBody(error);
  if (!body) {
    return null;
  }

  const fieldErrors = (body as { fieldErrors?: unknown }).fieldErrors;
  if (!fieldErrors || typeof fieldErrors !== "object" || Array.isArray(fieldErrors)) {
    return null;
  }

  return Object.fromEntries(
    Object.entries(fieldErrors).filter((entry): entry is [string, string] =>
      typeof entry[1] === "string",
    ),
  );
}

export function getApiErrorCode(error: unknown, field?: string): string | null {
  const fieldErrors = getApiFieldErrors(error);
  if (field && fieldErrors?.[field]) {
    return fieldErrors[field];
  }

  const body = getErrorBody(error);
  if (body && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  if (error instanceof ApiError) return error.message || null;
  if (isHttpErrorLike(error)) return error.message || null;
  return null;
}

export function applyApiFieldErrors<Field extends string>(
  error: unknown,
  apply: (field: Field, message: string) => void,
  resolve: (
    apiField: string,
    code: string,
  ) => ApiFieldErrorResolution<Field> | null,
): boolean {
  const fieldErrors = getApiFieldErrors(error);
  if (!fieldErrors) {
    return false;
  }

  let applied = false;
  for (const [apiField, code] of Object.entries(fieldErrors)) {
    const resolved = resolve(apiField, code);
    if (!resolved) {
      continue;
    }
    apply(resolved.field, resolved.message);
    applied = true;
  }

  return applied;
}

function getErrorBody(error: unknown): Record<string, unknown> | null {
  if (!(error instanceof ApiError) && !isHttpErrorLike(error)) return null;
  const body = error.body;
  return body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

function isHttpErrorLike(error: unknown): error is {
  status: number;
  message: string;
  body?: unknown;
} {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    "message" in error &&
    typeof error.message === "string"
  );
}
