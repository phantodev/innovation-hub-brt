import { useTranslation } from "react-i18next";

import { getUserFacingErrorMessage, isNetworkError } from "@/lib/api-error-message";

import { ErrorState } from "./ErrorState";

type QueryErrorStateProps = {
  error?: unknown;
  fallback: string;
  onRetry: () => void;
  compact?: boolean;
  "data-testid"?: string;
};

export function QueryErrorState({
  error,
  fallback,
  onRetry,
  compact = false,
  "data-testid": testId,
}: QueryErrorStateProps) {
  const { t } = useTranslation("common");
  return (
    <ErrorState
      title={t("loadError.title")}
      description={
        isNetworkError(error) ? t("loadError.network") : getUserFacingErrorMessage(error, fallback)
      }
      actionLabel={t("loadError.retry")}
      onAction={onRetry}
      compact={compact}
      data-testid={testId}
    />
  );
}
