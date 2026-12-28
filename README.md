# Boraduo

BORADUO é um SaaS para encontrar seu próximo parceiro ou parceira de jogos em tempo real.

- **Design (OpenPencil / `.fig`):** [`design/boraduo.fig`](design/boraduo.fig) ([guia das telas](design/README.md))
- **Figma original:** https://www.figma.com/design/bLoEJOQC2caAQ10DHmkGUc/Boraduo?node-id=0-1&p=f&t=JyXGnseI3occdr7N-0

## Stack

- **Framework:** Astro 5 (`output: "server"`, `@astrojs/vercel`) + React 18 + TypeScript
- **Estilização:** Tailwind CSS v4 (`@tailwindcss/vite`) com tokens travados em `src/styles/global.css` e `cn()` (`clsx` + `tailwind-merge`)
- **UI & Documentação:** Storybook 9 (`@storybook/react-vite`, `addon-docs`, `addon-a11y`) organizado por Atomic Design
- **i18n:** `PT-BR` e `EN` com alternância ao vivo (`src/i18n/`)
- **Qualidade:** ESLint 10 (`eslint-plugin-boundaries`, `eslint-plugin-astro`, `typescript-eslint`), `astro check`, e `node --test`

## Pré-requisitos

- Node.js 24+ (usa type-stripping nativo para `node --test`)
- `pnpm`

## Início rápido

```bash
pnpm install
pnpm dev          # Astro SSR em http://localhost:4321
pnpm storybook    # Storybook em http://localhost:6006
```

## Variáveis de ambiente

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `API_URL` | URL base da API de autenticação (`boraduo-server`) para `/auth/*` | — |
| `PUBLIC_AUTH_ADAPTER` | Defina como `dev` para usar o adaptador local de OAuth/sessão (automático em `pnpm dev` quando `API_URL` não está definida) | `dev` em desenvolvimento |

Em modo `dev`, é possível simular estados de sessão (`unauthenticated`, `onboarding_required`, `active`, `suspended`, `suspended_permanent`) via `POST /api/auth/dev-session`:

```bash
curl -i -X POST http://localhost:4321/api/auth/dev-session \
  -H 'content-type: application/json' \
  -d '{"outcome":"suspended"}'
```

## Scripts

```bash
pnpm dev                  # Servidor de desenvolvimento Astro SSR
pnpm build                # check:architecture + astro check + astro build
pnpm preview              # Preview local do build
pnpm lint                 # ESLint + regras de arquitetura e convenções
pnpm check:architecture   # Alias para verificação de fronteiras Atomic Design
pnpm storybook            # Storybook local na porta 6006
pnpm build-storybook      # Build estático do Storybook em storybook-static/
pnpm format               # Prettier em ./src
node --test src/utils/auth/routing.test.ts src/utils/auth/middleware.test.ts
```

## Rotas principais

| Rota | Descrição |
| --- | --- |
| `/` | Home Deslogada (`LoggedOutHome` com OAuth Google/Discord) quando deslogado; Home de busca quando `active`; redireciona `onboarding_required` -> `/onboarding` e `suspended` -> `/suspended` |
| `/auth/error` | Tela de erro/cancelamento de login OAuth (`AuthErrorView`) com retry do último provedor |
| `/suspended` | Tela de conta suspensa (`SuspendedAccountView`) com prazo dinâmico, `suporte@boraduo.com` copiável e logout |
| `/room/[room]` | Sala de chamada |
| `/finished` | Fim de sessão |
| `/api/auth/start` | `GET` — inicia fluxo OAuth (`?provider=google\|discord`) e salva cookie `boraduo_last_provider` |
| `/api/auth/callback` | `GET` — troca código OAuth, define cookie `boraduo_session` e redireciona pelo status da sessão |
| `/api/auth/logout` | `POST` — encerra sessão no backend (se configurado) e limpa cookies de autenticação |
| `/api/auth/dev-session` | `POST` — endpoint exclusivo de desenvolvimento (`404` em produção) para simular sessões |

## Arquitetura e convenções (ESLint)

- **Atomic Design (`src/components/`):** `atoms` -> `molecules` -> `organisms` -> `templates` / `layouts` -> `pages`. Importações só fluem para baixo (`eslint-plugin-boundaries`).
- **Path aliases obrigatórios:** importe camadas via `@atoms/*`, `@molecules/*`, `@organisms/*`, `@templates/*`, `@components/*`, `@layouts/*`, `@utils/*`, `@i18n/*`, `@hooks/*` ou `@/*` (`tsconfig.json` e `.storybook/main.ts`). Importações relativas entre pastas de componentes falham `pnpm lint`.
- **Sem `useEffect` por padrão:** `useEffect` é erro de lint (`no-restricted-syntax`). Derive estado durante o render ou trate efeitos em event handlers; desabilite pontualmente apenas para sincronização com sistemas externos.
- **Helpers em `*.utils.ts`:** funções utilitárias (top-level em minúscula) são proibidas em `src/components/**/*.tsx` e devem ficar em `<Componente>.utils.ts`.
- **Estilos:** zero `.scss` em `src/` e zero `<style>` em `.astro`.
