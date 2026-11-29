import type { ReactNode } from "react";

import { IhPageBreadcrumbs, type IhBreadcrumbItem } from "./IhPageBreadcrumbs";

export function PageHeader({
  eyebrow,
  breadcrumbs,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  breadcrumbs?: IhBreadcrumbItem[];
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {breadcrumbs?.length ? (
          <IhPageBreadcrumbs items={breadcrumbs} />
        ) : eyebrow ? (
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ih-brand)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-[30px] font-bold leading-tight tracking-tight text-[var(--ih-text)]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ih-muted)]">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}