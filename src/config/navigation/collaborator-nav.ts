import {
  Bell,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  PlusCircle,
  type LucideIcon,
} from "lucide-react";

import { innovationPaths } from "@/config/innovation-paths";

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

export function buildCollaboratorNav(): AppNavEntry[] {
  const p = innovationPaths.collaborator;
  return [
    item("dashboard", p.dashboard, LayoutDashboard, "nav.innovationDashboard"),
    item("ih-ideas", p.ideas, Lightbulb, "nav.innovationMyIdeas"),
    item("ih-new", p.newIdea, PlusCircle, "nav.innovationNewIdea"),
    item(
      "ih-interviews",
      p.ideaInterview("IDE-0042"),
      MessageSquare,
      "nav.innovationInterviews",
    ),
    item("ih-pending", p.pending, ClipboardList, "nav.innovationPending"),
    item("ih-projects", p.projects, FolderKanban, "nav.innovationProjects"),
    item("ih-notifications", p.notifications, Bell, "nav.innovationNotifications"),
  ];
}