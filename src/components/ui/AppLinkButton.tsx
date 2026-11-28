import type { ReactNode } from "react";
import { Link } from "react-router";

import { cn } from "@/lib/cn";
import {
  actionButtonOutline,
  actionButtonOutlinePrimary,
  actionButtonPrimary,
} from "@/styles/button";

interface AppLinkButtonProps {
  to: string;
  children: ReactNode;
  variant?: "primary" | "outline-primary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  "data-testid"?: string;
}

const sizeClasses = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-base",
} as const;

export function AppLinkButton({
  to,
  children,
  variant = "primary",
  size = "md",
  className,
  "data-testid": dataTestId,
}: AppLinkButtonProps) {
  return (
    <Link
      to={to}
      data-testid={dataTestId}
      preventScrollReset
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors",
        sizeClasses[size],
        variant === "primary" && actionButtonPrimary,
        variant === "outline-primary" && actionButtonOutlinePrimary,
        variant === "ghost" && actionButtonOutline,
        className,
      )}
    >
      {children}
    </Link>
  );
}
