import { innovationPaths } from "@/config/innovation-paths";

/** @deprecated Prefira `innovationPaths` — mantido para imports legados. */
export const privatePaths = {
  dashboard: innovationPaths.collaborator.dashboard,
  innovationHub: {
    base: innovationPaths.collaborator.ideas,
    ideas: innovationPaths.collaborator.ideas,
    newIdea: innovationPaths.collaborator.newIdea,
    interviews: `${innovationPaths.collaborator.ideas}`,
    projects: innovationPaths.collaborator.projects,
    notifications: innovationPaths.collaborator.notifications,
  },
} as const;