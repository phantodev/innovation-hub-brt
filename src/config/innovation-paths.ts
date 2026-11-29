/** Rotas do protótipo Innovation Hub (spec §7). */

const dashboardBase = "/dashboard";
const adminBase = "/admin";

export const innovationPaths = {
  collaborator: {
    dashboard: dashboardBase,
    ideas: `${dashboardBase}/ideas`,
    newIdea: `${dashboardBase}/ideas/new`,
    ideaDetail: (ideaId: string) => `${dashboardBase}/ideas/${ideaId}`,
    ideaEdit: (ideaId: string) => `${dashboardBase}/ideas/${ideaId}/edit`,
    ideaInterview: (ideaId: string) => `${dashboardBase}/ideas/${ideaId}/interview`,
    ideaRequirements: (ideaId: string) => `${dashboardBase}/ideas/${ideaId}/requirements`,
    ideaModuleOpenSpec: (ideaId: string, moduleId: string) =>
      `${dashboardBase}/ideas/${ideaId}/modules/${moduleId}/spec`,
    pending: `${dashboardBase}/pending`,
    projects: `${dashboardBase}/projects`,
    projectDetail: (projectId: string) => `${dashboardBase}/projects/${projectId}`,
    notifications: `${dashboardBase}/notifications`,
  },
  admin: {
    dashboard: `${adminBase}/dashboard`,
    ideas: `${adminBase}/ideas`,
    ideaDetail: (ideaId: string) => `${adminBase}/ideas/${ideaId}`,
    ideaSpecifications: (ideaId: string) => `${adminBase}/ideas/${ideaId}/specifications`,
    approvals: `${adminBase}/approvals`,
    departments: `${adminBase}/departments`,
    users: `${adminBase}/users`,
  },
  /** URL legada do dashboard colaborador (pré-migração). */
  legacyCollaboratorDashboard: `${adminBase}/dashboard`,
} as const;