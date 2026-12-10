# Adding a tool

> For people adding a tool to the source. It needs TypeScript, Svelte and the repository running locally.

A tool is one self-contained folder in `src/tools/<id>/`. Dropping the folder in is enough: `bun run gen` picks it up and it appears on the home screen.

## Files

```
src/tools/<id>/
├─ meta.ts            # id, title, blurb, seats, icon, tags, data (no Svelte)
├─ icon.ts            # this tool's mark, imported by meta.ts
├─ preset.ts          # preset schema                                (no Svelte)
├─ logic.ts           # pure functions + state/action types          (no Svelte)
├─ tool.svelte.ts     # create(ctx, values) → ToolInstance + actions
├─ <Tool>.svelte      # the view, imported by tool.svelte.ts
├─ example.gamebuddy  # minimal template used by tests and docs
└─ locales/           # en.ts, nl.ts, … (optional)
```

`meta.ts` default-exports an object whose `id` matches the folder name. Its `seats` field says how much the tool cares about the session's players: `multi` seats everyone, `one` works for a single player, `none` never reads them. The shell starts a `multi` tool with two seats, everything else with one, and only unfolds the seat strip for `multi` by default.

`data` defaults to `bundled`. Use `lazy` when a big data set is fetched on demand: the home tile gets an "Extra data" badge, the tool must keep a small bundled fallback, and the single-file build runs on that fallback. Use `online` only for a tool that cannot work without the network: the single-file and offline builds leave it out. A fetch without one of those declarations is a bug.

`tool.svelte.ts` default-exports `{ ...meta, preset, component, create }`, where `component` is the view imported statically from `./<Tool>.svelte`. The shell never imports this file: `src/core/tools.generated.ts` holds one `import()` per tool, so the tool's code, view and styles arrive together, only when a session uses it. Never import a tool from the shell.

## Words and styles

Player-facing text goes through `t()` from `core/i18n.svelte`. A tool keeps its strings in `locales/<lang>.ts` and registers English at module scope with `registerToolStrings('<id>', en)`, so the words travel in the tool's chunk. English is a chunk like any other: a build that leaves it out ships no English words. Logic that prints without a view imports `translate()` from plain `core/i18n.ts`. Write keys as `<name>`. The runtime namespaces them to `<toolId>.<name>`. `title` and `blurb` belong there too, with the manifest as the fallback. `bun run gen` gathers non-English locales into one chunk per language, and `tests/i18n.test.ts` fails on a missing key.

Styles stay in the view's `<style>` block. Views compile with `css: 'injected'`, so the rules travel inside the chunk. Shared look and feel belongs in `core/styles/` or a `core/ui/` primitive, not copied into a tool.

## Contract

```ts
create(ctx: ToolContext, values: PresetValues): ToolInstance<TState> & Actions
component: Component<{ ctx: ToolContext; instance: ToolInstance<TState> }>
```

`create` runs synchronously once the module is imported, so settings are available before the view mounts. A render error is caught by the session view's boundary without touching saved state.

- `data`: a `$state` object the view binds to.
- `state()`: plain JSON clone (`JSON.parse(JSON.stringify(data))`).
- `load(state)`: tolerant. Unknown junk must not throw, missing fields default.
- `presetFromState()`: settings back into template keys.
- `summary()`: plain-text export.
- `results()`: optional final standings, best first (`{ name, score? }[]`). Return `[]` when the tool has no score.
- `commands`: optional named actions for scripts and the overlay.

Route every settings change through an action that pushes undo. A view that writes `data.someSetting = x` escapes undo. Svelte only binds drafts. The action validates, pushes and assigns. When one sheet saves several actions, wrap them in `ctx.undo.batch('label', () => { … })` so one undo restores the sheet.

Persist nothing yourself: the session store saves on its own.

A tool that keeps its own copy of the table takes it from `toolSeats(ctx.session.players(), count)` and shows it through `seatName(record.seat, record.name)`. A seat the app named is blank in storage and said in the active language, so a language switch does not leave one screen behind. Typing a name replaces the pair and clears `seat`. `seatPair(value, index)` reads one saved or preset entry, `seatValues(list)` reads a list, and `seatKey(pair)` is the key for a record (`seat-2` for a generated seat, the typed name otherwise). Key maps and preset keys by `seatKey()`, never by the words on screen.

## Checklist

- [ ] Opens in a usable state with no configuration.
- [ ] One visually dominant action per screen. Everything else quiet.
- [ ] Every setting has a default, a control, a save path and a template key.
- [ ] `ctx.undo.push(label, coalesceKey)` before each state change.
- [ ] Keyboard reachable, visible focus, labels, 48 px targets.
- [ ] No colour-only meaning. Numbers always written out.
- [ ] Reduced motion respected. Every sound has a visual twin.
- [ ] Empty state, error state, help blurb.
- [ ] `example.gamebuddy` parses and round-trips.
- [ ] `bun test` covers the logic, the actions (including undo) and mounts the component.
- [ ] Styles live in the view's `<style>` block.
- [ ] Settings, modes and editor changes go through actions, never direct writes.
- [ ] Hidden information uses `core/ui/PassThePhone.svelte`. A secret is covered by default and never survives a change of holder. Give the cover an `oncancel` (and `onnext` where useful).
- [ ] `results()` returns standings when the tool can decide a winner.
- [ ] No `setInterval`/`requestAnimationFrame`. Use `ctx.clock`.
- [ ] No `fetch` unless `meta.data` is `lazy` or `online`. A `lazy` tool keeps a fallback.
- [ ] Under 24 KB gzipped as one chunk.
- [ ] No visible English left in the markup.
- [ ] `bun run gen && bun run check` passes, including `tests/tool-contract.test.ts`.

## Conformance test

`tests/tool-contract.test.ts` loads every tool from the manifest, builds it with a fake context and default settings, and checks the metadata vocabulary, JSON state round trip, tolerant `load`, `summary`, commands, `results` shape, preset keys and the example template. Add a folder and the test covers it automatically. Keep the file when you fork the framework.

## Rules of thumb

- If a tool does not clearly belong to randomize / time / track / reveal / reference / flow, it is probably two tools or a view of an existing one.
- Prefer composition. A template can load `timer + score + reveal + rules`.
- When two readings of a spec exist, implement the one with fewer settings, fewer files and fewer pixels.
