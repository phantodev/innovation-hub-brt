import { Spinner } from "@heroui/react";
import type { ReactNode } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";

type AuthHydrationGateProps = {
  children: ReactNode;
};

function AuthLoadingShell() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <Spinner size="lg" />
    </div>
  );
}

/**
 * Spinner de sessão só no primeiro carregamento do app.
 * Rotas filhas (ProtectedRoute, formulários) não repetem essa verificação.
 */
export function AuthHydrationGate({ children }: AuthHydrationGateProps) {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <AuthLoadingShell />;
  }

  return children;
}
