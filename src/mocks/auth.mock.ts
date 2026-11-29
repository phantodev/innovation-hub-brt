import type { UserProfile } from "@/features/innovation-hub/domain/types";
import type { LoginInput, LoginResult } from "@/features/auth/types";
import type { AuthSession } from "@/types/auth";

export const MOCK_PLATFORM_OPERATOR_EMAIL = "admin@grupobrt.com.br";
export const MOCK_PLATFORM_OPERATOR_PASSWORD = "Backoffice123!";

export const MOCK_AGENCY_USER_EMAIL = "equipe@grupobrt.com.br";
export const MOCK_AGENCY_USER_PASSWORD = "Backoffice123!";

const MOCK_SESSION_STORAGE_KEY = "brt-backoffice-mock-session";

export function buildMockSession(
  email: string,
  name: string,
  id: string,
  profile: UserProfile = "COLLABORATOR",
): AuthSession {
  return {
    user: {
      id,
      email,
      name,
      profile,
    },
  };
}

export function resolveMockLogin(input: LoginInput): LoginResult | null {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (email === MOCK_PLATFORM_OPERATOR_EMAIL && password === MOCK_PLATFORM_OPERATOR_PASSWORD) {
    return buildMockSession(email, "Administrador BRT", "po-mock-brt-1", "ADMIN");
  }

  if (email === MOCK_AGENCY_USER_EMAIL && password === MOCK_AGENCY_USER_PASSWORD) {
    return buildMockSession(email, "Equipe Conteúdo", "au-mock-brt-1", "COLLABORATOR");
  }

  return null;
}

export function readPersistedMockSession(): LoginResult | null {
  try {
    const raw = localStorage.getItem(MOCK_SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LoginResult;
  } catch {
    return null;
  }
}

export function persistMockSession(result: LoginResult | null): void {
  if (!result) {
    localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(MOCK_SESSION_STORAGE_KEY, JSON.stringify(result));
}
