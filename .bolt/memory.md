# Project memory

## Product intent & audience

- Vite + React project using TanStack tooling; deployed via a platform that builds with `vite build` in a Node 32+ container.
- `vite.config.ts` uses a helper package `@lovable.dev/vite-tanstack-config` (imported in config via `defineConfig`).

## Brand personality & voice

- (Nothing inferred yet.)

## Visual design & UX direction

- (Nothing inferred yet.)

## Decisions, constraints & rationale

- A prior deployment failed with `ERR_MODULE_NOT_FOUND` for `@lovable.dev/vite-tanstack-config` in `vite.config.ts`. Root cause: dependency missing from installed packages at deploy time, not a code error. Resolution path was reinstalling dependencies and verifying `vite build` completes.
- Build environment emits harmless Node WASI `ExperimentalWarning`s — treat as noise, not errors.

## Open questions & assumptions

- Assumption: `@lovable.dev/vite-tanstack-config` is correctly declared in `package.json` (or otherwise available at install time); whether it's a private/registry-hosted package is unconfirmed.
- Deployment platform specifics (hosting target, env config) unknown.