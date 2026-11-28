const NETWORK_ERROR_PATTERN =
  /failed to fetch|networkerror|network request failed|^load failed$/i;

const API_ERROR_CODE_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const HTTP_STATUS_ERROR_PATTERN = /^Erro HTTP \d{3}$/;

export function isApiErrorCode(message: string): boolean {
  const trimmed = message.trim();
  return API_ERROR_CODE_PATTERN.test(trimmed) || HTTP_STATUS_ERROR_PATTERN.test(trimmed);
}

export function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  if (error.name === "NetworkError") {
    return true;
  }

  const message = error.message.trim();
  return NETWORK_ERROR_PATTERN.test(message);
}

export function getUserFacingErrorMessage(
  error: unknown,
  fallback = "Ocorreu um erro inesperado.",
): string {
  if (isNetworkError(error)) {
    return fallback;
  }

  if (error instanceof Error && error.message) {
    if (isApiErrorCode(error.message)) {
      return fallback;
    }
    return error.message;
  }

  return fallback;
}
