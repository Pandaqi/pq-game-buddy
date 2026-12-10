# The tools

> For people who want the full list. If you are new, [Play your first game](../start/quickstart.md) is the better first page.

Every tool works on its own and inside a game. A template can set it up in advance, and you can still change everything from the tool itself.

This page describes what each tool does and the settings it understands. The exact key names for a template are in [Template format](./template-format.md).

## The shelf

| Tool | One line | Best for |
|------|----------|----------|
| Timer | Count down, count up, flip between players, a chess clock, intervals or phases | Any timed round |
| Dice | Any notation, pools, advantage, exploding and success dice, custom faces | RPGs, wargames, push your luck |
| Coin | One flip or a best-of series, fair or weighted | Settling anything |
| Pick | Numbers, lists, teams, seats, in a list, a card, a wheel or a slot | Who goes first |
| Score | Totals, rounds, categories with formulas, or a money ledger | Every scored game |
| Lives | HP, lives or stocks, extra tracks, conditions, elimination | Fighting games, co-op health |
| Counters | A shared bank with transfers, or a plain points counter | Money, tokens, resources |
| Turns | Whose turn, which round, which phase, with an optional clock | Anything with turn order |
| Reveal | Secret roles, anonymous ballots, blind bids | Werewolf, Spyfall, hidden votes |
| Rules | Quick card, setup checklist, glossary, scoring reference, source | Every template |
| Decks | Shuffle, cut, deal, draw, hidden hands | Card games |
| Bag | Blind draws from tiles or tokens, with letter values | Scrabble, Bananagrams |
| Bracket | Single and double elimination, round robin, groups, Swiss | Tournaments |
| Draft | Linear and snake order, a pick clock, auctions | Drafting games |
| Buzzer | Who tapped first, false starts, reaction times | Quiz night |
| Script | Say, wait, reveal, start a timer, optionally aloud | Narrating a round |
| Words | Check a word, filters, anagrams, a rack solver, a Codenames board | Word games |
| Prompts | Party and design prompts, custom packs | Filling a quiet table |
| Custom | Fields, counters, a checklist, a table and formulas | The game no tool covers |
| Splits | Speedrun splits with targets and personal bests | Speedrunning |

The shelf also hides two tools that are not for players. `demo` is a small counter used to prove that a tool folder is picked up automatically, and `plugin` is the shared runtime an installed `.gamebuddy-tool` borrows. Neither is meant to be started on its own.

## Timer

Six modes, and they behave differently enough to be worth naming.

| Mode | What it does |
|------|--------------|
| `countdown` | Counts down from `duration` |
| `up` | Counts up like a stopwatch |
| `flip` | A per-player hourglass, one timer per seat, flipped between turns |
| `chess` | Two clocks, one per player, with `delay` and `increment` |
| `interval` | Fires every `interval`, for `count` rounds |
| `sequence` | Walks through named `phases` in order |

Settings: `duration`, `per-player`, `players`, `layout` (`single`, `grid`, `list`), `warn-at`, `sound` (`none`, `bell`, `buzzer`, `gong`), `haptic` (`none`, `short`, `long`), `increment`, `delay`, `interval`, `count`, `phases`, `start` (`manual`, `auto`).

Time is computed from timestamps, so a screen that went dark does not lose the minutes. The timer announces only at one minute, thirty seconds and zero, never every second.

## Dice

`roll` takes standard notation: `1d6`, `4d6kh3` (keep the highest three), `2d20`, `d%`. `pool` takes a dice pool. `advantage` is `none`, `advantage` or `disadvantage`.

- `success-at` counts dice at or above a number.
- `seed` makes a roll repeatable, which is how a template can promise the same result.
- `macros` stores saved rolls by name.
- `faces` gives a custom die its words or symbols.
- `sets` stores named face sets, written as `combat=Hit|Miss|Crit`.
- `lab-count` sets how many custom dice roll at once.

A result is always numeric text, so it reads aloud and prints in black and white.

## Coin

`coins` rolls one to ten at once. `fairness` is the chance of heads, as a number from 0 to 100, which is how a weighted coin or a loaded die in disguise works. `mode` is `single` or `best`, and `target` sets how many wins a best-of series needs.

## Pick

`source` decides what is being picked: `number`, `list`, `players`, `teams` or `seats`.

- `values` is the list, when the source is a list.
- `count` is how many to pick.
- `replacement` says whether an item can be picked twice.
- `teams` sets how many teams to split into.
- `view` is `list`, `cards`, `wheel` or `slot`. The wheel and the slot are decoration. The winner is always written out.
- `seed` makes the pick repeatable.

## Score

Four modes:

| Mode | Use |
|------|-----|
| `simple` | One total per player |
| `rounds` | A grid of players by rounds |
| `categories` | Named categories, each worth points |
| `ledger` | Money in and out, with a running balance |

Settings: `rounds`, `categories` (as `name=value` pairs), `formula`, `win` (`highest` or `lowest`), `target`, `hidden`, `start`, `step`.

`formula` is a small expression language. Category names become variables, lowercased with spaces turned into hyphens. It supports `+ - * /`, brackets, comparisons and `min`, `max`, `sum`, `if`, `abs`, `round`, `floor`, `ceil`. There is no `eval` and no property access.

`hidden` covers the scores behind the pass-the-phone screen, for games where knowing the score would change how someone plays.

## Lives

`mode` is `shared` (one pool for the table) or `players` (one pool per seat).

- `lives` sets the starting number, `max` the ceiling and `step` how much one tap takes.
- `elimination` removes a player at zero.
- `extras` adds more named tracks, each with its own value.
- `conditions` adds named states that are not numbers.
- `hidden` covers the totals.

Tapping a number lets you type a whole hit at once instead of tapping minus ten times.

## Counters

Two modes, and the difference matters.

- `mode: bank` is a shared pool. `+` moves `step` from the bank into a counter and `−` moves it back. Nothing appears or disappears, so the table can see where every coin is.
- `mode: count` has no pool. `+` adds `step` and `−` takes `down` away, never below zero. `down: 0` means "the same as step", so a plain counter only needs `step`.

`denominations` sets the coin values in a bank. `counters` names them. `hidden` covers the totals.

## Turns

`order` lists the players for a simple rotation. `mode: order` uses that list. `mode: initiative` gives every player a value with − and +, and the highest acts first.

- **Next turn** follows the ranking.
- **New round** clears the initiative values.
- `phases` names the steps inside a turn, like upkeep, action, end.
- `timer` attaches a clock per turn.
- `pass` turns on the pass-the-phone cover.
- `auto-start` starts the clock when the turn changes.
- A template can set starting values with `initiative: Ada=18, Bo=12`.

## Reveal

`mode` is `roles`, `ballot` or `bid`.

- **Roles.** `roles: loyal=fill, minion=fill` deals secret roles. A `fill` role takes every player the fixed cards leave over, split evenly when there are two of them, so one template covers a range of player counts. `descriptions` adds a line of explanation to each role. `auto-hide` covers the screen again after a few seconds.
- **Ballot.** `ballot` and `options` collect an anonymous vote.
- **Bid.** `min-bid` and `max-bid` collect a secret number, for blind bids and auctions.

Every mode uses the same cover. Press and hold to look, let go to hide, and the next player only sees their own.

## Rules

Five parts, any of which can be empty: `quick`, `rules`, `setup`, `glossary`, `scoring`. `source` links to the publisher or a rules page.

`[rules]` and `[setup]` in a template mount this tool automatically, so a game with prose but no explicit `[tool rules]` still has a rules card.

## Decks

Eight decks: `standard`, `euchre`, `skat`, `rummy`, `uno`, `tarot`, `domino` and `custom`.

Shuffle, cut, deal, draw, and hide hands behind the pass-the-phone cover. Hands are dealt to whoever is sitting at the table, so adding a player adds a hand. `players` is only a fallback for a session with no names.

A deal larger than the deck can serve deals until the deck runs out, which is how a whole-pack game like Hearts can ask for seventeen cards at three to six players.

## Bag

A blind draw from tiles or tokens.

- `set` is `scrabble`, `bananagrams`, `generic` or `custom`.
- `values` gives each tile its points, as `letter=points` pairs.
- `draw` is how many tokens come out at once.
- `tray` is `shared` or `per-player`. A per-player tray is private.

The bag is not a random word generator. It is a physical bag with the right number of each letter.

## Bracket

`format` is `single`, `double`, `round-robin`, `groups` or `swiss`.

- `entrants` lists the names. Empty means the session players.
- `best-of` sets the length of a match.
- `seeding` is `order` or `random`.
- `tiebreak` is `diff` (point difference) or `head` (head to head).

Tap a winner to advance them. The bracket prints cleanly on one page.

## Draft

Linear and snake order, a pick clock, and auction mode. Use it when the order of picks matters, not just the result, like a fantasy draft or a board game with a market row.

## Buzzer

Who tapped first, with false starts and reaction times. Each player gets a pad with its key printed on it, and the keys are `A S D F J K L ;`. A false start locks that pad for a moment. The reaction time is shown, so a photo finish has a number.

## Script

A sequence of steps for the evening: `say`, `wait`, `reveal`, `timer`, `do`, `note`.

- `say` shows text, optionally spoken with `voice: yes`.
- `wait` pauses for a duration.
- `reveal` and `timer` press a command on another tool by instance name.
- `do` is the general form and reaches any documented command.
- `note` is a line for the host, not the table.

The text stays on screen whether or not a voice exists on the device.

## Words

Six modes: `check`, `filters`, `anagram`, `rack`, `letters` and `codenames`.

- `level` is `easy`, `medium` or `hard`, and the tiers are cumulative.
- `profile` picks the language.

The full dictionary is fetched the first time you open the tool in a language, in the hosted build. Offline, or in the single file, it falls back to a short core list and says so. Neither list is a tournament dictionary. The checker says "not in this list", never "not a word".

## Prompts

Party prompts, charades and pictionary words, would-you-rather questions, story dice, design constraints and random tables. Custom packs can be added. Nothing is fetched.

## Custom

The escape hatch. Build a tracker from:

- fields,
- counters,
- a checklist,
- a table,
- and a formula.

It is the right tool when a game needs bookkeeping that no other tool describes, and the wrong tool when an existing one already does the job with fewer settings.

## Splits

Speedrun splits with targets, personal bests and gold splits. `Space` starts, splits and stops. `R` resets the attempt. Comparison text carries the sign and the word ahead or behind, so colour is never the only cue.

## Settings shared by many tools

A few keys recur, and they mean the same thing everywhere.

| Key | Means |
|-----|-------|
| `hidden` | Cover the numbers behind the pass-the-phone screen |
| `step` | How much one tap adds or takes |
| `seed` | Make a random result repeatable |
| `players` | A fallback list when the session has no names |
| `source` | A link back to the publisher or rules page |

The full per-tool key list, including the ones a template may pass, is in [Template format](./template-format.md).
