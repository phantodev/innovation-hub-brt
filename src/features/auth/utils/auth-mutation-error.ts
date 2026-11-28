import { ApiError } from "@/lib/api-client";

export type AuthMutation = "login";

export type AuthMutationError = {
  messageKey:
    | "invalidCredentials"
    | "identityNotProvisioned"
    | "identityAmbiguous"
    | "loginError";
  status: number | null;
  cause: unknown;
};

const fallbackMessageKey: Record<AuthMutation, AuthMutationError["messageKey"]> = {
  login: "loginError",
};

export function toAuthMutationError(error: unknown, mutation: AuthMutation): AuthMutationError {
  const status = error instanceof ApiError ? error.status : null;
  let messageKey = fallbackMessageKey[mutation];
  if (mutation === "login" && error instanceof ApiError) {
    if (status === 401 && error.message === "INVALID_CREDENTIALS") {
      messageKey = "invalidCredentials";
    } else if (status === 403 && error.message === "IDENTITY_NOT_PROVISIONED") {
      messageKey = "identityNotProvisioned";
    } else if (status === 409 && error.message === "IDENTITY_AMBIGUOUS") {
      messageKey = "identityAmbiguous";
    }
  }

  return { messageKey, status, cause: error };
}