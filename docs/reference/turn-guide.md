# Turn guide

> For people who work on the code. What the optional pq-rules-aid integration does, where it lives and how to add a bundled tree.

Game Buddy can show a turn tree next to a session. A template opts in with a `[tree]` block. The session then shows a **Turn guide** button that opens the tree in a full-screen overlay. Templates without `[tree]` show no button and work as before.

The tree comes from [pq-rules-aid](https://rulesaid.pandaqi.com), installed from npm as `@pandaqi/pq-rules-aid` in `dependencies`.

## Template block

```ini
[tree]
src: catan-turn
```

or

```ini
[tree]
text: |
  What do you want to do? @turn
    Roll the dice
    Take one action @act
```

| Key | Meaning |
|-----|---------|
| `src` | a bundled tree id, a URL or path, or the name of a locally stored `.ruletree` file |
| `text` | inline tree text, in outline form by default |
| `format` | `outline` or `headings`; only used with `text` |

- `text` wins when both keys are present.
- An empty `[tree]` block gives a `diag.tree-empty` error.
- An unknown key gives `diag.unknown-tree-key`; an unknown `format` gives `diag.tree-format`. Both are warnings.
- The `text` block strips its own block indent and keeps the rest, so two extra spaces make a child step.
- Parsing lives in `src/core/template/parse.ts`, writing in `serialize.ts`. **Save as template** keeps the block, and the round-trip test covers it.

A bundled id is matched case-insensitively, and a trailing `.ruletree` or `.ruletree.md` is dropped: `src: catan-turn.ruletree` finds the bundled id `catan-turn`. A bundled id wins over a stored file with the same name.

## Where a tree comes from

| `src` value | Resolution |
|-------------|------------|
| Bare id in `bundledTreeIds` | The generated loader for that id, compiled into its own chunk |
| Name of an imported `.ruletree` or `.ruletree.md` file | The device copy, trying `<name>.<lang>` first |
| URL or path | Passed to pq-rules-aid as `src`; the library fetches it and picks language variants such as `my.de.ruletree` |

Local tree files arrive through the normal drop zone or file picker, beside a template or on their own. They are stored in localStorage under `pqgb:v1:tree-files`, like template images: one file at most 400 KB, at most 24 files, 1.5 MB in total. `src/core/template/tree-files.ts` reads and matches them. The stored name is lowercased and has no folder part.

## Languages

- The guide calls `loadMessages(code)` with the active Game Buddy language. All 14 Game Buddy languages have interface strings.
- Every bundled tree carries text in all 14 Game Buddy languages. If a future tree is missing a language, it gets the English text and the `tree.untranslated` note.
- A stored file is matched with language variants in the same way.
- A URL or path tree is fetched by the library, which asks for the localized variant and falls back to the base file.
- Session words (`tree.button`, `tree.title`, `tree.close`, `tree.loading`, `tree.error`, `tree.untranslated`, `diag.tree-*`, `count.trees-*`) live in `src/core/locales/`.

## Runtime and overlay

- `src/core/tree/available.ts` is the bridge. It exports `TREES_ENABLED` and `loadTreePanel()`, which dynamically imports `src/ui/TurnGuide.svelte`.
- `src/ui/SessionView.svelte` shows the `.tree-button` only when `TREES_ENABLED` is true and the parsed template has a tree. The overlay mounts inside the session view.
- `src/ui/TurnGuide.svelte` is a fixed full-screen dialog (`inset: 0`, `z-index: 60`, `data-family="reference"`). It traps focus, closes on Escape or its Close button, restores focus to the button and calls `destroy()`.
- `src/core/tree/engine.ts` injects the package stylesheet once as `<style id="pq-rules-aid-style">`, maps the Game Buddy tokens onto the `--pq-tree-*` variables on the host, calls `loadMessages(code)` and mounts with `mode: 'walk'`, `settings: false`, `toolbar: true`, `theme: 'neutral'`, `height: '100%'`, `locale` and `persist: false`.
- A bundled tree also passes `texts`, so the library holds every compiled language variant.
- `src/core/tree/resolve.ts` picks the source: a bundled id, a bare `.ruletree` file name for a stored copy, or a URL/path for the library to fetch. A URL or path is never replaced by a stored file with the same last segment.
- The engine accepts inline `text`, a bundled tree, a stored file or an `src`. The overlay shows translated loading and error states. Escape closes an open library panel first and only then the overlay.
- The overlay CSS hides the library's **Display settings** toolbar button: the guide uses Game Buddy's tokens, so the library theme panel would have nothing to change.

## Generated files

`scripts/gen-manifest.ts` reads `node_modules/@pandaqi/pq-rules-aid`:

| Source in the package | Generated in Game Buddy |
|-----------------------|-------------------------|
| `templates/*.ruletree`, `*.ruletree.md` | `src/data/trees.generated.ts` (bundled ids and one loader per id) and `src/data/tree-text/<id>.generated.ts` (one chunk per tree) |
| `dist/style.css` | `src/data/rules-aid-style.generated.ts` (one string) |

Each bundled tree text prefers the outline file (`<id>[.<lang>].ruletree`) over the Markdown twin (`<id>[.<lang>].ruletree.md`). A `--langs=<code>` build keeps English plus the asked tree languages in each tree-text chunk, like the core locale registry.

When the package is missing, `bun run gen` logs a warning and writes an empty index. The templates still build; only the guide disappears.

## Build without rules-aid

```sh
bun run build:without-rules-aid
```

`scripts/build.ts` uses a plugin that swaps `src/core/tree/available.ts` for a stub with `TREES_ENABLED = false` and a rejecting `loadTreePanel()`. That build has no `TurnGuide` chunk, no library chunk, no library language chunks and no tree-text chunks. Measured: 81 lazy chunks, 562.0 KB in total, largest 16.4 KB. The normal build has 197 chunks, 1253.3 KB in total, largest 49.3 KB.

## Budgets

The optional library adds lazy chunks only. The first visit stays at 113.5 KB gzipped, inside the 180 KB budget.

- One chunk: 26 KB → 50 KB. The library core chunk is 48.3 KB (49,471 bytes); 1.7 KB is left for a patch release.
- All deferred chunks: 960 KB → 1280 KB. The 14-language tree texts raised the total from 912.9 KB (934,782 bytes) to 1253.3 KB (1,283,340 bytes): 714 new tree translation files across 100 tree chunks add about 339.4 KB, and the voice callout code adds about 1.0 KB to the library core (48.3 → 49.3 KB). 912.9 + 339.4 + 1.0 = 1253.3 KB; measured 1253.3 KB (1,283,340 bytes). The 26.7 KB left is room for a few more tree texts or interface languages. The per-chunk ceiling stayed at 50 KB: the largest chunk is the library core at 49.3 KB (50,440 bytes), 0.7 KB under the ceiling.

The arithmetic sits next to the constants in `scripts/build.ts`.

## Add a bundled tree

1. Put the file in the pq-rules-aid package under `templates/`, named `<id>.ruletree` (or `.ruletree.md`), with optional `<id>.<lang>.ruletree` translations.
2. Release pq-rules-aid, update the dependency in Game Buddy and run `bun install`.
3. Add `src: <id>` to the template's `[tree]` block.
4. Run `bun run gen`, then `bun run check`.

An inline tree needs no package change: add `[tree]` with `text:` to the template.
