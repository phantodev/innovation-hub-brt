import { isRouteErrorResponse, useRouteError } from "react-router";
import { useTranslation } from "react-i18next";

import { AppErrorFallback } from "@/components/routing/AppErrorBoundary";

function getRouteErrorMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    if (typeof error.data === "string") {
      return error.data;
    }

    if (
      error.data &&
      typeof error.data === "object" &&
      "message" in error.data &&
      typeof error.data.message === "string"
    ) {
      return error.data.message;
    }

    return error.statusText || `Erro ${error.status}`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Erro desconhecido";
}

export function RouteErrorPage() {
  const error = useRouteError();
  const { t } = useTranslation("common");

  return (
    <AppErrorFallback
      title={t("errors.boundary.title")}
      message={t("errors.boundary.message")}
      details={import.meta.env.DEV ? getRouteErrorMessage(error) : undefined}
      retryLabel={t("errors.boundary.retry")}
      homeLabel={t("errors.boundary.home")}
      onRetry={() => window.location.reload()}
    />
  );
}
