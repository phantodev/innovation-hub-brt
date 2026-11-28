import type { LucideIcon } from "lucide-react";

export function AuthPageHeader({
  title,
  text,
  extraText,
  icon: Icon,
}: {
  title: string;
  text: string;
  extraText?: string;
  icon?: LucideIcon;
}) {
  return (
    <header className="mb-10 text-center">
      {Icon ? (
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <Icon className="size-8" aria-hidden />
          </div>
        </div>
      ) : null}
      <h2 className="mb-2 text-3xl font-bold tracking-tight">{title}</h2>
      <p className="mx-auto max-w-xl text-[var(--muted)]">{text}</p>
      {extraText ? <p className="mx-auto mt-2 max-w-xl text-[var(--muted)]">{extraText}</p> : null}
    </header>
  );
}
