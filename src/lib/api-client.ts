import * as Sentry from "@sentry/react";
import { env } from "@/config/env";

import { notifySessionExpired, shouldNotifySessionExpired } from "./session-expired";

export class ApiError extends Error {
  status: number;
  body?: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type ApiErrorListener = (error: ApiError) => void;
let apiErrorListener: ApiErrorListener | null = null;

export function setApiErrorListener(listener: ApiErrorListener | null) {
  apiErrorListener = listener;
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  silent?: boolean;
};

function buildUrl(path: string): string {
  const base = env.apiBaseUrl.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  const text = await response.text();
  return text.length > 0 ? text : null;
}

function extractErrorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return fallback;
}

function mergeHeaders(body: unknown, headers?: HeadersInit): Headers {
  const merged = new Headers({ Accept: "application/json" });
  if (body !== undefined) {
    merged.set("Content-Type", "application/json");
  }
  new Headers(headers).forEach((value, key) => {
    merged.set(key, value);
  });
  return merged;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, silent, ...init } = options;

  const response = await fetch(buildUrl(path), {
    ...init,
    credentials: "include",
    headers: mergeHeaders(body, headers),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const responseBody = await parseResponseBody(response);

  const traceId = response.headers.get("x-trace-id") || response.headers.get("X-Trace-Id");
  if (traceId) {
    Sentry.setTag("trace_id", traceId);
  }

  if (!response.ok) {
    const error = new ApiError(
      extractErrorMessage(responseBody, `Erro HTTP ${response.status}`),
      response.status,
      responseBody,
    );
    if (error.status === 401 && shouldNotifySessionExpired(path)) {
      notifySessionExpired();
    } else if (!silent) {
      apiErrorListener?.(error);
    }
    throw error;
  }

  return responseBody as T;
}

export const apiClient = {
  get: <T>(path: string, init?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...init, method: "GET" }),

  post: <T>(path: string, body: unknown, init?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...init, method: "POST", body }),

  put: <T>(path: string, body: unknown, init?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...init, method: "PUT", body }),

  patch: <T>(path: string, body: unknown, init?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...init, method: "PATCH", body }),

  delete: <T>(path: string, init?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...init, method: "DELETE" }),
};
