import { Plus } from "lucide-react";

export function PanelNewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--ih-border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--ih-text)] hover:bg-[var(--ih-panel)]"
      onClick={onClick}
    >
      <Plus className="size-4" aria-hidden />
      {label}
    </button>
  );
}