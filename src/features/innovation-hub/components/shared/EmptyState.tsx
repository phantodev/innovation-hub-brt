import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-[var(--surface)] px-6 py-12 text-center text-sm text-[var(--ih-muted)]">
      <Icon className="mx-auto mb-2 size-8 text-[var(--ih-brand)]" aria-hidden />
      <p className="font-medium text-[var(--ih-text)]">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-sm">{description}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}