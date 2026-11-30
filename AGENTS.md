# AGENTS.md

Working rules for **pq-game-buddy**: an offline game-night toolkit that builds into one HTML file. Read this page, then follow the links.

## Start here

| Need | Read |
|------|------|
| Invariants, layers, storage, build | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| `.gamebuddy` template format (frozen v1) | [docs/TEMPLATE-FORMAT.md](docs/TEMPLATE-FORMAT.md) |
| `.gamebuddy-theme` keys | [docs/THEME-FORMAT.md](docs/THEME-FORMAT.md) |
| `.gamebuddy-tool` format | [docs/PLUGIN-FORMAT.md](docs/PLUGIN-FORMAT.md) |
| Add or change a tool | [docs/TOOL-AUTHORING.md](docs/TOOL-AUTHORING.md) |
| Add a language | [docs/LANGUAGES.md](docs/LANGUAGES.md) |
| Using the app, template errors, limits | [docs/USER-GUIDE.md](docs/USER-GUIDE.md) |
| Contributing a template | [docs/COMMUNITY.md](docs/COMMUNITY.md) |
| Tokens, type, marks, motion | [docs/STYLE.md](docs/STYLE.md) |
| Accessibility rules and checks | [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) |
| Data sources and licences | [docs/LICENSES.md](docs/LICENSES.md) |
| Word dictionaries | [docs/WORD-DATA.md](docs/WORD-DATA.md) |
| Versioning, npm, release steps | [docs/RELEASING.md](docs/RELEASING.md) |

If code and docs disagree, fix the doc in the same change.

## Commands

```bash
bun install
bun run dev          # dev server with HMR
bun run gen          # regenerate manifest, schemas and template index
bun run check        # stale manifest + tsc + svelte-check + tests + template lint + build
bun run build        # dist/ plus dist/pq-game-buddy.html
bun run build:site   # also one page per tool and template
bun run build:single # only dist/index.html, everything embedded
bun run size         # check dist/size.json against the budgets
bun run audit:layout # headless Chrome, every screen at 320-1280 px
bun run lint:templates
```

`bun run check` is the gate. Never merge with it red and never raise a budget to make it pass. There are no snapshot tests by design; do not add `--update-snapshots` shortcuts.

## Versioning and releases

Bump `version` in `package.json` in the same commit as the work, then run `bun run gen` so `src/core/version.generated.ts` follows. Semantic versioning:

- **patch:** a fix that adds no surface;
- **minor:** a tool, template, language, screen, file format or setting;
- **major:** a break in the template format, a saved session's shape or a route.

`.github/workflows/release.yml` runs `bun run check` on every push to `main` that changes something other than prose, then cuts a GitHub Release and publishes npm if the version is new. A change without a bump is not released. pandaqi.com is the owner's step; see [docs/RELEASING.md](docs/RELEASING.md).

## Non-negotiables

1. **No network by default.** No fonts, images, CDNs, analytics or background requests. A tool may declare `data: 'lazy'` to fetch its own data file and must keep a bundled fallback; `data: 'online'` tools are left out of the single-file build. Words is the only lazy tool. User data arrives by drag-and-drop, file picker or paste. `#/selftest` checks this.
2. **Zero runtime dependencies.** Svelte 5 is a compiler. No CSS framework, router or state library. A new dependency is a design decision, not an implementation detail.
3. **Svelte only in the view layer.** `.svelte` and `tool.svelte.ts` may use runes; parser, schema, storage, ticker, RNG, session and tool logic stay plain TypeScript.
4. **Core knows no tools, tools know no tools.** They talk through `ToolContext` and the session, so any tool folder can be deleted without breaking another.
5. **Budgets are gates.** First visit ≤ 150 KB gzipped, core ≤ 45 KB, one chunk ≤ 24 KB, all deferred chunks ≤ 250 KB. A tool is one chunk loaded on demand. The single-file build has no ceiling. Do not raise a budget without a written reason and arithmetic.
6. **Every change is undoable and saved.** Tool settings go through an action that calls `ctx.undo.push()`; views only bind drafts. `load()` never throws on junk.
7. **Accessibility is not a later pass.** 48 px targets, labels, a keyboard path, no colour-only meaning. Every sound has a visual twin. Read [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).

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
