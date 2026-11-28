import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Escopo visual do protótipo Innovation Hub (tokens do HTML original). */
export function InnovationHubShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "ih-scope text-[var(--ih-text)]",
        "[--ih-bg:var(--surface)] [--ih-panel:var(--surface-elevated)] [--ih-text:var(--foreground)]",
        "[--ih-muted:var(--muted)] [--ih-subtle:var(--muted)] [--ih-border:var(--border-subtle)]",
        "[--ih-brand:var(--color-brt-blue)]",
        "[--ih-green:#16805d] [--ih-amber:#99630a] [--ih-blue:#3364b6]",
        className,
      )}
    >
      {children}
    </div>
  );
}