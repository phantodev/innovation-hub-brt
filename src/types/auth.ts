import type { UserProfile } from "@/features/innovation-hub/domain/types";

export interface AuthSessionUser {
  id: string;
  email: string;
  name: string | null;
  profile?: UserProfile;
}

export interface AuthSession {
  user: AuthSessionUser;
}
