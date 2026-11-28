import type { LucideIcon } from "lucide-react";

export interface AppNavItemConfig {
  type: "item";
  id: string;
  path: string;
  icon: LucideIcon;
  labelKey: string;
  /** Item visível mas sem rota (protótipo). */
  disabled?: boolean;
}

export interface AppNavSectionConfig {
  type: "section";
  id: string;
  labelKey: string;
  icon?: LucideIcon;
}

export interface AppNavGroupConfig {
  type: "group";
  id: string;
  labelKey: string;
  icon: LucideIcon;
  children: AppNavItemConfig[];
}

export type AppNavEntry =
  | AppNavItemConfig
  | AppNavSectionConfig
  | AppNavGroupConfig;

export function isNavSection(entry: AppNavEntry): entry is AppNavSectionConfig {
  return entry.type === "section";
}

export function isNavGroup(entry: AppNavEntry): entry is AppNavGroupConfig {
  return entry.type === "group";
}
