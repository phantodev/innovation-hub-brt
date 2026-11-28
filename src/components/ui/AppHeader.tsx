import type { Key } from "react";
import { Bell, ChevronDown, LogOut, Menu, Moon, Sun } from "lucide-react";
import { Dropdown, Label } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { DemoProfileToggle } from "@/components/ui/DemoProfileToggle";
import { innovationPaths } from "@/config/innovation-paths";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useCollaboratorId } from "@/features/innovation-hub/hooks/use-collaborator-id";
import { useDemoCatalog } from "@/features/innovation-hub/hooks/use-demo-catalog";
import { fieldPopoverAuth } from "@/styles/field";
import { BRAND_ASSETS } from "@/theme/constants";
import { useColorMode } from "@/theme/useColorMode";

interface AppHeaderProps {
  onMenuToggle?: () => void;
}

export function AppHeader({ onMenuToggle }: AppHeaderProps) {
  const { t } = useTranslation("layout");
  const { session } = useAuth();
  const user = session?.user;
  const displayName = user?.name ?? user?.email ?? t("profile");
  const logout = useLogout();
  const demoUserId = useCollaboratorId();
  const unread = useDemoCatalog(
    (s) => s.notifications.filter((n) => n.userId === demoUserId && !n.readAt).length,
  );
  const { isLight, toggle } = useColorMode();

  function handleUserMenuAction(key: Key) {
    if (key === "logout") {
      void logout();
    }
  }

  return (
    <header className="glass-panel sticky top-0 z-10 flex h-16 w-full shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface)]/90 px-4 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="shrink-0 text-muted hover:text-foreground md:hidden"
          onClick={onMenuToggle}
          aria-label={t("openMenu")}
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <DemoProfileToggle className="min-w-0" />
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={toggle}
          className="grid size-9 place-items-center rounded-lg border border-[var(--border-subtle)] text-muted hover:text-foreground"
          aria-label={t("themeToggle")}
        >
          {isLight ? <Moon className="size-4" aria-hidden /> : <Sun className="size-4" aria-hidden />}
        </button>

        <Link
          to={innovationPaths.collaborator.notifications}
          className="relative grid size-9 place-items-center rounded-lg border border-[var(--border-subtle)] text-muted hover:text-foreground"
          aria-label={t("notifications")}
        >
          <Bell className="size-4" aria-hidden />
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-[var(--ih-brand,var(--color-brt-blue))] px-1 text-[10px] font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>

        <Dropdown>
          <Dropdown.Trigger aria-label={t("userMenu")} className="bg-transparent p-0">
            <span className="flex items-center gap-3">
              <img
                src={BRAND_ASSETS.avatar}
                alt=""
                className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm"
              />
              <span className="hidden text-left sm:block">
                <span className="block max-w-[200px] truncate text-sm font-semibold leading-tight text-foreground">
                  {displayName}
                </span>
              </span>
              <ChevronDown className="size-3 text-muted" aria-hidden />
            </span>
          </Dropdown.Trigger>
          <Dropdown.Popover placement="bottom end" className={fieldPopoverAuth}>
            <Dropdown.Menu onAction={handleUserMenuAction}>
              <Dropdown.Item id="logout" textValue={t("logout")} variant="danger">
                <LogOut className="size-4 shrink-0" />
                <Label>{t("logout")}</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </header>
  );
}