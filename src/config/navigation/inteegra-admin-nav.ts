import {
  Bell,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  PlusCircle,
  type LucideIcon,
} from "lucide-react";

import { privatePaths } from "@/config/private-paths";

import type { AppNavEntry, AppNavItemConfig } from "./types";

function item(
  id: string,
  path: string,
  icon: LucideIcon,
  labelKey: string,
  disabled?: boolean,
): AppNavItemConfig {
  return { type: "item", id, path, icon, labelKey, disabled };
}

export function buildInteegraAdminNav(): AppNavEntry[] {
  return [
    item("dashboard", privatePaths.dashboard, LayoutDashboard, "nav.innovationDashboard"),
    item("ih-ideas", privatePaths.innovationHub.ideas, Lightbulb, "nav.innovationMyIdeas"),
    item("ih-new", privatePaths.innovationHub.newIdea, PlusCircle, "nav.innovationNewIdea"),
    item(
      "ih-interviews",
      privatePaths.innovationHub.interviews,
      MessageSquare,
      "nav.innovationInterviews",
    ),
    item(
      "ih-projects",
      privatePaths.innovationHub.projects,
      FolderKanban,
      "nav.innovationProjects",
      true,
    ),
    item(
      "ih-notifications",
      privatePaths.innovationHub.notifications,
      Bell,
      "nav.innovationNotifications",
      true,
    ),
  ];
}