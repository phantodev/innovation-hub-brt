# Events LTN — Visão do produto

SaaS de operação de agência de eventos corporativos (MICE): briefing, capa do evento, proposta/orçamento, fornecedores, células operacionais e financeiro.

O frontend em `nexxus-mice-web` é o admin da agência. Não inclui portais de incentivo de vendas, campanhas de pontos ou cadastro de clínicas/hospitais.

## Núcleo

- Evento e pipeline operacional
- Proposta versionada com blocos de serviço e fee da agência
- Cliente, fornecedor, catálogo de serviços
- Estrutura organizacional (grupo → empresa → unidade → célula)
- Tarefas e pagamentos a fornecedor

## Stack

- `pnpm`, Vite, React, HeroUI, Tailwind, TypeScript
- UI em pt-BR (es disponível)
- Auth, Organization Groups, Legal Entities, Agency Users, Business Units e Operational Cells falam com a API Nest. Os demais CRUDs ainda usam mock local até existir o módulo correspondente — ver `AGENTS.md` e `src/config/env.ts`.
