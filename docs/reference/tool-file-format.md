# The `.gamebuddy-tool` format

> For people writing a tool file. It needs the block vocabulary, and JavaScript if you use scripts. Players install these in [Settings, explained](../advanced/settings.md).

A `.gamebuddy-tool` file adds one tool to the app: a name, a family, settings a template may pass, and a list of the app's own blocks. It contains no markup and no CSS. A `[script]` section may hold JavaScript, inline or from a `.js` file picked with it. That code runs only from declared entry points and can move numbers or press commands, never draw.

The format reuses the `.gamebuddy` tokenizer: `[section]` headers, `key: value` or `key = value`, `key: |` blocks, whole-line `#` comments, case-insensitive kebab-case keys, line-numbered diagnostics, and unknown keys warn instead of failing.

## Skeleton

```ini
# check-tray.gamebuddy-tool — a d20 check tray for any tabletop game

[tool]
id: check-tray
name: Check tray
blurb: Roll a d20, add a modifier, count how many checks beat the target.
family: randomize
seats: multi
tags: d20, checks

[setting]
sides: number = 20
start-modifier: number = 0
target: number = 12

[block roll]
kind: roll
label: Roll
notation: 1d{sides}

[block modifier]
kind: counter
label: Modifier
start: {start-modifier}
step: 1

[block margin]
kind: readout
label: Margin
formula: roll + modifier - {target}

[block passes]
kind: counter
label: Passes
start: 0
step: 1
min: 0

[block tally]
kind: button
label: Count this check
do: counter passes +1

[block clock]
kind: button
label: Start the timer
do: tool timer start

[block note]
kind: note
text: |
  A margin of 0 or more is a pass. Every roll is undoable, so a miscount is one
  tap away from being fixed.
```

The game that uses it is an ordinary template:

```ini
[game]
name: Skill Check Night
players: 2-5
time: 60m
tags: rpg

[tool check-tray]
sides: 20
target: 15
start-modifier: 3
```

`start-modifier` is a setting of the tool file, so it coerces, validates and reports its line exactly like `duration:` on the timer.

## Grammar

- **Sections** are `[tool]`, `[setting]`, one `[block <id>]` per block and one `[script <id>]` per script. Names are case-insensitive. Block and script ids are kebab-case and unique, because a formula, a `run:` line or a command names them.
- **Comments, quoting, duplicates and multi-line values** behave as in v1. `#` is only a comment on its own line, so `#ffcc00` stays a colour. The last duplicate key wins and warns. Two blocks with one id keep the first and warn.
- **Order is file order.** Blocks draw top to bottom.

### `[tool]` keys

| Key | Meaning |
|-----|---------|
| `id` | required. `[a-z][a-z0-9-]{1,23}`. Must not match a built-in tool id |
| `name` | required. The title on the shelf and in the session header |
| `blurb` | one line for the home tile and the shelf |
| `family` | required. `randomize`, `time`, `track`, `reveal`, `reference` or `flow` |
| `seats` | `multi`, `one` or `none`. How much it reads the session's players |
| `icon` | optional. A bundled mark name, or an image uploaded beside the file |
| `tags` | comma list, for search |

### `[setting]` lines

One line per key: `name: type = default`. The types are the same nine the template schema coerces:

| Type | Written as | Notes |
|------|------------|-------|
| `number` | `health: number = 3` | `min`/`max` in brackets: `number(1..20)` |
| `duration` | `delay: duration = 30s` | `500ms`, `3m`, `1h30m`, `2:30`, bare seconds |
| `boolean` | `sounds: boolean = yes` | yes/no/on/off/true/false/1/0 |
| `enum` | `mode: enum(count, bank) = count` | values in brackets, one is the default |
| `string` | `label: string = Wood` | one line |
| `text` | `intro: text =` then an indented block | multi-line, kept verbatim |
| `list` | `items: list = "one, two", three` | comma list, quotes for commas, `[]` empty |
| `pairs` | `values: pairs = Ada=18, Bo=12` | numbers become numbers |
| `color` | `tint: color = red` | palette name or `#c0392b` |

A block reads a setting with `{name}`, which substitutes the coerced value as text. A placeholder that names nothing warns and substitutes nothing, so a typo shows in the editor rather than at the table.

### `[block <id>]` kinds

| `kind` | Draws | Keys |
|--------|-------|------|
| `counter` | one labelled number with − and + | `label`, `start`, `step`, `min`, `max`, `per-player` |
| `checklist` | ticking items | `label`, `items` |
| `table` | an editable grid with row and column totals | `label`, `rows`, `cols` |
| `field` | one input | `label`, `type` (`text`/`number`/`select`/`note`), `options`, `default` |
| `roll` | a dice or token roll with its result in large type | `label`, `notation`, `faces`, `count` |
| `pick` | choose from a list | `label`, `from`, `count` |
| `readout` | a computed number | `label`, `formula` |
| `button` | one action | `label`, `do`, `run`, `confirm` |
| `note` | static text | `label`, `text` |

A button needs a `do:` verb, a `run:` script, or both. With both, `do:` happens first and the script sees the result.

`per-player` repeats a counter as one row per player. Rows are keyed by the session player's id and drawn from the live list, so adding a player adds a row at its start value, removing one drops its row, and renaming keeps the value. The game menu's sync action prunes seats that have left.

### `formula:`

The evaluator score and custom already use: numbers, `+ - * /`, brackets, `min`, `max`, `sum`, `if`, `abs`, `round`, `floor`, `ceil`, and bare identifiers that are block ids. No `eval`, no property access. A half-typed formula shows a dash and never breaks the screen.

### `do:` verbs

A closed set: `counter <id> +N`, `counter <id> -N`, `counter <id> =N`, `toggle <id>`, `roll <id>`, `pick <id>`, `shuffle <id>`, `reset`, `toast <text>`, `sound <bell|buzzer|tick|gong|drumroll|success>`, and `tool <instance> <command> [arg]`.

The last one is composition: a tool file can press a command on another mounted tool through `ctx.session.instance(id)?.commands?.[command](arg)`, so "start the timer", "next turn" and "deal a card" are one line each. A command that does not exist warns in the editor and does nothing at the table.

### `[script <id>]`

One JavaScript section per entry point. The body runs as a function that receives `gb`:

```ini
[block spend]
kind: button
label: Spend a coin
run: spend

[script spend]
body: |
  if (gb.counter('coins') > 0) {
    gb.add('coins', -1)
    gb.log('Spent a coin')
  }
```

Or keep the code in a file picked with the tool file:

```ini
[script helpers]
file: helpers.js
when: none
```

| Key | Meaning |
|-----|---------|
| `body` | inline JavaScript, multi-line with `\|` |
| `file` | a `.js` name picked with the tool file. Its text becomes the body and is exported inline |
| `when` | `start`, `reset` or `none` (the default) |

A button runs a script with `run: <id>`. Every script is also a command, so a template's `[script]` or another tool can reach it as `do: <instance> <id>`.

Entry points: `start` runs once when a fresh session mounts (a resumed session loads its saved state instead, so it never runs twice). `reset` runs after the pad resets. A button runs its `run:` script. A command call runs the named script.

### The `gb` API

| Call | Does |
|------|------|
| `gb.setting(name)` | the value the template passed, after coercion |
| `gb.players()` | one row per seat, with its counter values |
| `gb.counter(id)`, `gb.add(id, n)`, `gb.set(id, n)` | a counter. `add` is what the ± buttons call |
| `gb.field(id)`, `gb.setField(id, value)` | one field |
| `gb.cell(id, row, col)`, `gb.setCell(id, row, col, value)` | a table cell, one-based |
| `gb.toggle(id)` | tick every item of a checklist, or clear them |
| `gb.roll(id)`, `gb.pick(id)` | roll or draw, and return the result |
| `gb.reset()` | the same reset the button does, reset scripts included |
| `gb.toast(text)`, `gb.log(text)`, `gb.sound(cue)` | the shell's feedback |
| `gb.tool(instance, command, arg?)` | press another mounted tool |
| `gb.helpers` | an object the definition's scripts share |

Everything goes through the action a button would call, so every change is undoable and a counter's `min`/`max` holds. A thrown error becomes a toast and a log line naming the script. It never breaks the render or the next tap. Nothing is asynchronous: a script is one synchronous pass, and timers and animation stay the shell's job.

### Limits

24 blocks, 16 KB of text, 20 settings, 8 scripts, 8 KB per script and 16 KB of script together. The parser compiles each script with `new Function` to catch a syntax error, but never runs it.

## How the app resolves it

1. `resolveTemplate` asks for a schema by id. It checks the compiled map first, then installed tool files. A miss is still `diag.unknown-tool` and an "unavailable" card, so an older build opens a newer template without crashing.
2. `session-store.moduleFor` falls back to a plugin module. Every installed tool shares one compiled chunk, `src/tools/plugin/`, whose `create` reads the definition. Installing ten tools adds no chunk and no import.
3. A `.gamebuddy-tool` in the same drop as its `.gamebuddy` is installed first, so a game and the tool it needs travel together.

Definitions are text in localStorage under `pqgb:v1:tool-files`, keyed by id. Settings lists them, exports one as a file, and removes one. The shelf shows them with a "yours" mark. A session whose definition was removed shows the ordinary unavailable card.

## What it cannot do

- **No markup and no CSS.** The blocks are ours, so a contributed tool cannot break contrast, the 48 px floor, print rules or the focus ring.
- **A script runs as the page, not as a guest.** It gets `gb`, but nothing stops it reaching `window`, `document`, `fetch` or `localStorage`. It cannot draw or style. A throw is contained. There is no sandbox. Install a tool file from someone you trust, and read its `[script]` sections first.
- **No new files or external assets.** `icon:` may name an image uploaded beside the file, stored as a data URL and drawn through `<img>`.
- **No reaching into another tool's state.** Only its documented `commands`.
- **No shadowing.** A tool file may not take a built-in id.

## Compatibility with the v1 freeze

Nothing in `[game]`, `[players]`, `[tool <id> <instance>]`, `[setup]`, `[rules]`, `[notes]`, `[script]` or `[variant]` changes, and `format:` stays `1`. An older build opens a template that needs a tool file and shows the same unavailable card. A tool file is a separate file, not a new section inside a template, so the freeze stays true.

## Cost and gates

- `src/core/tool-file.ts` parses, validates, stores and serialises the file. It adds a small amount to the start-up chunk. `bun run size` is the check.
- `src/tools/plugin/` is one shared chunk for every installed tool, inside the per-chunk ceiling.
- `tests/plugin.test.ts` covers parsing, round-trip, install, inline and file-backed scripts, every entry point, syntax errors, missing files and throws. `bun run lint:templates` lints `example.gamebuddy-tool`. `bun run check` runs both.

## Author checklist

1. Name it, give it a `family` and `seats`, and write one blurb line.
2. Add settings only for what a game would change. Every setting needs a default that works with no `[tool]` block.
3. Keep one dominant action. Two actions mean two tools or a template with two blocks.
4. Check the file in **Settings → Tool files** and the editor. Warnings are typos.
5. Test it in both themes, at 320 px, in table mode and with the keyboard only.
6. If it needs a real algorithm, try a short `[script]` first and go through `gb`. If it needs a view the blocks cannot draw, it belongs in `src/tools/`, not in a tool file.
