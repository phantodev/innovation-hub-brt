import { Spinner } from "@heroui/react";
import { Navigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_HOME } from "@/features/auth/types";

export function RootRedirect() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={AUTH_HOME} replace />;
}
