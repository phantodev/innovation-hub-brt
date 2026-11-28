import { Toast, toast } from "@heroui/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider } from "react-router";

import { AuthHydrationGate } from "@/components/routing/AuthHydrationGate";
import { HeroUiLocaleProvider } from "@/i18n/HeroUiLocaleProvider";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { authQueryKeys } from "@/features/auth/query-keys";
import { setApiErrorListener } from "@/lib/api-client";
import { setSessionExpiredHandler } from "@/lib/session-expired";

import { queryClient } from "./query-client";
import { router } from "./router";
import { useEffect } from "react";

function GlobalApiErrorHandler() {
  useEffect(() => {
    setSessionExpiredHandler(() => {
      queryClient.setQueryData(authQueryKeys.session(), null);
      void router.navigate("/login", { replace: true });
    });
    setApiErrorListener(() => {
      toast.danger("Ação negada! Entre em contato com o suporte.");
    });
    return () => {
      setSessionExpiredHandler(null);
      setApiErrorListener(null);
    };
  }, []);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <HeroUiLocaleProvider>
          <Toast.Provider placement="top end" />
          <GlobalApiErrorHandler />
          <AuthHydrationGate>
            <RouterProvider router={router} />
          </AuthHydrationGate>
        </HeroUiLocaleProvider>
        {import.meta.env.DEV && import.meta.env.VITE_E2E !== "true" ? (
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
        ) : null}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
