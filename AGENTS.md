# Backoffice BRT — Agent instructions

SPA mínimo: login (mock) e dashboard vazio após autenticação.

## HTTP vs mock

SoT is `src/config/env.ts`, not `.env` comments.

- Por padrão, `useMockApi` fica **true** (login e sessão).
- Para religar a API Nest: `VITE_USE_MOCK_API=false` e subir o BFF em `VITE_API_BASE_URL` (default `http://localhost:3001/api/v1`).
- Credenciais mock: ver `src/mocks/auth.mock.ts` e o aviso na tela de login.

## Layout

- Routes: `src/app/router.tsx` e `src/app/private-routes.tsx`.
- Auth: `src/features/auth/`. Páginas em `src/pages/`.

## Tests

- Unit: `pnpm test`.