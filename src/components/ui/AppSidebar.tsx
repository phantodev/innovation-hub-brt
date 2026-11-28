import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { NavLink, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import { BrandLogo } from "@/components/ui/BrandLogo";
import { pathsRequiringExactMatch } from "@/config/navigation/nav-link-match";
import type {
  AppNavEntry,
  AppNavGroupConfig,
  AppNavItemConfig,
} from "@/config/navigation/types";
import { isNavGroup, isNavSection } from "@/config/navigation/types";
import { cn } from "@/lib/cn";

const SIDEBAR_WIDTH_EXPANDED = 280;
const SIDEBAR_WIDTH_COLLAPSED = 80;

/** @deprecated Use AppNavEntry from config/navigation/types */
export interface AppNavItem {
  id: string;
  path: string;
  icon: LucideIcon;
  labelKey: string;
}

type SidebarNavInput = AppNavEntry | AppNavItem;

function normalizeNavEntry(entry: SidebarNavInput): AppNavEntry {
  if ("type" in entry) {
    return entry;
  }
  return { type: "item", ...entry };
}

type NavBlock =
  | { kind: "item"; item: AppNavItemConfig }
  | { kind: "group"; group: AppNavGroupConfig }
  | {
      kind: "section";
      id: string;
      labelKey: string;
      icon?: LucideIcon;
      items: AppNavItemConfig[];
    };

function collectItemPaths(entries: AppNavEntry[]): string[] {
  const paths: string[] = [];
  for (const entry of entries) {
    if (isNavSection(entry)) continue;
    if (isNavGroup(entry)) {
      paths.push(...entry.children.map((child) => child.path));
      continue;
    }
    paths.push(entry.path);
  }
  return paths;
}

function isPathActive(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function buildNavBlocks(entries: AppNavEntry[]): NavBlock[] {
  const blocks: NavBlock[] = [];
  let pendingSection: { id: string; labelKey: string; icon?: LucideIcon } | null = null;
  let sectionItems: AppNavItemConfig[] = [];

  const flushSection = () => {
    if (pendingSection && sectionItems.length > 0) {
      blocks.push({
        kind: "section",
        id: pendingSection.id,
        labelKey: pendingSection.labelKey,
        icon: pendingSection.icon,
        items: sectionItems,
      });
    }
    pendingSection = null;
    sectionItems = [];
  };

  for (const entry of entries) {
    if (isNavSection(entry)) {
      flushSection();
      pendingSection = {
        id: entry.id,
        labelKey: entry.labelKey,
        icon: entry.icon,
      };
      continue;
    }

    if (isNavGroup(entry)) {
      flushSection();
      blocks.push({ kind: "group", group: entry });
      continue;
    }

    if (pendingSection) {
      sectionItems.push(entry);
    } else {
      blocks.push({ kind: "item", item: entry });
    }
  }

  flushSection();
  return blocks;
}

interface AppSidebarProps {
  items: SidebarNavInput[];
  onNavigate?: () => void;
  mode?: "desktop" | "mobile";
  translationNs?: string;
}

function SidebarLabel({
  expanded,
  children,
}: {
  expanded: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "ml-2 overflow-hidden whitespace-nowrap transition-opacity ease-out",
        expanded
          ? "opacity-100 duration-200 delay-150"
          : "opacity-0 duration-150 delay-0",
      )}
    >
      {children}
    </span>
  );
}

function NavItemLink({
  item,
  isExpanded,
  onNavigate,
  t,
  navLinkClass,
  useExactMatch,
  variant = "default",
}: {
  item: AppNavItemConfig;
  isExpanded: boolean;
  onNavigate?: () => void;
  t: (key: string) => string;
  navLinkClass: (isActive: boolean) => string;
  useExactMatch: boolean;
  variant?: "default" | "child";
}) {
  const isChild = variant === "child";

  const rowClass = (isActive: boolean) =>
    isChild
      ? cn(
          "flex items-center py-2.5 pl-6 pr-4 text-sm font-normal leading-tight transition-colors",
          isActive
            ? "bg-[rgb(201_164_95/0.15)] font-semibold text-[#e8c98a]"
            : "text-white/55 hover:text-white",
        )
      : navLinkClass(isActive);

  const iconRow = (
    <>
      {isChild ? (
        <span className="w-8 shrink-0" aria-hidden />
      ) : (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
          <item.icon className="h-4 w-4" strokeWidth={2} aria-hidden />
        </span>
      )}
      <SidebarLabel expanded={isExpanded}>{t(item.labelKey)}</SidebarLabel>
      {item.disabled && isExpanded ? (
        <span className="ml-auto text-[9px] font-semibold uppercase tracking-wide text-white/40">
          {t("nav.comingSoon")}
        </span>
      ) : null}
    </>
  );

  if (item.disabled) {
    return (
      <span
        title={!isExpanded ? t(item.labelKey) : undefined}
        className={cn(rowClass(false), "cursor-not-allowed opacity-55")}
        aria-disabled="true"
      >
        {iconRow}
      </span>
    );
  }

  return (
    <NavLink
      to={item.path}
      end={useExactMatch}
      onClick={onNavigate}
      title={!isExpanded ? t(item.labelKey) : undefined}
      className={({ isActive }) => rowClass(isActive)}
    >
      {iconRow}
    </NavLink>
  );
}

function NavGroup({
  group,
  isExpanded,
  pathname,
  onNavigate,
  t,
  navLinkClass,
  exactMatchPaths,
}: {
  group: AppNavGroupConfig;
  isExpanded: boolean;
  pathname: string;
  onNavigate?: () => void;
  t: (key: string) => string;
  navLinkClass: (isActive: boolean) => string;
  exactMatchPaths: Set<string>;
}) {
  const groupActive = group.children.some((child) =>
    isPathActive(pathname, child.path),
  );
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const isOpen = userOpen ?? groupActive;

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setUserOpen(!isOpen)}
        title={!isExpanded ? t(group.labelKey) : undefined}
        className={cn(
          "flex w-full cursor-pointer items-center py-3 pl-6 pr-4 text-left text-[15px] transition-colors hover:text-foreground",
          groupActive
            ? "font-semibold text-[#e8c98a]"
            : "font-medium text-muted/80",
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
          <group.icon className="h-4 w-4" strokeWidth={2} aria-hidden />
        </span>
        <SidebarLabel expanded={isExpanded}>{t(group.labelKey)}</SidebarLabel>
        {isExpanded ? (
          <ChevronRight
            className={cn(
              "ml-auto h-3 w-3 transition-transform duration-200",
              isOpen && "rotate-90",
            )}
            strokeWidth={2.5}
            aria-hidden
          />
        ) : null}
      </button>
      <AnimatePresence initial={false}>
        {isExpanded && isOpen ? (
          <motion.div
            key={group.id}
            className="overflow-hidden"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={{
              visible: {
                height: "auto",
                transition: {
                  height: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
                  staggerChildren: 0.07,
                  delayChildren: 0.04,
                },
              },
              hidden: {
                height: 0,
                transition: {
                  height: { duration: 0.22, ease: [0.32, 0.72, 0, 1] },
                  staggerChildren: 0.05,
                  staggerDirection: -1,
                  when: "afterChildren",
                },
              },
            }}
          >
            {group.children.map((item) => (
              <motion.div
                key={item.id}
                variants={{
                  hidden: {
                    opacity: 0,
                    x: -12,
                    transition: { duration: 0.16, ease: "easeIn" },
                  },
                  visible: {
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.2, ease: "easeOut" },
                  },
                }}
              >
                <NavItemLink
                  item={item}
                  isExpanded={isExpanded}
                  onNavigate={onNavigate}
                  t={t}
                  navLinkClass={navLinkClass}
                  useExactMatch={exactMatchPaths.has(item.path)}
                  variant="child"
                />
              </motion.div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function AppSidebar({
  items,
  onNavigate,
  mode = "desktop",
  translationNs = "layout",
}: AppSidebarProps) {
  const { t } = useTranslation(translationNs);
  const location = useLocation();
  const [isHovered, setIsHovered] = useState(false);

  const isExpanded = mode === "mobile" || isHovered;
  const normalizedEntries = useMemo(
    () => items.map(normalizeNavEntry),
    [items],
  );
  const navBlocks = useMemo(
    () => buildNavBlocks(normalizedEntries),
    [normalizedEntries],
  );
  const exactMatchPaths = useMemo(
    () => pathsRequiringExactMatch(collectItemPaths(normalizedEntries)),
    [normalizedEntries],
  );

  const navLinkClass = (isActive: boolean) =>
    cn(
      "flex items-center py-3 pl-6 pr-4 text-[15px] transition-colors",
      isActive
        ? "bg-[rgb(201_164_95/0.15)] font-semibold text-[#e8c98a]"
        : "font-medium text-white/65 hover:text-white",
    );

  return (
    <aside
      className={cn(
        "relative h-full shrink-0 overflow-hidden border-r border-[var(--border-subtle)] bg-brt-blue transition-[width] duration-300 ease-in-out",
        mode === "mobile" ? "w-[280px]" : undefined,
      )}
      style={
        mode === "desktop"
          ? {
              width: isExpanded
                ? SIDEBAR_WIDTH_EXPANDED
                : SIDEBAR_WIDTH_COLLAPSED,
            }
          : undefined
      }
      onMouseEnter={mode === "desktop" ? () => setIsHovered(true) : undefined}
      onMouseLeave={mode === "desktop" ? () => setIsHovered(false) : undefined}
    >
      <div
        className="flex h-full flex-col"
        style={{ width: SIDEBAR_WIDTH_EXPANDED }}
      >
        <div className="px-6 pb-6 pt-6">
          <BrandLogo compact showLabel={isExpanded} />
        </div>

        <nav className="sidebar-scroll flex-1 space-y-0.5 overflow-y-auto py-2">
          {navBlocks.map((block) => {
            if (block.kind === "item") {
              return (
                <NavItemLink
                  key={block.item.id}
                  item={block.item}
                  isExpanded={isExpanded}
                  onNavigate={onNavigate}
                  t={t}
                  navLinkClass={navLinkClass}
                  useExactMatch={exactMatchPaths.has(block.item.path)}
                />
              );
            }

            if (block.kind === "group") {
              return (
                <NavGroup
                  key={block.group.id}
                  group={block.group}
                  isExpanded={isExpanded}
                  pathname={location.pathname}
                  onNavigate={onNavigate}
                  t={t}
                  navLinkClass={navLinkClass}
                  exactMatchPaths={exactMatchPaths}
                />
              );
            }

            return (
              <div key={block.id} className="pt-1">
                <div
                  className={cn(
                    "px-6 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted/70",
                    !isExpanded && "sr-only",
                  )}
                >
                  {t(block.labelKey)}
                </div>
                {block.items.map((item) => (
                  <NavItemLink
                    key={item.id}
                    item={item}
                    isExpanded={isExpanded}
                    onNavigate={onNavigate}
                    t={t}
                    navLinkClass={navLinkClass}
                    useExactMatch={exactMatchPaths.has(item.path)}
                  />
                ))}
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
