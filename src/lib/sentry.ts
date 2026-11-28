import * as Sentry from "@sentry/react";

export function initSentry() {
  const dsn =
    import.meta.env.VITE_SENTRY_DSN ||
    "https://f39d602c5ff4f6307efe373ad6f2eb7b@o4506909401350145.ingest.us.sentry.io/4512217712623616";

  if (!dsn) {
    return;
  }

  Sentry.init({
    dsn,
    integrations: [
      Sentry.browserTracingIntegration(),
    ],
    tracesSampleRate: 1.0,
    tracePropagationTargets: [],
  });

  if (typeof window !== "undefined") {
    (window as any).triggerSentryTest = (customMessage?: string) => {
      const error = new Error(customMessage || "Teste de captura Sentry LTN MICE!");
      const eventId = Sentry.captureException(error);
      console.log("[Sentry] Erro de teste disparado com sucesso! Event ID:", eventId);
      return eventId;
    };
  }
}
