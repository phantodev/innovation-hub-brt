import type { LucideIcon } from "lucide-react";

type StatTone = "" | "blue" | "amber" | "green";

export function StatCard({
  icon: Icon,
  tone = "",
  value,
  label,
}: {
  icon: LucideIcon;
  tone?: StatTone;
  value: number | string;
  label: string;
}) {
  const iconWrapClass =
    tone === "blue"
      ? "bg-[var(--ih-blue-soft)] text-[var(--ih-blue)]"
      : tone === "amber"
        ? "bg-[var(--ih-amber-soft)] text-[var(--ih-amber)]"
        : tone === "green"
          ? "bg-[var(--ih-green-soft)] text-[var(--ih-green)]"
          : "bg-[var(--ih-brand-soft)] text-[var(--ih-brand)]";

  return (
    <div className="rounded-xl border border-[var(--ih-border)] bg-[var(--ih-panel)] px-3.5 py-3 shadow-[0_2px_5px_#19234105]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-2xl font-bold leading-none tracking-tight text-[var(--ih-text)]">
            {String(value).padStart(2, "0")}
          </p>
          <p className="mt-1 text-xs font-medium text-[var(--ih-muted)]">{label}</p>
        </div>
        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${iconWrapClass}`}>
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
    </div>
  );
}