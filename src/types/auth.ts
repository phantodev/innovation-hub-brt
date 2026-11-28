export interface AuthSessionUser {
  id: string;
  email: string;
  name: string | null;
}

export interface AuthSession {
  user: AuthSessionUser;
}
