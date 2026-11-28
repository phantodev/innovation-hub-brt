import { useTranslation } from "react-i18next";

import { BRAND_ASSETS } from "@/theme/constants";
import { cn } from "@/lib/cn";

interface LoginBrandLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export function LoginBrandLogo({
  compact = false,
  inverted = false,
  className,
}: LoginBrandLogoProps) {
  const { t } = useTranslation("auth");

  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <img
          src={BRAND_ASSETS.logo}
          alt=""
          className={cn("shrink-0 object-contain", compact ? "h-8 w-auto" : "h-11 w-auto")}
        />
        <span
          className={cn(
            "whitespace-nowrap text-sm font-semibold uppercase tracking-[0.12em]",
            inverted ? "text-white" : "text-foreground",
            compact ? "text-xs" : "text-sm",
          )}
        >
          {t("appName")}
        </span>
      </div>
    </div>
  );
}
