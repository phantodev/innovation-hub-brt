import type { RouteObject } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import {
  AdminIdeaDetailPage,
  AdminIdeasPage,
  ApprovalsPage,
  DepartmentsPage,
  SpecificationsViewerPage,
  UsersPage,
} from "@/features/innovation-hub/pages";
import { AdminDashboardEntry } from "@/features/innovation-hub/pages/admin/AdminDashboardEntry";

const p = innovationPaths.admin;

export const adminRoutes: RouteObject[] = [
  { path: p.dashboard, element: <AdminDashboardEntry /> },
  { path: p.ideas, element: <AdminIdeasPage /> },
  { path: `${p.ideas}/:ideaId`, element: <AdminIdeaDetailPage /> },
  { path: `${p.ideas}/:ideaId/specifications`, element: <SpecificationsViewerPage /> },
  { path: p.approvals, element: <ApprovalsPage /> },
  { path: p.departments, element: <DepartmentsPage /> },
  { path: p.users, element: <UsersPage /> },
];