import type { IdeaModule } from "@/features/innovation-hub/domain/types";

const ts = (day: number, h = 10) =>
  `2026-11-${String(day).padStart(2, "0")}T${String(h).padStart(2, "0")}:00:00`;

/** Módulos da ideia IDE-0042 — slugs alinhados a `REQUIREMENT_MODULE_IDS`. */
export const DEMO_IDEA_MODULES: IdeaModule[] = [
  {
    id: "MOD-0042-importacao",
    ideaId: "IDE-0042",
    moduleId: "importacao",
    name: "Importação",
    description:
      "Fluxo de carga e validação de arquivos financeiros enviados pelos bancos, incluindo leitura de layouts CNAB, checagem de totais e tratamento de rejeições com retorno ao operador.",
    status: "VALIDATED",
    updatedAt: ts(20, 14),
  },
  {
    id: "MOD-0042-conciliacao",
    ideaId: "IDE-0042",
    moduleId: "conciliacao",
    name: "Conciliação",
    description:
      "Motor de conciliação automática entre extratos, pedidos e títulos em aberto, com regras configuráveis por carteira e painel de exceções para analistas.",
    status: "IN_SCOPE",
    updatedAt: ts(21, 11),
  },
  {
    id: "MOD-0042-painel",
    ideaId: "IDE-0042",
    moduleId: "painel",
    name: "Painel e relatórios",
    description:
      "Visão gerencial com indicadores de volume importado, taxa de conciliação e SLA de tratamento, exportável em PDF e planilha para áreas de negócio.",
    status: "IN_DISCOVERY",
    updatedAt: ts(22, 9),
  },
  {
    id: "MOD-0042-integracao",
    ideaId: "IDE-0042",
    moduleId: "integracao",
    name: "Integrações",
    description:
      "Conectores com ERP corporativo e webhooks para notificar status de importação; filas assíncronas e idempotência nas requisições de retorno.",
    status: "IN_SCOPE",
    updatedAt: ts(19, 16),
  },
  {
    id: "MOD-0042-seguranca",
    ideaId: "IDE-0042",
    moduleId: "seguranca",
    name: "Segurança e auditoria",
    description:
      "Controle de acesso por papel, trilha de auditoria em alterações de regras e mascaramento de dados sensíveis nos relatórios compartilhados.",
    status: "ON_HOLD",
    updatedAt: ts(18, 15),
  },
];