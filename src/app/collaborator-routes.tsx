import type { RouteObject } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import {
  IdeaDetailPage,
  IdeaFormPage,
  IdeasListPage,
  InterviewPage,
  NotificationsPage,
  PendingPage,
  ProjectDetailPage,
  ProjectsListPage,
  ModuleOpenSpecPage,
  RequirementsFullPage,
} from "@/features/innovation-hub/pages";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";

const p = innovationPaths.collaborator;

export const collaboratorRoutes: RouteObject[] = [
  { path: p.dashboard, element: <AdminDashboardPage /> },
  { path: p.ideas, element: <IdeasListPage /> },
  { path: p.newIdea, element: <IdeaFormPage /> },
  { path: `${p.ideas}/:ideaId`, element: <IdeaDetailPage /> },
  { path: `${p.ideas}/:ideaId/edit`, element: <IdeaFormPage /> },
  { path: `${p.ideas}/:ideaId/interview`, element: <InterviewPage /> },
  { path: `${p.ideas}/:ideaId/requirements`, element: <RequirementsFullPage /> },
  { path: `${p.ideas}/:ideaId/modules/:moduleId/spec`, element: <ModuleOpenSpecPage /> },
  { path: p.pending, element: <PendingPage /> },
  { path: p.projects, element: <ProjectsListPage /> },
  { path: `${p.projects}/:projectId`, element: <ProjectDetailPage /> },
  { path: p.notifications, element: <NotificationsPage /> },
];