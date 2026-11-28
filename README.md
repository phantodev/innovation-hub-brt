# Backoffice Grupo BRT

Painel administrativo (SPA) para gerenciar o **site institucional do Grupo BRT**: conteúdo CMS, usuários de plataforma, auditoria e monitoramento de erros do sistema.

O foco atual é **layout e experiência de edição** antes da integração completa com o BFF/API Nest.

## Stack

- **pnpm**, Vite (Vite+), React 19, TypeScript
- **HeroUI** + **Tailwind CSS v4**
- **React Router**, **TanStack Query**, **react-hook-form** + **Zod**
- **i18next** (pt-BR padrão, es disponível)

## Requisitos

- [Node.js](https://nodejs.org/) LTS (recomendado 20+)
- [pnpm](https://pnpm.io/) 9+ (o projeto declara `packageManager` no `package.json`)

## Primeiros passos

```bash
# clonar (se ainda não tiver o código local)
git clone https://bitbucket.org/travelhost/new-site-grupobrt-backoffice.git
cd new-site-grupobrt-backoffice

pnpm install
pnpm dev
```

O Vite abre o app em modo desenvolvimento (porta padrão do `vp dev`, em geral `http://localhost:5173`).

### Outros comandos

| Comando | Descrição |
|--------|-----------|
| `pnpm build` | Typecheck + build de produção |
| `pnpm preview` | Preview do build |
| `pnpm test` | Testes unitários (Vitest) |
| `pnpm lint` | Lint do projeto |
| `pnpm test:e2e` | Playwright (quando houver specs em `e2e/`) |

## API vs mock

A fonte da verdade é [`src/config/env.ts`](src/config/env.ts).

Por padrão, **`useMockApi` está ativo** (`VITE_USE_MOCK_API` indefinido ou diferente de `false`). Login, usuários de plataforma, auditoria, erros do sistema e CMS FAQ (mock) funcionam **sem backend**.

Para usar a API Nest/BFF:

1. Defina `VITE_USE_MOCK_API=false` (arquivo `.env` na raiz).
2. Aponte `VITE_API_BASE_URL` para o BFF (padrão: `http://localhost:3001/api/v1`).
3. Suba o serviço de API nesse endereço.

Exemplo `.env`:

```env
VITE_USE_MOCK_API=false
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

## Credenciais mock (login)

Exibidas também na tela de login. Definição em [`src/mocks/auth.mock.ts`](src/mocks/auth.mock.ts).

| Perfil | E-mail | Senha |
|--------|--------|--------|
| Operador de plataforma | `admin@grupobrt.com.br` | `Backoffice123!` |
| Usuário agência | `equipe@grupobrt.com.br` | `Backoffice123!` |

## Estrutura (resumo)

- **Rotas:** [`src/app/router.tsx`](src/app/router.tsx), [`src/app/private-routes.tsx`](src/app/private-routes.tsx)
- **Features:** `src/features/<domínio>/` (lógica, API, componentes)
- **Páginas:** `src/pages/` (camadas finas)
- **Navegação:** `src/config/navigation/`
- **Mocks:** `src/mocks/`

### CMS (em evolução)

Menu **CMS Páginas** com rotas como `/admin/cms/faq`, `/admin/cms/the-group`, etc. A página **Perguntas Frequentes** já possui layout com abas (BRT Operadora / BRT Consolidadora), acordeões e persistência mock.

## Documentação para agentes/IA

Ver [`AGENTS.md`](AGENTS.md) para convenções do repositório.

## Repositório

Bitbucket: [travelhost/new-site-grupobrt-backoffice](https://bitbucket.org/travelhost/new-site-grupobrt-backoffice)
