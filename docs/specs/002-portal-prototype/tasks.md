# Innovation Hub — Portal corporativo (protótipo)

Checklist alinhado à spec §32.

## Fundação (infraestrutura)

- [x] `innovation-paths.ts` com rotas colaborador e admin
- [x] Domínio (`domain/types.ts`, `domain/status.ts`)
- [x] Seed demonstrativo + IDE-0042 completo
- [x] `demo-store` (sessionStorage `ih-demo-v1`)
- [x] Fachadas de serviço
- [x] Perfil demo COLLABORATOR | ADMIN
- [x] Navegação por perfil + rotas privadas
- [x] `AUTH_HOME` → `/dashboard`
- [x] Componentes shared (PageHeader, StatCard, EmptyState, DemoBanner)
- [x] Dashboard wired ao `ideaService`

## Etapa A — Portal do colaborador

- [x] Minhas ideias (`/dashboard/ideas`)
- [x] Cadastro de ideia (`/dashboard/ideas/new`)
- [x] Detalhes da ideia (`/dashboard/ideas/:ideaId`)

## Etapa B — Discovery workspace

- [x] Entrevista (`/dashboard/ideas/:ideaId/interview`)
- [x] Documentação viva / requisitos
- [x] Central de pendências (`/dashboard/pending`)

## Etapa C — Acompanhamento

- [x] Meus projetos
- [x] Detalhes do projeto
- [x] Notificações

## Etapa D — Administração

- [x] Dashboard admin (`/admin/dashboard` — substituir redirect legado)
- [x] Central de demandas
- [x] Análise administrativa
- [x] Visualizador de SPECS
- [x] Central de aprovações
- [x] Departamentos
- [x] Usuários e permissões

## Etapa E — Validação

- [ ] Navegação ponta a ponta
- [ ] Consistência dos dados demo
- [ ] Transições de estado
- [ ] Responsividade e temas
- [ ] `pnpm test`, lint, build