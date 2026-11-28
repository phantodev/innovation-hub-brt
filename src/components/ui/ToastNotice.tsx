import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect } from "react";

import { cn } from "@/lib/cn";

interface ToastNoticeProps {
  message: string;
  tone?: "success" | "error";
  onDismiss: () => void;
}

export function ToastNotice({
  message,
  tone = "success",
  onDismiss,
}: ToastNoticeProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 4000);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div
      role="status"
      className={cn(
        "fixed bottom-6 right-6 z-50 flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg",
        tone === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-rose-200 bg-rose-50 text-rose-700",
      )}
    >
      {tone === "success" ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
      ) : (
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      )}
      <p className="leading-relaxed">{message}</p>
      <button
        type="button"
        className="ml-auto shrink-0 text-current opacity-70 hover:opacity-100"
        aria-label="Fechar"
        onClick={onDismiss}
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
