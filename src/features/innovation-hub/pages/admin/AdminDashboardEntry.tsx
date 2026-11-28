import { Navigate } from "react-router";

import { innovationPaths } from "@/config/innovation-paths";
import { useDemoProfileStore } from "@/stores/demo-profile-store";

import { AdminInnovationDashboardPage } from "./AdminDashboardPage";

/** Colaborador que acessa a URL legada é redirecionado; admin vê o dashboard real. */
export function AdminDashboardEntry() {
  const profile = useDemoProfileStore((s) => s.profile);
  if (profile === "COLLABORATOR") {
    return <Navigate to={innovationPaths.collaborator.dashboard} replace />;
  }
  return <AdminInnovationDashboardPage />;
}