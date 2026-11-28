import type { ReactNode } from "react";

import { InnovationHubShell } from "./InnovationHubShell";

export function InnovationHubLayout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <InnovationHubShell className={className ?? "w-full"}>{children}</InnovationHubShell>;
}