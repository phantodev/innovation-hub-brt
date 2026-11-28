import type { RequirementStatus } from "@/features/innovation-hub/domain/status";
import type {
  Requirement,
  RequirementModuleId,
  RequirementSource,
  RequirementVersion,
} from "@/features/innovation-hub/domain/types";

const IDEA_ID = "IDE-0042";
const MODULES: RequirementModuleId[] = [
  "importacao",
  "conciliacao",
  "painel",
  "integracao",
  "seguranca",
];

const STATUS_CYCLE: RequirementStatus[] = [
  "CONFIRMED",
  "PENDING_CONFIRMATION",
  "IDENTIFIED",
  "CONFIRMED",
  "CONFLICTING",
];

type SeedRow = Pick<Requirement, "code" | "title" | "summary" | "module" | "category" | "status">;

const MANUAL_SEEDS: SeedRow[] = [
  {
    code: "RF-001",
    title: "Importação do extrato bancário",
    summary: "Upload de CSV diário com validação de layout.",
    module: "importacao",
    category: "FUNCTIONAL",
    status: "CONFIRMED",
  },
  {
    code: "RF-002",
    title: "Importação do ERP",
    summary: "Carregar exportação Excel do ERP.",
    module: "importacao",
    category: "FUNCTIONAL",
    status: "CONFIRMED",
  },
  {
    code: "RF-003",
    title: "Regras de conciliação",
    summary: "Matching por código ou valor+data.",
    module: "conciliacao",
    category: "BUSINESS_RULE",
    status: "PENDING_CONFIRMATION",
  },
  {
    code: "RF-004",
    title: "Painel de divergências",
    summary: "Lista filtrável de divergências pendentes.",
    module: "painel",
    category: "FUNCTIONAL",
    status: "IDENTIFIED",
  },
];

const AUTO_TITLES: Record<RequirementModuleId, string[]> = {
  importacao: [
    "Validação de encoding do arquivo",
    "Mapeamento de colunas do extrato",
    "Histórico de cargas por dia",
    "Alerta de layout inválido",
    "Reprocessamento de arquivo rejeitado",
  ],
  conciliacao: [
    "Tolerância para centavos",
    "Priorização por valor divergente",
    "Match parcial por descrição",
    "Regras por tipo de lançamento",
    "Exceções manuais auditáveis",
  ],
  painel: [
    "Filtro por responsável",
    "Exportação CSV do relatório",
    "Indicadores por status",
    "Drill-down da divergência",
    "Comentários por item",
  ],
  integracao: [
    "Webhook de carga concluída",
    "API de consulta de status",
    "Fila de exportação para ERP",
    "Timeout de integração",
    "Log de tentativas",
  ],
  seguranca: [
    "Perfis de acesso ao painel",
    "Trilha de auditoria de exclusões",
    "Mascaramento de dados sensíveis",
    "Sessão expirada em telas críticas",
    "Política de retenção de arquivos",
  ],
};

function ts(day: number, hour = 10): string {
  const d = new Date(2026, 10, day, hour, 0, 0);
  return d.toISOString();
}

const MODULE_SOURCE_HINTS: Record<RequirementModuleId, string> = {
  importacao:
    "Hoje baixamos o anexo do e-mail e colamos as linhas numa planilha de conferência antes de seguir o fluxo.",
  conciliacao:
    "O maior problema é quando o valor bate mas a data ou o histórico não, aí perdemos tempo caçando o lançamento certo.",
  painel: "Precisamos enxergar só o que está pendente comigo, sem misturar itens de outras filiais.",
  integracao: "Se a carga falhar, o ERP não pode ficar sem saber — hoje descobrimos só no dia seguinte.",
  seguranca: "Financeiro exige registro de quem excluiu ou alterou um match manual.",
};

function daysBefore(iso: string, days: number): string {
  const date = new Date(iso);
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function noteLine(iso: string, authorUserId: string, text: string): string {
  return `${iso} | ${authorUserId} | ${text}`;
}

const ACCEPTANCE_ROLE = ["BUSINESS_OWNER", "ROBOT", "ARCHITECT", "PRODUCT_MANAGER"] as const;

function criteriaLines(lines: string[]): string {
  return lines
    .map((line, index) => `${ACCEPTANCE_ROLE[index % ACCEPTANCE_ROLE.length]} | ${line}`)
    .join("\n");
}

function buildStructuredContent(row: SeedRow, index: number, updatedAt: string, authorUserId: string): string {
  const priority = index <= 8 ? "Alta" : index <= 25 ? "Média" : "Baixa";
  const reviewerId = authorUserId === "USR-MARINA" ? "USR-PAULO" : "USR-MARINA";
  const reviewedAt = daysBefore(updatedAt, 3);

  if (row.code === "RF-001") {
    return `[[DESCRIÇÃO]]
O sistema deve permitir a carga diária do extrato bancário em CSV, validando o layout antes de persistir lançamentos para conciliação.

[[CRITÉRIOS]]
${criteriaLines([
  "Aceitar arquivos .csv em UTF-8 ou Latin-1, até 5 MB por envio.",
  "Validar colunas obrigatórias: data, valor, histórico, identificador e CNPJ do favorecido.",
  "Apresentar prévia com totais de linhas válidas, rejeitadas e duplicadas antes da gravação.",
  "Registrar usuário, data/hora, origem e hash do arquivo para auditoria.",
])}

[[DEPENDÊNCIAS]]
RF-002 para cruzamento com lançamentos do ERP.

[[NOTAS]]
${noteLine(updatedAt, authorUserId, `Prioridade operacional: ${priority}.`)}
${noteLine(reviewedAt, reviewerId, "Canal atual: e-mail automatizado do banco até 08h30.")}`;
  }

  if (row.code === "RF-003") {
    return `[[DESCRIÇÃO]]
Definir regras de conciliação automática priorizando match exato por identificador e fallback por valor + data com tolerância configurável.

[[CRITÉRIOS]]
${criteriaLines([
  "Tentar match por ID/código da transação quando ambas as fontes possuem o campo.",
  "Permitir tolerância de centavos configurável por filial.",
  "Marcar ambiguidades para revisão humana em vez de match automático silencioso.",
  "Permitir override manual com justificativa obrigatória.",
])}

[[DEPENDÊNCIAS]]
RF-001, RF-002

[[NOTAS]]
${noteLine(updatedAt, authorUserId, `Prioridade: ${priority}.`)}
${noteLine(reviewedAt, reviewerId, "Alinhar com RN-001 para divergências acima de R$ 10.000.")}`;
  }

  const moduleLabel = row.module;
  return `[[DESCRIÇÃO]]
${row.title}: ${row.summary} O escopo cobre o módulo de ${moduleLabel} na jornada de conciliação financeira da ideia IDE-0042.

[[CRITÉRIOS]]
${criteriaLines([
  "O comportamento deve estar disponível para usuários do perfil financeiro com permissão de visualização ou edição conforme o caso.",
  "Mensagens de erro e sucesso devem ser exibidas em português, com código de referência para suporte.",
  "Operações sensíveis devem gerar evento na trilha de auditoria da ideia.",
  "O protótipo deve permitir demonstrar o fluxo com dados fictícios realistas.",
])}

[[DEPENDÊNCIAS]]
${index > 3 ? `RF-${String(Math.max(1, (index % 3) + 1)).padStart(3, "0")}` : "—"}

[[NOTAS]]
${noteLine(updatedAt, authorUserId, `Prioridade sugerida: ${priority}.`)}
${noteLine(reviewedAt, reviewerId, "Revisado na entrevista com equipe financeira e arquitetura.")}`;
}

function buildSourcesForRequirement(
  reqId: string,
  pad: string,
  index: number,
  module: RequirementModuleId,
): RequirementSource[] {
  if (index === 1) {
    return [
      {
        id: "SRC-0042-001",
        requirementId: reqId,
        messageId: "MSG-0042-2",
        excerpt:
          "O banco envia CSV diário por e-mail. O ERP exportamos manualmente em Excel no fim do dia.",
      },
    ];
  }

  if (index === 3) {
    return [
      {
        id: "SRC-0042-003",
        requirementId: reqId,
        messageId: "MSG-0042-3",
        excerpt: "Precisamos bater valor, data e um identificador — CNPJ só quando não há código da transação.",
      },
    ];
  }

  if (index % 4 !== 0) return [];

  const msgIndex = ((index - 1) % 5) + 1;
  return [
    {
      id: `SRC-0042-${pad}`,
      requirementId: reqId,
      messageId: `MSG-0042-${msgIndex}`,
      excerpt: MODULE_SOURCE_HINTS[module],
    },
  ];
}

export function buildRequirementsCatalog0042(): {
  requirements: Requirement[];
  versions: RequirementVersion[];
  sources: RequirementSource[];
} {
  const requirements: Requirement[] = [];
  const versions: RequirementVersion[] = [];
  const sources: RequirementSource[] = [];
  const total = 65;

  for (let i = 1; i <= total; i++) {
    const pad = String(i).padStart(3, "0");
    const manual = MANUAL_SEEDS[i - 1];
    const module = manual?.module ?? MODULES[(i - 1) % MODULES.length];
    const autoTitles = AUTO_TITLES[module];
    const autoTitle = autoTitles[(i - 1) % autoTitles.length];

    const row: SeedRow =
      manual ??
      ({
        code: `RF-${pad}`,
        title: `${autoTitle} (${pad})`,
        summary: `Critério demonstrativo vinculado ao módulo ${module}.`,
        module,
        category:
          i % 7 === 0
            ? "NON_FUNCTIONAL"
            : i % 5 === 0
              ? "BUSINESS_RULE"
              : i % 11 === 0
                ? "INTEGRATION"
                : "FUNCTIONAL",
        status: STATUS_CYCLE[i % STATUS_CYCLE.length],
      } satisfies SeedRow);

    const reqId = `REQ-0042-${pad}`;
    const verId = `RQV-0042-${pad}`;
    const updatedAt = ts(20 + (i % 8), 8 + (i % 10));

    requirements.push({
      id: reqId,
      ideaId: IDEA_ID,
      code: row.code,
      title: row.title,
      summary: row.summary,
      module: row.module,
      category: row.category,
      status: row.status,
      currentVersionId: verId,
      updatedAt,
    });

    const authorUserId = i % 5 === 0 ? "USR-PAULO" : "USR-MARINA";

    versions.push({
      id: verId,
      requirementId: reqId,
      version: i <= 6 ? 2 : 1,
      content: buildStructuredContent(row, i, updatedAt, authorUserId),
      status: row.status,
      createdAt: updatedAt,
      authorUserId,
    });

    sources.push(...buildSourcesForRequirement(reqId, pad, i, row.module));
  }

  return { requirements, versions, sources };
}

export const REQ_0042_003_ID = "REQ-0042-003";