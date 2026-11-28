export const authQueryKeys = {
  all: ["auth"] as const,
  session: () => [...authQueryKeys.all, "session"] as const,
  login: () => [...authQueryKeys.all, "login"] as const,
};