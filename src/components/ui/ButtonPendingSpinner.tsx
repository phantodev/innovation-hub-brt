import { Spinner } from "@heroui/react";
import type { ReactNode } from "react";

/** Loading on action buttons: spinner only, never a "...ando" label. */
export function ButtonPendingSpinner() {
  return <Spinner color="current" size="sm" />;
}

export function renderButtonPendingContent(isPending: boolean, label: ReactNode) {
  return isPending ? <ButtonPendingSpinner /> : label;
}
