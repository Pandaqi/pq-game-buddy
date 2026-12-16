# Architecture

> For people who work on the code. If you only want to play, [start here](../start/quickstart.md).

Game Buddy is one static app that also builds into one self-contained HTML file. These rules keep it small, offline and easy to extend.

## Invariants

1. **No network by default.** A tool's data is compiled in. The one exception is a tool tagged `data: 'lazy'`: it may fetch its own data file when opened, says so on its screen and home tile, and falls back to a bundled core list. Words is the only one. A tool tagged `data: 'online'` is left out of the single-file build. No fonts, images, analytics or update checks are fetched. A template's `[tree]` block may name a tree URL; the guide fetches that tree only when the player opens it. Bundled, inline and locally imported trees make no request. `#/selftest` stubs `fetch` and `XMLHttpRequest`, counts dictionary files separately, and reports anything else.
2. **Zero third-party runtime dependencies.** Svelte 5 is a build-time compiler. Its emitted runtime is part of the core budget. Parser, storage, ticker, RNG, audio, session and undo are plain TypeScript. The one bundled dependency is the Pandaqi library `@pandaqi/pq-rules-aid` (MIT) for the optional turn guide, compiled into lazy chunks; `bun run build:without-rules-aid` leaves it out.
3. **Core knows no tools.** `src/core/` never imports from `src/tools/`. Tools never import each other. They talk through `ToolContext` and the session.
4. **Svelte only in the view layer.** `.svelte` files and `tool.svelte.ts` entries may use runes. Everything else is framework-free and testable with `bun test`.
5. **Only the active tool is mounted, and only its code is downloaded.** The shell knows each tool's `meta.ts`. `core/tools.generated.ts` turns an id into a dynamic `import()`, and the store awaits it before building a session. A tool is one chunk: its module imports its own view, so logic, view and CSS arrive together. Switching tabs unmounts the previous component and cancels its subscriptions. Secondary pages load through `core/ui/LazyView.svelte`. Everything compiles with `css: 'injected'`. `app.css` holds only tokens and base styles.
6. **One ticker.** No tool calls `setInterval` or `requestAnimationFrame`. They subscribe to `core/ticker.ts`. Time-based tools compute from timestamps, never from a decremented counter.
7. **Budgets are gates.** `bun run build` fails when the first visit (180 KB), one chunk (50 KB) or all deferred chunks (1280 KB) exceed their budget. A tool is one chunk loaded on demand. The single-file build has no ceiling. Never raise a budget without a written reason and arithmetic; the arithmetic sits next to each constant in `scripts/build.ts`.
8. **State is plain JSON.** Tools expose `state()`, `load(state)` and `presetFromState()`. `load()` never throws, ignores unknown fields and fills defaults. Undo stores JSON snapshots and clones with `JSON.parse(JSON.stringify())`.

## Layers

| Layer | Path | Rules |
|-------|------|-------|
| Shell | `src/App.svelte`, `src/main.ts`, `src/ui/` | Router, home, session view, settings, import flow |
| Core services | `src/core/*.ts` | Storage, ticker, RNG, audio, haptics, wake lock, undo, router, session, share, themes, languages |
| Template engine | `src/core/template/` | Tokenizer, diagnostics, preset schema, coercion, serialization, stored tree files |
| Turn guide | `src/core/tree/`, `src/ui/TurnGuide.svelte` | Optional pq-rules-aid overlay; lazy chunks only |
| Runtime store | `src/core/session-store.svelte.ts` | Runes mirror of the session. Creates tool instances and contexts |
| UI primitives | `src/core/ui/*.svelte` | Sheet, stepper, number pad, chips, empty state, confetti |
| Style | `src/core/styles/`, `src/core/ui/icons.ts` | Tokens, base styles, marks |
| Tools | `src/tools/<id>/` | `meta.ts`, `preset.ts`, `logic.ts`, `tool.svelte.ts`, `<Tool>.svelte`, `example.gamebuddy` |

## Style layer

`core/styles/tokens.css` is the only place with a colour, radius or shadow. `base.css` adds the paper and lantern layers, the type scale, fields, focus and print rules. `components.css` holds the repeated primitives (panels, stages, rows, fields, mode switches, tables, folds). `cutouts.css` holds the torn key and tile shapes. `fonts.css` names the `.woff2` faces. `core/ui/icons.ts` holds the shell marks and `core/ui/doodles.ts` the decorative woodland SVG.

A tool gets its family accent through `meta.family` and must not name a colour itself. [Style](./style.md) is the contract. `core/theme.ts` validates a `.gamebuddy-theme` into custom properties. [Theme format](./theme-format.md) lists the keys.

## Languages

`core/i18n.ts` holds the language state and lookup in plain TypeScript. `core/i18n.svelte.ts` is a thin reactive wrapper. That split lets parsers and CLI scripts print words without taking a rune. `core/langs.ts` names the languages and `DEFAULT_LANGUAGE` sets the boot fallback.

Fourteen languages are complete: English, Dutch, German, Spanish, French, Portuguese, Italian, Indonesian, Turkish, Vietnamese, Polish, Japanese, Chinese (Simplified) and Korean. Each ships every shell key and every tool key. `tests/i18n.test.ts` fails on a gap. A language is two chunks: `core/locales/<lang>.ts` for the shell and `core/locales/tool-text-<lang>.generated.ts` for the tools. A tool registers its own English words at module scope, so its text ships in its own chunk. `main.ts` awaits `startLanguage(...)` before mounting.

The lookup reads only the active language. There is no English safety net, because the test fails on a missing key. `fallback` is for text that arrives with data, such as a tool's manifest title. Diagnostics use `translate()` from the plain module.

CJK faces ship beside the app: Japanese (763 KB), Chinese (981 KB) and Korean (1,026 KB), each with a `unicode-range`, so an English screen downloads none and a CJK screen fetches its own file on first paint. They are Noto variable fonts cut by `scripts/fonts-cjk.ts` (`bun run fonts:cjk`, run by hand). See [Style](./style.md) and [Adding a language](./languages.md).

No dictionary is compiled into start-up. The Words dictionaries are JSON files under `dictionaries/`, fetched when a player picks a language. The fourteen core packs in `src/data/words/` are one chunk per language and answer when the fetch cannot happen.

## Tool lifecycle

1. `scripts/gen-manifest.ts` scans `src/tools/*/meta.ts` and writes `manifest.generated.ts` (metadata only), `tools.generated.ts` (one `import()` per tool), `schemas.generated.ts` and `src/data/templates.generated.ts`. Adding a folder is enough. It also reads `@pandaqi/pq-rules-aid` for the optional turn guide ([Turn guide](./turn-guide.md)).
2. Starting a session awaits `loadTool(id)` for each tool it uses. The store creates it with `module.create(ctx, values)`. The tool returns `data`, `state()`, `load()`, `presetFromState()`, `summary()` and optional `commands`.
3. The session view mounts `module.component` with `{ ctx, instance }` inside a `<svelte:boundary>`, so a render error shows a recoverable panel.
4. Every undoable mutation calls `ctx.undo.push(label, key)` first. `key` coalesces rapid taps inside 600 ms.
5. Autosave is debounced by 250 ms. Each tool's state is pulled into `session.instances[].state` before writing.

## Icons and imported images

A mark belongs to its owner. Bundled templates keep `<id>.icon.svg` beside the `.gamebuddy`. Tools keep `icon.ts` in their folder and import it from `meta.ts`. `bun run gen` reads template SVGs into `template-icons.generated.ts`, which only the lazy mark chunk imports.

Images a player uploads live in localStorage as data URLs (`pqgb:v1:template-assets`), keyed by a normalised base name. The resolver checks those first, by `icon:` then by template name, and falls back to the built-in drawing. They render through `<img>`, never inline.

## Storage

`pqgb:v1:settings`, `pqgb:v1:sessions` (index), `pqgb:v1:session:<id>`, `pqgb:v1:recent`, `pqgb:v1:imports`, `pqgb:v1:template-assets`, `pqgb:v1:tree-files`, `pqgb:v1:recent-tools`.

The adapter chain is localStorage → sessionStorage → memory, probed at boot. A banner tells the player when saving is not durable.

## Build

`scripts/build.ts` runs `Bun.build` with code splitting on, in one of three modes:

| Mode | Emits |
|------|-------|
| `spa` (default) | `dist/index.html`, `app.js`, the shared chunk, `app.css`, `fonts/`, `chunks/`, `pq-game-buddy.html`, `templates.json` |
| `site` | The same, plus `dist/<tool>/index.html` for every non-dev tool and `dist/template/<id>/index.html` for every bundled and community template |
| `single` | One `dist/index.html` with JS, CSS and fonts embedded |

`scripts/svelte-compile.ts` is the single Svelte compile for the build, tests and dev server. It produces client output with `css: 'injected'`, and `dev` follows `NODE_ENV`. That is why a screen's styles land in its chunk in development and production alike.

Both the spa and site builds end with a second pass with splitting off, which inlines every dynamic import into the offline copy. A site page is the same shell with `data-tool` or `data-template` on `<body>`, a relative `app.js`, and that page's title and description. Once the app boots, `normalizeUrl()` rewrites the address to the app root with the screen as the hash, so reloading or copying the link lands on a normal route. A hash the visitor arrived with wins.

Every hosted page declares its description, canonical URL, Open Graph tags, a shared 1200 × 630 card and a `twitter:card`, all from `pageHead()` under `https://buddy.pandaqi.com/` (set `PQGB_ORIGIN` for another origin). The front page adds one JSON-LD `WebApplication` block. Every hosted build writes `dist/sitemap.xml`. In `site` mode it lists every tool and template page. `public/robots.txt` names that sitemap, which matters now that the app is the root of its own subdomain: there is no larger site's robots file above it any more.

The hosted build copies `dictionaries/` to `dist/dictionaries/`. The single file and `pq-game-buddy.html` carry `data-offline="1"` instead: the Words loader reads that flag and goes straight to its core chunk.

`Bun.build` reports every output. The build measures the first visit by following static imports from `app.js` and adds `app.css`. Every chunk outside that closure is deferred. Sizes are reported raw and gzipped. `dist/size.json` is read by `bun run size`.

Template data is split the same way: `src/data/templates.generated.ts` holds only the summaries the lists render, and all 86 texts live in four `src/data/template-text/part-<n>.generated.ts` shelves behind `templateText(id)`. A template lands on a shelf by a stable hash of its id, so one chunk holds a quarter of the library. Bundled, Pandaqi and community files are compiled into the same modules. Parsing happens in `bun run gen`, never at start-up.

The optional turn guide adds `src/data/trees.generated.ts`, one text chunk per bundled tree under `src/data/tree-text/` and the package stylesheet string in `src/data/rules-aid-style.generated.ts`. `bun run build:without-rules-aid` swaps `core/tree/available.ts` for a stub, so the overlay, the library chunks and the tree texts stay out of that build. [Turn guide](./turn-guide.md) covers the runtime, the languages and the budget arithmetic.

## Known limits

- Timers cannot run with the screen off or a discarded tab. Timestamps make catch-up correct, not continuous.
- Safari may isolate storage on `file://`. The fallback banner says so.
- Audio needs a gesture: the first pointer event unlocks the context.
- `color-mix()` and `:has()` are avoided to stay inside the Tier A browser floor.
- The full word dictionary is a file of the hosted build. A copied HTML file, a `file://` page, or a first visit without a connection uses the core list.
