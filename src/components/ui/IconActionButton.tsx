import { Button, Tooltip } from "@heroui/react";
import { TriangleAlert, type LucideIcon } from "lucide-react";
import { Link } from "react-router";

import { cn } from "@/lib/cn";

export type IconActionTone = "sky" | "amber" | "rose" | "emerald" | "violet";

const TONE_CLASSES: Record<IconActionTone, string> = {
  sky: "text-sky-600 hover:bg-sky-50 hover:text-sky-700",
  amber: "text-amber-600 hover:bg-amber-50 hover:text-amber-700",
  rose: "text-rose-600 hover:bg-rose-50 hover:text-rose-700",
  emerald: "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700",
  violet: "text-violet-600 hover:bg-violet-50 hover:text-violet-700",
};

type IconActionButtonProps = {
  icon: LucideIcon;
  label: string;
  tone?: IconActionTone;
  variant?: "ghost" | "primary" | "secondary" | "tertiary";
  size?: "sm" | "md" | "lg";
  to?: string;
  onPress?: () => void;
  isDisabled?: boolean;
  tooltip?: string;
  tooltipTone?: "warning";
};

const iconLinkClassName =
  "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";

function ActionGlyph({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon className="h-4 w-4" strokeWidth={2} aria-hidden />;
}

export function IconActionButton({
  icon,
  label,
  tone,
  variant = "ghost",
  size = "sm",
  to,
  onPress,
  isDisabled = false,
  tooltip,
  tooltipTone,
}: IconActionButtonProps) {
  const toneClassName = cn(tone ? TONE_CLASSES[tone] : undefined);
  const tooltipText = tooltip ?? label;
  const tooltipContentClassName = cn(
    "max-w-sm text-left",
    tooltipTone === "warning" && "nexu-tooltip-warning",
  );
  const tooltipBody =
    tooltipTone === "warning" ? (
      <span className="flex items-start gap-2">
        <TriangleAlert className="mt-px h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
        <span>{tooltipText}</span>
      </span>
    ) : (
      tooltipText
    );

  if (to) {
    return (
      <Tooltip delay={400} isDisabled={false}>
        <Tooltip.Trigger className="inline-flex">
          <Link
            to={to}
            preventScrollReset
            aria-label={label}
            className={cn(iconLinkClassName, toneClassName, isDisabled && "pointer-events-none opacity-50")}
          >
            <ActionGlyph icon={icon} />
          </Link>
        </Tooltip.Trigger>
        <Tooltip.Content className={tooltipContentClassName}>{tooltipBody}</Tooltip.Content>
      </Tooltip>
    );
  }

  const actionButton = (
    <Button
      isIconOnly
      variant={variant}
      size={size}
      aria-label={label}
      className={toneClassName}
      isDisabled={isDisabled}
      onPress={onPress}
    >
      <ActionGlyph icon={icon} />
    </Button>
  );

  return (
    <Tooltip delay={400} isDisabled={false}>
      <Tooltip.Trigger className="inline-flex">
        {isDisabled ? (
          <span className="inline-flex cursor-not-allowed">{actionButton}</span>
        ) : (
          actionButton
        )}
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipContentClassName}>{tooltipBody}</Tooltip.Content>
    </Tooltip>
  );
}
