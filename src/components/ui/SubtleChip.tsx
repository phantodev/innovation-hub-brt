import type { ReactNode } from "react";

export type SubtleChipTone =
  | "sky"
  | "emerald"
  | "violet"
  | "amber"
  | "indigo"
  | "rose"
  | "slate";

const TONE_CLASSES: Record<SubtleChipTone, string> = {
  sky: "border-sky-200 bg-sky-50 text-sky-700",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  violet: "border-violet-200 bg-violet-50 text-violet-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  indigo: "border-indigo-200 bg-indigo-50 text-indigo-700",
  rose: "border-rose-200 bg-rose-50 text-rose-700",
  slate: "border-slate-200 bg-slate-50 text-slate-700",
};

type SubtleChipProps = {
  children: ReactNode;
  tone: SubtleChipTone;
};

export function SubtleChip({ children, tone }: SubtleChipProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
