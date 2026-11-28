import { adminRoutes } from "@/app/admin-routes";
import { collaboratorRoutes } from "@/app/collaborator-routes";
import { NotFoundPage } from "@/pages/shared/NotFoundPage";

export const privateRouteChildren = [
  ...collaboratorRoutes,
  ...adminRoutes,
  { path: "*", element: <NotFoundPage /> },
];