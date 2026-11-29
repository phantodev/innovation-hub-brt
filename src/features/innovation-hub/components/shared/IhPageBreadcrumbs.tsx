import { Breadcrumbs } from "@heroui/react";
import { Link } from "react-router";

export type IhBreadcrumbItem = {
  label: string;
  to?: string;
};

export function IhPageBreadcrumbs({ items }: { items: IhBreadcrumbItem[] }) {
  return (
    <Breadcrumbs
      aria-label="Breadcrumb"
      className="mb-2 max-w-full text-xs"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        if (!isLast && item.to) {
          return (
            <Breadcrumbs.Item
              key={`${item.label}-${index}`}
              className="max-w-[12rem] truncate text-[var(--ih-muted)]"
            >
              <Link
                to={item.to}
                className="truncate text-[var(--ih-muted)] transition-colors hover:text-[var(--ih-text)]"
              >
                {item.label}
              </Link>
            </Breadcrumbs.Item>
          );
        }

        return (
          <Breadcrumbs.Item
            key={`${item.label}-${index}`}
            className="max-w-[min(100%,28rem)] truncate font-medium text-[var(--ih-text)]"
          >
            {item.label}
          </Breadcrumbs.Item>
        );
      })}
    </Breadcrumbs>
  );
}