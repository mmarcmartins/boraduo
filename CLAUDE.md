# Project Instructions for AI Agents

This file provides instructions and context for AI coding agents working on this project.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:cdcea925 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for durable project facts — not per-tool memory files, which fragment across accounts; keep per-operator preferences in your harness's own memory

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->


## Build & Test

```bash
pnpm install             # Install dependencies
pnpm dev                 # Start Astro dev server
pnpm lint                # Run ESLint + Atomic Design boundary checks
pnpm check:architecture  # Run ESLint Atomic Design boundary enforcement
pnpm build               # Run check:architecture + astro check + astro build
```

## Architecture Overview

Boraduo is an Astro 5 + React 18 TypeScript app using Atomic Design for UI components and Tailwind CSS v4 for styling.

- `src/components/atoms/` — Primitive UI building blocks (barrels in `index.ts`).
- `src/components/molecules/` — Composed atoms with focused interaction (barrels in `index.ts`).
- `src/components/organisms/` — Feature-level sections and interactive React islands (barrels in `index.ts`).
- `src/components/templates/` — Reusable page-level layout shells (barrels in `index.ts`).
- `src/components/index.ts` — Root barrel re-exporting all four layers. Only `atoms/`, `molecules/`, `organisms/`, `templates/`, and `index.ts` may exist directly under `src/components/` (no `design-system/` folder or loose files).
- `src/layouts/` — Astro page shells (`Main.astro`).
- `src/pages/` — Astro route entry points.
- `src/utils/`, `src/i18n/`, `src/hooks/`, `src/hocs/`, `src/types.ts` — Shared utilities, translations, hooks, HOCs, and shared types.

### Import Boundaries (Enforced by `eslint.config.mjs`)

Imports must flow strictly downward (`atoms` -> `molecules` -> `organisms` -> `templates`/`layouts` -> `pages`), checked on `.ts`, `.tsx`, and `.astro` files by `eslint-plugin-boundaries`:

- `atoms`: only `atoms`, `src/utils/**`, `src/i18n/**`, `src/types.ts` (and external packages). Forbids `molecules`, `organisms`, `templates`, `layouts`, `pages`, `hooks`, `hocs`.
- `molecules`: `atoms`, `molecules`, `src/utils/**`, `src/i18n/**`, `src/hooks/**`, `src/types.ts`. Forbids `organisms`, `templates`, `layouts`, `pages`, `hocs`.
- `organisms`: `atoms`, `molecules`, `organisms`, `src/utils/**`, `src/i18n/**`, `src/hooks/**`, `src/hocs/**`, `src/types.ts`. Forbids `templates`, `layouts`, `pages`.
- `templates` & `layouts`: `atoms`, `molecules`, `organisms`, `templates`, `layouts`, `src/styles/**`, shared modules, and `src/components/index.ts`. Forbids `pages`.
- `pages`: any lower layer.
- `src/**/*.stories.*`: may import any layer.

## Conventions & Patterns

- **Tailwind CSS v4 only:** Design tokens live in `src/styles/global.css` (`@theme static`). Zero `.scss` files under `src/` and zero `<style>` tags in `.astro` files.
- **Locked palette tokens:** `bg` (`#221D1D`), `blob` (`#393A3E`), `surface` (`#23262D`), `surface-alt` (`#282828`), `input-bg` (`#252728`), `button-bg` (`#383A3D`), `pink` (`#FF2261`), `pink-dark` (`#AC2147`), `beige` (`#EDCFAA`), `beige-light` (`#FFF2D7`), `gold` (`#FECF8F`), `blue` (`#4CA9FF`), `lime` (`#D0F119`), `white` (`#FFFFFF`), `muted` (`#C4C4C4`), `muted-light` (`#D9D9D9`), `black` (`#000000`).
- **Class composition:** Use `cn()` from `src/utils/cn.ts` (`clsx` + `tailwind-merge`).
- **Verification:** Always run `pnpm check:architecture` and `pnpm build` after component or styling changes.
