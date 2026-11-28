import type { ReactNode } from "react";

import { BrandPanel } from "@/features/auth/components/BrandPanel";
import { LoginMobileHeader } from "@/features/auth/components/LoginMobileHeader";
import { PUBLIC_THEME_ID } from "@/theme/constants";
import { cn } from "@/lib/cn";

export function AuthPageShell({
  children,
  contentClassName,
}: {
  children: ReactNode;
  contentClassName?: string;
}) {
  return (
    <div
      data-theme={PUBLIC_THEME_ID}
      className={cn(
        "auth-page-shell flex h-dvh min-h-screen w-full flex-col overflow-hidden bg-background text-foreground lg:flex-row",
        "[--ih-bg:var(--surface)] [--ih-panel:var(--surface-elevated)] [--ih-text:var(--foreground)]",
        "[--ih-muted:var(--muted)] [--ih-border:var(--border-subtle)]",
        "dark:[--ih-panel:var(--field-inset)]",
      )}
    >
      <BrandPanel />

      <div className="flex min-h-0 flex-1 flex-col border-[var(--border-subtle)] bg-[var(--surface)] lg:w-1/2 lg:border-l">
        <div className="shrink-0 px-8 pt-8 lg:hidden">
          <LoginMobileHeader />
        </div>

        <div className="flex flex-1 items-center justify-center overflow-y-auto px-8 pb-8 lg:p-8">
          <div className={cn("w-full", contentClassName ?? "max-w-md")}>{children}</div>
        </div>
      </div>
    </div>
  );
}
