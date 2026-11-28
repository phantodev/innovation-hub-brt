import {
  Building2,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  Users,
  type LucideIcon,
} from "lucide-react";

import { innovationPaths } from "@/config/innovation-paths";

import type { AppNavEntry, AppNavItemConfig, AppNavSectionConfig } from "./types";

function item(
  id: string,
  path: string,
  icon: LucideIcon,
  labelKey: string,
  disabled?: boolean,
): AppNavItemConfig {
  return { type: "item", id, path, icon, labelKey, disabled };
}

function section(id: string, labelKey: string): AppNavSectionConfig {
  return { type: "section", id, labelKey };
}

export function buildAdminNav(): AppNavEntry[] {
  const p = innovationPaths.admin;
  return [
    section("admin-overview", "nav.sections.adminOverview"),
    item("admin-dashboard", p.dashboard, LayoutDashboard, "nav.adminDashboard"),
    section("admin-demand", "nav.sections.adminDemand"),
    item("admin-ideas", p.ideas, Lightbulb, "nav.adminIdeas"),
    item("admin-approvals", p.approvals, CheckSquare, "nav.adminApprovals"),
    item("admin-projects", innovationPaths.collaborator.projects, FolderKanban, "nav.innovationProjects"),
    section("admin-governance", "nav.sections.adminGovernance"),
    item("admin-departments", p.departments, Building2, "nav.adminDepartments"),
    item("admin-users", p.users, Users, "nav.adminUsers"),
  ];
}