import type { AuthSession } from "@/types/auth";

export type { AuthSession };

/** Post-login home. */
export const AUTH_HOME = "/dashboard";

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResult = AuthSession;