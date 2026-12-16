# AGENTS.md

Working rules for **pq-game-buddy**: an offline game-night toolkit that builds into one HTML file. Read this page, then follow the links.

## Start here

| Need | Read |
|------|------|
| Invariants, layers, storage, build | [docs/reference/architecture.md](docs/reference/architecture.md) |
| `.gamebuddy` template format (frozen v1) | [docs/reference/template-format.md](docs/reference/template-format.md) |
| Optional turn guide (pq-rules-aid) | [docs/reference/turn-guide.md](docs/reference/turn-guide.md) |
| `.gamebuddy-theme` keys | [docs/reference/theme-format.md](docs/reference/theme-format.md) |
| `.gamebuddy-tool` format | [docs/reference/tool-file-format.md](docs/reference/tool-file-format.md) |
| Add or change a tool | [docs/reference/tool-authoring.md](docs/reference/tool-authoring.md) |
| Add a language | [docs/reference/languages.md](docs/reference/languages.md) |
| Every tool and its settings | [docs/reference/tools.md](docs/reference/tools.md) |
| Using the app, template errors, limits | [docs/start/when-something-breaks.md](docs/start/when-something-breaks.md) |
| Contributing a template | [docs/reference/contributing.md](docs/reference/contributing.md) |
| Tokens, type, marks, motion | [docs/reference/style.md](docs/reference/style.md) |
| Accessibility rules and checks | [docs/reference/accessibility.md](docs/reference/accessibility.md) |
| Data sources and licences | [docs/reference/licensing.md](docs/reference/licensing.md) |
| Word dictionaries | [docs/reference/word-data.md](docs/reference/word-data.md) |
| Versioning, npm, release steps | [docs/reference/releasing.md](docs/reference/releasing.md) |

If code and docs disagree, fix the doc in the same change.

## Commands

```bash
bun install
bun run dev          # dev server with HMR
bun run gen          # regenerate manifest, schemas and template index
bun run check        # stale manifest + tsc + svelte-check + tests + template lint + build
bun run build        # dist/ plus dist/pq-game-buddy.html
bun run build:without-rules-aid  # dist/ without the optional turn guide
bun run build:site   # also one page per tool and template
bun run build:single # only dist/index.html, everything embedded
bun run size         # check dist/size.json against the budgets
bun run audit:layout # headless Chrome, every screen at 320-1280 px
bun run lint:templates
bun run docs:dev     # the docs site with hot reload
bun run docs:build   # the built docs in docs/.vitepress/dist
```

`bun run check` is the gate. Never merge with it red and never raise a budget to make it pass. There are no snapshot tests by design; do not add `--update-snapshots` shortcuts.

The docs are a VitePress site under `docs/`. `.github/workflows/docs.yml` publishes them to GitHub Pages on a push to `main` that touches `docs/`. A docs-only change needs no version bump and starts no release. Every page is written for a player first and a programmer last, so keep the reference material in `docs/reference/`.

## Versioning and releases

Do not bump `version` in your own commit: the release workflow bumps it and runs `bun run gen` so `src/core/version.generated.ts` follows. Semantic versioning:

- **patch:** a fix that adds no surface;
- **minor:** a tool, template, language, screen, file format or setting;
- **major:** a break in the template format, a saved session's shape or a route.

`.github/workflows/release.yml` releases only when you start it by hand: **Actions → Release → Run workflow**, then pick `patch`, `minor` or `major`. A push to `main` publishes nothing. The run bumps the version, builds the three downloads, tags the commit, publishes npm and opens the GitHub Release. pandaqi.com is the owner's step; see [docs/reference/releasing.md](docs/reference/releasing.md).

## Non-negotiables

1. **No network by default.** No fonts, images, CDNs, analytics or background requests. A tool may declare `data: 'lazy'` to fetch its own data file and must keep a bundled fallback; `data: 'online'` tools are left out of the single-file build. Words is the only lazy tool. A template's `[tree]` may name a tree URL, fetched only when the player opens the turn guide. User data arrives by drag-and-drop, file picker or paste. `#/selftest` checks this.
2. **Zero third-party runtime dependencies.** Svelte 5 is a compiler. No CSS framework, router or state library. The one bundled dependency is `@pandaqi/pq-rules-aid` (MIT) for the optional turn guide, and `bun run build:without-rules-aid` builds without it. A new dependency is a design decision, not an implementation detail.
3. **Svelte only in the view layer.** `.svelte` and `tool.svelte.ts` may use runes; parser, schema, storage, ticker, RNG, session and tool logic stay plain TypeScript.
4. **Core knows no tools, tools know no tools.** They talk through `ToolContext` and the session, so any tool folder can be deleted without breaking another.
5. **Budgets are gates.** First visit ≤ 180 KB gzipped, one chunk ≤ 50 KB, all deferred chunks ≤ 1280 KB. A tool is one chunk loaded on demand. The single-file build has no ceiling. Do not raise a budget without a written reason and arithmetic; the arithmetic lives beside each constant in `scripts/build.ts` and in [docs/reference/turn-guide.md](docs/reference/turn-guide.md).
6. **Every change is undoable and saved.** Tool settings go through an action that calls `ctx.undo.push()`; views only bind drafts. `load()` never throws on junk.
7. **Accessibility is not a later pass.** 48 px targets, labels, a keyboard path, no colour-only meaning. Every sound has a visual twin. Read [docs/reference/accessibility.md](docs/reference/accessibility.md).

## Code conventions

- **Prefer files under 500 lines.** Split into `logic.ts`, `tool.svelte.ts` and the view.
- **At most 10 files or folders at one level.** Group by meaning. `src/tools/` is the sanctioned exception: one folder per tool.
- **One folder per tool:** `meta.ts`, `preset.ts`, `logic.ts`, `tool.svelte.ts`, `<Tool>.svelte`, `example.gamebuddy`. `bun run gen` finds it.
- **Never import a tool from the shell.** `src/core/manifest.generated.ts` carries metadata only; `src/core/tools.generated.ts` maps an id to `() => import(...)`. A static import of anything under `src/tools/` moves a screen into the start-up payload.
- **Names:** files kebab-case, types PascalCase, functions and variables camelCase, preset keys and template sections kebab-case. Tool ids match their folder.
- **Tokens only.** A view never writes a hex colour, radius or shadow; use `core/styles/tokens.css`, the family accent and `core/ui/icons.ts`.
- **Comments explain why, not what.** One line of intent at the top of each file.
- **Tests live with their subject:** pure logic in `tests/`, fixtures in `tests/fixtures/`, templates in `scripts/lint-templates.ts`.
- **Copy:** plain, warm, short. Sentence case for buttons. Say what happened, then what to do. No exclamation marks in errors, no jargon.
- **Templates:** rules must be correct and in our own words. Check the setup, the scoring and the win condition against the rulebook, then run `bun run lint:templates`.

## Do not

- Commit secrets, tokens or personal data.
- Add a build step for the player; the single HTML file stays double-clickable.
- Render user or template text with `innerHTML`; use `textContent` and Svelte.
- Use APIs above the Tier A browser floor: no `structuredClone`, `$state.snapshot`, `:has()`, `color-mix()`, container queries.
- Commit `dist/` or `node_modules/`; npm packs a fresh build through `prepack`.
- Push, deploy or publish without being asked.
