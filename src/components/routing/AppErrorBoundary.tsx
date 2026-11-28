import { Button } from "@heroui/react";
import { TriangleAlert } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

import { actionButtonOutline, actionButtonPrimary } from "@/styles/button";

export interface AppErrorFallbackProps {
  title: string;
  message: string;
  details?: string;
  retryLabel: string;
  homeLabel: string;
  onRetry?: () => void;
}

export function AppErrorFallback({
  title,
  message,
  details,
  retryLabel,
  homeLabel,
  onRetry,
}: AppErrorFallbackProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <TriangleAlert className="size-5" aria-hidden />
      </div>
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
        {message}
      </p>
      {details ? (
        <pre className="mt-4 max-w-2xl overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-left text-xs text-muted">
          {details}
        </pre>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <Button className={actionButtonPrimary} onPress={onRetry}>
            {retryLabel}
          </Button>
        ) : null}
        <Button
          variant="outline"
          className={actionButtonOutline}
          onPress={() => {
            window.location.href = "/";
          }}
        >
          {homeLabel}
        </Button>
      </div>
    </div>
  );
}

interface AppErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface AppErrorBoundaryState {
  error: Error | null;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  private reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;

    if (error) {
      if (this.props.fallback) {
        return this.props.fallback(error, this.reset);
      }

      return (
        <AppErrorFallback
          title="Algo deu errado"
          message="Ocorreu um erro inesperado ao renderizar esta seção."
          details={import.meta.env.DEV ? error.message : undefined}
          retryLabel="Tentar novamente"
          homeLabel="Ir para início"
          onRetry={this.reset}
        />
      );
    }

    return this.props.children;
  }
}
