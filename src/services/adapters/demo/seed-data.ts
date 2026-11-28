import type {
  Approval,
  AuditEvent,
  BusinessRule,
  ChatMessage,
  Department,
  IdeaModule,
  InnovationIdea,
  Interview,
  InterviewSession,
  Notification,
  PendingQuestion,
  Project,
  ReadinessAssessment,
  Requirement,
  RequirementSource,
  RequirementVersion,
  Specification,
  SpecificationDocument,
  SpecificationVersion,
  User,
} from "@/features/innovation-hub/domain/types";

import { DEMO_IDEA_MODULES } from "./idea-modules-seed";
import {
  buildRequirementsCatalog0042,
  REQ_0042_003_ID,
} from "./requirements-catalog-0042";

const CATALOG_0042 = buildRequirementsCatalog0042();

export type DemoSeedBundle = {
  users: User[];
  departments: Department[];
  ideas: InnovationIdea[];
  interviews: Interview[];
  interviewSessions: InterviewSession[];
  chatMessages: ChatMessage[];
  ideaModules: IdeaModule[];
  requirements: Requirement[];
  requirementVersions: RequirementVersion[];
  requirementSources: RequirementSource[];
  businessRules: BusinessRule[];
  pendingQuestions: PendingQuestion[];
  readinessAssessments: ReadinessAssessment[];
  specifications: Specification[];
  specificationVersions: SpecificationVersion[];
  specificationDocuments: SpecificationDocument[];
  approvals: Approval[];
  projects: Project[];
  notifications: Notification[];
  auditEvents: AuditEvent[];
};

const now = "2026-11-26T10:00:00";
const ts = (day: number, h = 10) =>
  `2026-11-${String(day).padStart(2, "0")}T${String(h).padStart(2, "0")}:00:00`;

export const DEMO_DEPARTMENTS: Department[] = [
  {
    id: "DEP-FIN",
    name: "Financeiro",
    description: "Controladoria, contas a pagar e conciliações.",
    ownerUserId: "USR-ANA",
    collaboratorCount: 18,
    demandCount: 4,
    status: "ACTIVE",
  },
  {
    id: "DEP-OPS",
    name: "Operações",
    description: "Processos operacionais e indicadores.",
    ownerUserId: "USR-CARLOS",
    collaboratorCount: 32,
    demandCount: 3,
    status: "ACTIVE",
  },
  {
    id: "DEP-ADM",
    name: "Administrativo",
    description: "Serviços internos e documentação.",
    ownerUserId: "USR-LUCIA",
    collaboratorCount: 12,
    demandCount: 2,
    status: "ACTIVE",
  },
  {
    id: "DEP-COM",
    name: "Comercial",
    description: "Vendas e relacionamento com clientes.",
    ownerUserId: "USR-PAULO",
    collaboratorCount: 24,
    demandCount: 2,
    status: "ACTIVE",
  },
  {
    id: "DEP-TI",
    name: "Tecnologia",
    description: "Infraestrutura e produtos digitais.",
    ownerUserId: "USR-MARINA",
    collaboratorCount: 15,
    demandCount: 1,
    status: "ACTIVE",
  },
  {
    id: "DEP-RH",
    name: "Recursos Humanos",
    description: "People ops e desenvolvimento organizacional.",
    ownerUserId: "USR-LUCIA",
    collaboratorCount: 9,
    demandCount: 1,
    status: "ACTIVE",
  },
];

export const DEMO_USERS: User[] = [
  {
    id: "USR-DEMO",
    name: "Colaborador Demo",
    email: "equipe@grupobrt.com.br",
    departmentId: "DEP-FIN",
    profile: "COLLABORATOR",
    status: "ACTIVE",
    lastAccessAt: now,
  },
  {
    id: "USR-ADMIN",
    name: "Administrador Demo",
    email: "admin@grupobrt.com.br",
    departmentId: "DEP-TI",
    profile: "ADMIN",
    status: "ACTIVE",
    lastAccessAt: now,
  },
  {
    id: "USR-ANA",
    name: "Ana Ribeiro",
    email: "ana.ribeiro@demo.brt",
    departmentId: "DEP-FIN",
    profile: "COLLABORATOR",
    status: "ACTIVE",
  },
  {
    id: "USR-CARLOS",
    name: "Carlos Mendes",
    email: "carlos.mendes@demo.brt",
    departmentId: "DEP-OPS",
    profile: "COLLABORATOR",
    status: "ACTIVE",
  },
  {
    id: "USR-LUCIA",
    name: "Lúcia Ferreira",
    email: "lucia.ferreira@demo.brt",
    departmentId: "DEP-ADM",
    profile: "COLLABORATOR",
    status: "ACTIVE",
  },
  {
    id: "USR-PAULO",
    name: "Paulo Martins",
    email: "paulo.martins@demo.brt",
    departmentId: "DEP-COM",
    profile: "COLLABORATOR",
    status: "ACTIVE",
  },
  {
    id: "USR-MARINA",
    name: "Marina Souza",
    email: "marina.souza@demo.brt",
    departmentId: "DEP-TI",
    profile: "ARCHITECT",
    status: "ACTIVE",
  },
];

const IDE_0042_SESSION = "SES-0042";
const IDE_0042_INTERVIEW = "INT-0042";
const IDE_0042_SPEC = "SPC-0042";
const IDE_0042_SPEC_VER = "SPCV-0042-1";

export const DEMO_IDEAS: InnovationIdea[] = [
  {
    id: "IDE-0042",
    title: "Conciliação financeira automática",
    departmentId: "DEP-FIN",
    submitterUserId: "USR-DEMO",
    problem:
      "Recebemos uma planilha do banco e outra do ERP. A comparação dos pagamentos é feita manualmente.",
    impact: "O processo consome cerca de três horas por dia e pode gerar erros de conferência.",
    solution: "Importar as duas planilhas e identificar automaticamente as divergências.",
    beneficiaries: "Equipe financeira",
    frequency: "Diariamente",
    timeSpent: "3 horas por dia",
    status: "WAITING_APPROVAL",
    interviewSessionId: IDE_0042_SESSION,
    createdAt: ts(24),
    updatedAt: ts(26),
  },
  {
    id: "IDE-0041",
    title: "Automatização de relatórios operacionais",
    departmentId: "DEP-OPS",
    submitterUserId: "USR-CARLOS",
    problem: "Os relatórios são montados manualmente em várias planilhas.",
    impact: "Demora para consolidar indicadores semanais.",
    solution: "Centralizar os dados em um painel único.",
    status: "WAITING_APPROVAL",
    createdAt: ts(21),
    updatedAt: ts(23),
  },
  {
    id: "IDE-0040",
    title: "Checklist digital de abertura de eventos",
    departmentId: "DEP-OPS",
    submitterUserId: "USR-CARLOS",
    problem: "Checklists em papel se perdem entre equipes.",
    impact: "Retrabalho na montagem de eventos.",
    solution: "App mobile com checklist compartilhado.",
    status: "IN_DISCOVERY",
    createdAt: ts(20),
    updatedAt: ts(22),
  },
  {
    id: "IDE-0039",
    title: "Central de solicitações de compras",
    departmentId: "DEP-ADM",
    submitterUserId: "USR-LUCIA",
    problem: "Pedidos de compra chegam por e-mail sem rastreio.",
    impact: "Atrasos na aprovação de materiais.",
    status: "WAITING_INFORMATION",
    createdAt: ts(18),
    updatedAt: ts(19),
  },
  {
    id: "IDE-0038",
    title: "Portal de documentos internos",
    departmentId: "DEP-ADM",
    submitterUserId: "USR-LUCIA",
    problem: "Documentos ficam dispersos em diferentes pastas.",
    impact: "Dificuldade para localizar a versão atual.",
    solution: "Portal centralizado com controle de versão.",
    status: "APPROVED",
    projectId: "PRJ-0038",
    createdAt: ts(14),
    updatedAt: ts(20),
  },
  {
    id: "IDE-0037",
    title: "Painel de metas comerciais",
    departmentId: "DEP-COM",
    submitterUserId: "USR-PAULO",
    problem: "Metas são atualizadas manualmente toda semana.",
    impact: "Time comercial sem visibilidade em tempo real.",
    status: "READY_FOR_SPECIFICATION",
    createdAt: ts(16),
    updatedAt: ts(18),
  },
  {
    id: "IDE-0036",
    title: "Gestão de solicitações comerciais",
    departmentId: "DEP-COM",
    submitterUserId: "USR-PAULO",
    problem: "Solicitações são acompanhadas por e-mail.",
    impact: "Falta visibilidade sobre prazos.",
    status: "DRAFT",
    createdAt: ts(11),
    updatedAt: ts(11),
  },
  {
    id: "IDE-0035",
    title: "Integração de estoque com fornecedores",
    departmentId: "DEP-OPS",
    submitterUserId: "USR-CARLOS",
    problem: "Saldo de estoque não reflete entregas pendentes.",
    impact: "Risco de ruptura em operações críticas.",
    status: "SUBMITTED",
    createdAt: ts(10),
    updatedAt: ts(10),
  },
  {
    id: "IDE-0034",
    title: "Onboarding digital de colaboradores",
    departmentId: "DEP-RH",
    submitterUserId: "USR-LUCIA",
    problem: "Admissões dependem de múltiplas planilhas e formulários em papel.",
    impact: "Experiência lenta para novos colaboradores.",
    status: "GENERATING_SPECIFICATION",
    createdAt: ts(9),
    updatedAt: ts(17),
  },
  {
    id: "IDE-0033",
    title: "Monitoramento de APIs internas",
    departmentId: "DEP-TI",
    submitterUserId: "USR-MARINA",
    problem: "Falhas em APIs só são percebidas pelo usuário final.",
    impact: "Incidentes prolongados sem alerta proativo.",
    status: "CHANGES_REQUESTED",
    createdAt: ts(8),
    updatedAt: ts(15),
  },
  {
    id: "IDE-0032",
    title: "Catálogo de serviços internos",
    departmentId: "DEP-TI",
    submitterUserId: "USR-MARINA",
    problem: "Áreas não sabem quais serviços cada time oferece.",
    impact: "Duplicidade de iniciativas.",
    status: "REJECTED",
    createdAt: ts(7),
    updatedAt: ts(12),
  },
  {
    id: "IDE-0031",
    title: "Aprovação eletrônica de reembolsos",
    departmentId: "DEP-FIN",
    submitterUserId: "USR-ANA",
    problem: "Reembolsos dependem de assinaturas físicas.",
    impact: "Pagamentos atrasados para colaboradores.",
    status: "CANCELLED",
    createdAt: ts(6),
    updatedAt: ts(8),
  },
];

const DEMO_INTERVIEWS: Interview[] = [
  {
    id: IDE_0042_INTERVIEW,
    ideaId: "IDE-0042",
    title: "Entrevista — Conciliação financeira",
    status: "COMPLETED",
    createdAt: ts(24),
    updatedAt: ts(25, 16),
  },
];

const DEMO_SESSIONS: InterviewSession[] = [
  {
    id: IDE_0042_SESSION,
    interviewId: IDE_0042_INTERVIEW,
    ideaId: "IDE-0042",
    startedAt: ts(24, 11),
    endedAt: ts(25, 16),
    maturityScore: 82,
  },
];

const DEMO_CHAT: ChatMessage[] = [
  {
    id: "MSG-0042-1",
    sessionId: IDE_0042_SESSION,
    ideaId: "IDE-0042",
    role: "ASSISTANT",
    content:
      "Olá! Vou ajudar a detalhar a conciliação financeira. Como vocês recebem hoje os extratos do banco e do ERP?",
    createdAt: ts(24, 11),
    isDemoScripted: true,
  },
  {
    id: "MSG-0042-2",
    sessionId: IDE_0042_SESSION,
    ideaId: "IDE-0042",
    role: "USER",
    content:
      "O banco envia CSV diário por e-mail. O ERP exportamos manualmente em Excel no fim do dia.",
    createdAt: `${ts(24, 11).slice(0, 16)}:05:00`,
    isDemoScripted: true,
  },
  {
    id: "MSG-0042-3",
    sessionId: IDE_0042_SESSION,
    ideaId: "IDE-0042",
    role: "ASSISTANT",
    content:
      "Entendi. Quais campos precisam bater entre as duas fontes? Valor, data, CNPJ, identificador da transação?",
    createdAt: ts(24, 12),
    isDemoScripted: true,
  },
  {
    id: "MSG-0042-4",
    sessionId: IDE_0042_SESSION,
    ideaId: "IDE-0042",
    role: "USER",
    content:
      "Principalmente data, valor e nosso código interno. Quando o código não existe, usamos combinação de valor + data.",
    createdAt: `${ts(24, 12).slice(0, 16)}:10:00`,
    isDemoScripted: true,
  },
  {
    id: "MSG-0042-5",
    sessionId: IDE_0042_SESSION,
    ideaId: "IDE-0042",
    role: "ASSISTANT",
    content:
      "Ótimo. Quando há divergência, qual é o fluxo de correção hoje e quem precisa ser notificado?",
    createdAt: ts(25, 9),
    isDemoScripted: true,
  },
  {
    id: "MSG-0042-6",
    sessionId: IDE_0042_SESSION,
    ideaId: "IDE-0042",
    role: "USER",
    content:
      "O analista abre chamado para o ERP ou contata o banco. O supervisor financeiro acompanha ao final do dia.",
    createdAt: `${ts(25, 9).slice(0, 16)}:20:00`,
    isDemoScripted: true,
  },
];

const DEMO_REQUIREMENTS: Requirement[] = CATALOG_0042.requirements;
const DEMO_REQUIREMENT_VERSIONS: RequirementVersion[] = CATALOG_0042.versions;

const DEMO_PENDING: PendingQuestion[] = [
  {
    id: "PQ-0042-1",
    ideaId: "IDE-0042",
    sessionId: IDE_0042_SESSION,
    question: "Qual o SLA máximo para tratar uma divergência crítica?",
    context: "Necessário para priorização do relatório.",
    status: "OPEN",
    createdAt: ts(25, 16),
  },
  {
    id: "PQ-0042-2",
    ideaId: "IDE-0042",
    sessionId: IDE_0042_SESSION,
    question: "Existe integração futura com o ERP ou apenas upload manual?",
    status: "ANSWERED",
    answer: "Nesta fase apenas upload manual; integração fica como evolução.",
    createdAt: ts(25, 10),
    answeredAt: ts(25, 11),
  },
];

const DEMO_READINESS: ReadinessAssessment[] = [
  {
    id: "RDY-0042",
    ideaId: "IDE-0042",
    functionalCompleteness: 78,
    nonFunctionalCompleteness: 55,
    openQuestions: 1,
    criticalGaps: 0,
    readyForSpecification: true,
    updatedAt: ts(25, 16),
  },
];

const DEMO_SPEC_DOCS: SpecificationDocument[] = [
  {
    id: "SPD-0042-1",
    specificationVersionId: IDE_0042_SPEC_VER,
    title: "Visão geral",
    format: "MARKDOWN",
    content:
      "# Conciliação financeira automática\n\n## Objetivo\nReduzir esforço manual na conferência banco x ERP.\n\n## Escopo MVP\n- Upload CSV e Excel\n- Matching configurável\n- Relatório de divergências",
  },
  {
    id: "SPD-0042-2",
    specificationVersionId: IDE_0042_SPEC_VER,
    title: "Regras de negócio",
    format: "MARKDOWN",
    content:
      "## Conciliação\n1. Tentar match por código interno.\n2. Fallback por valor + data no mesmo dia.\n3. Marcar divergências sem correspondência.",
  },
];

const DEMO_SPEC_VERSIONS: SpecificationVersion[] = [
  {
    id: IDE_0042_SPEC_VER,
    specificationId: IDE_0042_SPEC,
    version: 1,
    status: "IN_REVIEW",
    createdAt: ts(26, 8),
    documentIds: ["SPD-0042-1", "SPD-0042-2"],
  },
];

const DEMO_SPECS: Specification[] = [
  {
    id: IDE_0042_SPEC,
    ideaId: "IDE-0042",
    title: "SPECS — Conciliação financeira v1",
    currentVersionId: IDE_0042_SPEC_VER,
    updatedAt: ts(26, 8),
  },
];

const DEMO_PROJECTS: Project[] = [
  {
    id: "PRJ-0038",
    ideaId: "IDE-0038",
    name: "Portal de documentos internos",
    departmentId: "DEP-ADM",
    status: "IN_DEVELOPMENT",
    currentStage: "FRONTEND",
    progressPercent: 62,
    updatedAt: ts(20),
  },
];

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "NTF-1",
    userId: "USR-DEMO",
    type: "PENDING_QUESTION",
    title: "Pendência na conciliação financeira",
    body: "Informe o SLA para divergências críticas na ideia IDE-0042.",
    ideaId: "IDE-0042",
    createdAt: ts(25, 16),
  },
  {
    id: "NTF-2",
    userId: "USR-ADMIN",
    type: "APPROVAL",
    title: "SPECS aguardando aprovação",
    body: "A ideia IDE-0042 está pronta para análise na central de aprovações.",
    ideaId: "IDE-0042",
    createdAt: ts(26, 9),
  },
  {
    id: "NTF-3",
    userId: "USR-DEMO",
    type: "IDEA_STATUS",
    title: "Ideia aprovada",
    body: "O portal de documentos (IDE-0038) entrou em desenvolvimento.",
    ideaId: "IDE-0038",
    createdAt: ts(20),
    readAt: ts(21),
  },
];

const DEMO_SOURCES: RequirementSource[] = CATALOG_0042.sources;

const DEMO_RULES: BusinessRule[] = [
  {
    id: "BR-0042-1",
    ideaId: "IDE-0042",
    code: "RN-001",
    description: "Divergências acima de R$ 10.000 exigem revisão do supervisor.",
    requirementId: REQ_0042_003_ID,
  },
];

const DEMO_APPROVALS: Approval[] = [];

const DEMO_AUDIT: AuditEvent[] = [
  {
    id: "AUD-0042-001",
    entityType: "InnovationIdea",
    entityId: "IDE-0042",
    action: "SPECIFICATION_GENERATED",
    actorUserId: "USR-MARINA",
    metadata: {
      changeArea: "SPECIFICATION",
      summary: "Especificação v1 consolidada após a entrevista de descoberta.",
      reference: "DOC-ESPEC-v1",
    },
    createdAt: ts(26, 8),
  },
  {
    id: "AUD-0042-002",
    entityType: "InnovationIdea",
    entityId: "IDE-0042",
    action: "PROTOTYPE_PUBLISHED",
    actorUserId: "USR-PAULO",
    metadata: {
      changeArea: "PROTOTYPE",
      summary: "Protótipo navegável publicado para validação com o time financeiro.",
      reference: "PROTO-0042",
    },
    createdAt: ts(25, 16),
  },
  {
    id: "AUD-0042-003",
    entityType: "Requirement",
    entityId: "REQ-0042-021",
    action: "REQUIREMENT_UPDATED",
    actorUserId: "USR-MARINA",
    metadata: {
      ideaId: "IDE-0042",
      changeArea: "REQUIREMENTS",
      summary: "Validação de encoding do arquivo revisada na documentação.",
      reference: "RF-021",
    },
    createdAt: ts(25, 11),
  },
  {
    id: "AUD-0042-004",
    entityType: "BusinessRule",
    entityId: "BR-0042-1",
    action: "BUSINESS_RULE_LINKED",
    actorUserId: "USR-MARINA",
    metadata: {
      ideaId: "IDE-0042",
      changeArea: "BUSINESS_RULES",
      summary: "Regra de divergência acima de R$ 10.000 vinculada ao fluxo de conciliação.",
      reference: "RN-001",
    },
    createdAt: ts(24, 15),
  },
  {
    id: "AUD-0042-005",
    entityType: "Requirement",
    entityId: "REQ-0042-003",
    action: "ACCEPTANCE_UPDATED",
    actorUserId: "USR-PAULO",
    metadata: {
      ideaId: "IDE-0042",
      changeArea: "ACCEPTANCE_CRITERIA",
      summary: "Critérios de match automático ajustados com tolerância por filial.",
      reference: "RF-003",
    },
    createdAt: ts(23, 10),
  },
  {
    id: "AUD-0042-006",
    entityType: "ChatMessage",
    entityId: "MSG-0042-2",
    action: "SENT",
    actorUserId: "USR-ANA",
    metadata: {
      ideaId: "IDE-0042",
      changeArea: "INTERVIEW",
      summary: "Complemento registrado na entrevista sobre extrato bancário diário.",
    },
    createdAt: ts(22, 14),
  },
  {
    id: "AUD-0042-007",
    entityType: "InnovationIdea",
    entityId: "IDE-0042",
    action: "STATUS_CHANGED",
    actorUserId: "USR-MARINA",
    metadata: {
      changeArea: "STATUS",
      summary: "Status alterado para em análise após triagem do time de arquitetura.",
    },
    createdAt: ts(21, 9),
  },
  {
    id: "AUD-0042-008",
    entityType: "InnovationIdea",
    entityId: "IDE-0042",
    action: "IDEA_UPDATED",
    actorUserId: "USR-ANA",
    metadata: {
      changeArea: "DESCRIPTION",
      summary: "Descrição do problema e impacto refinados com o time financeiro.",
    },
    createdAt: ts(19, 17),
  },
  {
    id: "AUD-0042-009",
    entityType: "InnovationIdea",
    entityId: "IDE-0042",
    action: "CREATED",
    actorUserId: "USR-ANA",
    metadata: {
      changeArea: "DESCRIPTION",
      summary: "Ideia cadastrada no hub de inovação.",
    },
    createdAt: ts(18, 9),
  },
  {
    id: "AUD-0042-010",
    entityType: "InnovationIdea",
    entityId: "IDE-0042",
    action: "READINESS_UPDATED",
    actorUserId: "USR-MARINA",
    metadata: {
      changeArea: "READINESS",
      summary: "Avaliação de prontidão para especificação atualizada.",
    },
    createdAt: ts(24, 18),
  },
];

export function buildDemoSeed(): DemoSeedBundle {
  return {
    users: structuredClone(DEMO_USERS),
    departments: structuredClone(DEMO_DEPARTMENTS),
    ideas: structuredClone(DEMO_IDEAS),
    interviews: structuredClone(DEMO_INTERVIEWS),
    interviewSessions: structuredClone(DEMO_SESSIONS),
    chatMessages: structuredClone(DEMO_CHAT),
    ideaModules: structuredClone(DEMO_IDEA_MODULES),
    requirements: structuredClone(DEMO_REQUIREMENTS),
    requirementVersions: structuredClone(DEMO_REQUIREMENT_VERSIONS),
    requirementSources: structuredClone(DEMO_SOURCES),
    businessRules: structuredClone(DEMO_RULES),
    pendingQuestions: structuredClone(DEMO_PENDING),
    readinessAssessments: structuredClone(DEMO_READINESS),
    specifications: structuredClone(DEMO_SPECS),
    specificationVersions: structuredClone(DEMO_SPEC_VERSIONS),
    specificationDocuments: structuredClone(DEMO_SPEC_DOCS),
    approvals: structuredClone(DEMO_APPROVALS),
    projects: structuredClone(DEMO_PROJECTS),
    notifications: structuredClone(DEMO_NOTIFICATIONS),
    auditEvents: structuredClone(DEMO_AUDIT),
  };
}

/** Respostas demonstrativas após mensagem do usuário (roteiro IDE-0042). */
export const DEMO_CHAT_SCRIPT: Record<string, string[]> = {
  "IDE-0042": [
    "Registrei sua mensagem. Posso consolidar isso nos requisitos funcionais.",
    "Há algum limite de tolerância para diferenças de centavos entre banco e ERP?",
    "Deseja que o relatório exporte CSV para o time de controladoria?",
  ],
};

let demoChatCursor: Record<string, number> = {};

export function nextDemoChatReply(ideaId: string): string | null {
  const script = DEMO_CHAT_SCRIPT[ideaId];
  if (!script?.length) return null;
  const index = demoChatCursor[ideaId] ?? 0;
  if (index >= script.length) return null;
  demoChatCursor[ideaId] = index + 1;
  return script[index] ?? null;
}

export function resetDemoChatScriptCursor(): void {
  demoChatCursor = {};
}