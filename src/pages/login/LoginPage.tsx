import { useEffect } from "react";
import { Navigate } from "react-router";
import { useTranslation } from "react-i18next";

import { AuthPageHeader } from "@/features/auth/components/AuthPageHeader";
import { AuthPageShell } from "@/features/auth/components/AuthPageShell";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_HOME } from "@/features/auth/types";

export function LoginPage() {
  const { t } = useTranslation("auth");
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const previous = document.title;
    document.title = t("appName");
    return () => {
      document.title = previous;
    };
  }, [t]);

  if (isAuthenticated) {
    return <Navigate to={AUTH_HOME} replace />;
  }

  return (
    <AuthPageShell>
      <AuthPageHeader title={t("welcomeBack")} text={t("signInSubtitle")} />
      <LoginForm />
    </AuthPageShell>
  );
}