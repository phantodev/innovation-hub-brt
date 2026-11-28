import { Link } from "react-router";

import { cn } from "@/lib/cn";

export interface PageBreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbsProps {
  items: PageBreadcrumbItem[];
  className?: string;
}

export function PageBreadcrumbs({ items, className }: PageBreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("mb-2 min-h-5 text-sm", className)}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-1.5 text-xs"
            >
              {index > 0 ? (
                <span aria-hidden className="text-muted/60">
                  /
                </span>
              ) : null}

              {item.href && !isLast ? (
                <Link
                  to={item.href}
                  className="text-muted transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={
                    isLast ? "font-medium text-foreground" : "text-muted"
                  }
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
