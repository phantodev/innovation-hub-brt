import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import {
  AppErrorBoundary,
  AppErrorFallback,
} from "@/components/routing/AppErrorBoundary";

interface LocalizedErrorBoundaryProps {
  children: ReactNode;
}

export function LocalizedErrorBoundary({ children }: LocalizedErrorBoundaryProps) {
  const { t } = useTranslation("common");

  return (
    <AppErrorBoundary
      fallback={(error, reset) => (
        <AppErrorFallback
          title={t("errors.boundary.title")}
          message={t("errors.boundary.message")}
          details={import.meta.env.DEV ? error.message : undefined}
          retryLabel={t("errors.boundary.retry")}
          homeLabel={t("errors.boundary.home")}
          onRetry={reset}
        />
      )}
    >
      {children}
    </AppErrorBoundary>
  );
}
