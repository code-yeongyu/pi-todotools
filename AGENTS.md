# Repository Conventions

Conventions for human contributors and AI agents working on this repository.

## Style

- Terse technical prose. No emojis in commits, issues, PR comments, or code.
- TypeScript strict mode. No `any`, no `unknown` casts where avoidable, no `@ts-ignore`, no `@ts-expect-error`, no enums.
- ESM modules with `.js` suffix in import paths.
- Tabs for indentation. Double quotes for strings.
- Tests use vitest with `#given .. #when .. #then` descriptions or plain `// given / // when / // then` body comments.

## Commands

- `bun install` — install dependencies (primary dev toolchain, Bun 1.4.4).
- `bun run test` — run vitest once.
- `bun run typecheck` — strict TypeScript check.
- `bun run check` — type check + biome.
- `npm ci && npm test` — npm consumer smoke (extension hosts install with npm).
- `npm pack --dry-run` — release package smoke test.
- `pi -e ./src/index.ts` — load the extension into a local pi session for manual smoke testing.

## Constraints

- No Bun APIs. Runtime is Node only. Bun is the install/test toolchain, not a runtime dependency.
- No dependency on pi-coding-agent internal modules outside the documented public extension API in `@earendil-works/pi-coding-agent`.
- Keep the `todo` tool name and the `sanepi.todo-state` custom entry key stable; existing session history reconstructs todo state from `todo` and legacy `todowrite` tool results.
- Keep legacy flat `sanepi.todo-state` payloads (the `todos` array with `priority` fields and `cancelled` statuses) readable for compatibility with sessions created before 0.2.0.

## Don'ts

- No `git add -A` or `git add .`. Stage only the files you changed.
- No `git commit --no-verify`. No force pushes. No history rewriting on shared branches.
- Do not couple this package back to senpi-mono internal paths.

## Release runners

Keep ordinary CI, pull requests, forks and issue events on free GitHub-hosted runners. Release preparation also runs on GitHub until an InstaBox probe succeeds. Keep credentials and signing on GitHub. Upload only verified tarballs without checking out or building source. Use manual dispatch with dry run enabled to rehearse offline.
