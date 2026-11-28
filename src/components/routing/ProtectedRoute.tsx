import { Navigate, Outlet } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";

interface ProtectedRouteProps {
  redirectTo?: string;
}

/**
 * Guard de rota — sessão já foi reidratada em AuthHydrationGate (App).
 * Este guard verifica apenas autenticação; autorização ainda não foi especificada.
 * Não exibe spinner aqui para evitar “piscar” a cada troca de rota.
 */
export function ProtectedRoute({
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { session } = useAuth();

  if (!session) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
