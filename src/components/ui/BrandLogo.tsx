import { useTranslation } from "react-i18next";

import { BRAND_ASSETS } from "@/theme/constants";
import { cn } from "@/lib/cn";

interface BrandLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
  showLabel?: boolean;
}

export function BrandLogo({
  compact = false,
  inverted = false,
  className,
  showLabel = true,
}: BrandLogoProps) {
  const { t } = useTranslation("common");

  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <img
          src={BRAND_ASSETS.logo}
          alt=""
          className={cn("shrink-0 object-contain", compact ? "h-8 w-auto" : "h-10 w-auto")}
        />
        <span
          className={cn(
            "overflow-hidden whitespace-nowrap text-sm font-semibold uppercase tracking-[0.12em] transition-opacity duration-200 ease-out",
            inverted ? "text-white" : "text-foreground",
            compact ? "text-xs" : "text-sm",
            showLabel ? "opacity-100 delay-150" : "opacity-0 duration-150",
          )}
        >
          {t("appName")}
        </span>
      </div>
    </div>
  );
}
