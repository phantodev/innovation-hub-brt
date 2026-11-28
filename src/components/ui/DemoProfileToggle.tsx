import { useDemoProfileStore } from "@/stores/demo-profile-store";
import { cn } from "@/lib/cn";

const PROFILES = ["COLLABORATOR", "ADMIN"] as const;

export function DemoProfileToggle({ className }: { className?: string }) {
  const profile = useDemoProfileStore((s) => s.profile);
  const setProfile = useDemoProfileStore((s) => s.setProfile);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="hidden text-[10px] font-semibold uppercase tracking-wide text-muted sm:inline">
        Perfil demo
      </span>
      <div
        className="inline-flex shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"
        role="group"
        aria-label="Perfil demo"
      >
        {PROFILES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setProfile(value)}
            aria-pressed={profile === value}
            className={cn(
              "px-2.5 py-1.5 text-[11px] font-semibold transition sm:px-3",
              profile === value
                ? "bg-[var(--ih-brand,var(--color-brt-blue))] text-white"
                : "text-muted hover:bg-[var(--field-inset)] hover:text-foreground",
            )}
          >
            {value === "COLLABORATOR" ? "Colaborador" : "Admin"}
          </button>
        ))}
      </div>
    </div>
  );
}