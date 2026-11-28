import type { ReactNode } from "react";

import {
  PageBreadcrumbs,
  type PageBreadcrumbItem,
} from "@/components/ui/PageBreadcrumbs";
import { cn } from "@/lib/cn";

interface EntityPageHeaderProps {
  breadcrumbs: PageBreadcrumbItem[];
  title: string;
  titleAddon?: ReactNode;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function EntityPageHeader({
  breadcrumbs,
  title,
  titleAddon,
  subtitle,
  actions,
  className,
}: EntityPageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div>
        <div className="min-h-[1.25rem]">
          <PageBreadcrumbs items={breadcrumbs} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {titleAddon}
        </div>
        {subtitle ? (
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="w-full shrink-0 sm:w-auto">{actions}</div> : null}
    </div>
  );
}
