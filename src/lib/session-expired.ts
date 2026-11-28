import { toast } from "@heroui/react";

export const SESSION_EXPIRED_TOAST_MESSAGE =
  "Sessão inválida. Faça o login novamente!";

const TOAST_DEBOUNCE_MS = 3_000;

/** Debounce lives outside React so Strict Mode remounts do not reset it. */
let lastToastAt = 0;

type SessionExpiredHandler = () => void;
let sessionExpiredHandler: SessionExpiredHandler | null = null;

export function setSessionExpiredHandler(handler: SessionExpiredHandler | null) {
  sessionExpiredHandler = handler;
}

export function shouldNotifySessionExpired(path: string): boolean {
  const pathname = path.split("?")[0] ?? path;
  return pathname !== "/auth/session" && pathname !== "/auth/login";
}

export function notifySessionExpired() {
  const now = Date.now();
  if (now - lastToastAt >= TOAST_DEBOUNCE_MS) {
    lastToastAt = now;
    toast.danger(SESSION_EXPIRED_TOAST_MESSAGE);
  }
  sessionExpiredHandler?.();
}

/** @internal Vitest only — module state must not leak between cases. */
export function resetSessionExpiredStateForTests() {
  lastToastAt = 0;
  sessionExpiredHandler = null;
}
