import type { IdeaModuleStatus } from "@/features/innovation-hub/domain/types";

export type EraldinhoSuggestedModule = {
  name: string;
  description: string;
  status?: IdeaModuleStatus;
};

/** Mesmo conjunto base do mock da API (demo offline). */
export const ERALDINHO_MODULE_DISCOVERY_MOCK: EraldinhoSuggestedModule[] = [
  {
    name: "Cadastro de títulos",
    description:
      "Permite registrar contas a pagar e a receber com valor, vencimento, categoria, centro de custo e anexos. Suporta estados pendente, pago e recebido.",
    status: "IN_DISCOVERY",
  },
  {
    name: "Consultas e filtros",
    description:
      "Lista lançamentos por período, unidade, situação e responsável, com visão consolidada do fluxo financeiro da ideia.",
    status: "IN_DISCOVERY",
  },
  {
    name: "Alertas de vencimento",
    description:
      "Emite notificações configuráveis antes e após vencimentos, destacando compromissos críticos por área.",
    status: "IN_DISCOVERY",
  },
  {
    name: "Conciliação e divergências",
    description:
      "Associa lançamentos a comprovantes, sinaliza inconsistências e registra pendências até resolução.",
    status: "IN_DISCOVERY",
  },
];