const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? "/api/v1" : "http://localhost:3001/api/v1");

/**
 * Backoffice BRT — modo mock para desenvolvimento de layout (sem Nest).
 * Defina `VITE_USE_MOCK_API=false` quando for religar a API real.
 */
const useMockApi =
  import.meta.env.VITE_USE_MOCK_API === undefined
    ? true
    : import.meta.env.VITE_USE_MOCK_API !== "false";

export const env = {
  apiBaseUrl,
  useMockApi,
} as const;
