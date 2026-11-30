# Game Buddy

Small tools for game night: timers, dice, scorepads, secret roles, brackets, and 86 game templates. It runs in the browser, works offline, saves on your device, and needs no account.

- **Hosted:** [pandaqi.com/game-buddy](https://pandaqi.com/game-buddy/)
- **Offline:** download [pq-game-buddy.html](https://pandaqi.com/game-buddy/pq-game-buddy.html) and open it. The whole app is in that one file.
- **npm:** `npm install @pandaqi/pq-game-buddy`, then `npx pq-game-buddy` to open the offline file.

## What is in it

| Tool | Use it for |
|------|------------|
| Timer | Countdown, stopwatch, flip timer, chess clock, intervals, phases |
| Dice | Any notation (`4d6kh3`, `2d20`, `d%`), pools, exploding and success dice, saved macros, custom faces |
| Coin | Fair or weighted flips, best-of series |
| Pick | Random numbers, lists, teams or seats; list, card, wheel or slot view |
| Score | Totals, rounds, categories with formulas, or a money ledger |
| Lives | HP, lives or stocks; extra tracks; conditions; elimination |
| Counters | A shared bank with transfers, or a plain points counter |
| Turns | Whose turn, round, phase, optional clock, initiative order |
| Reveal | Secret roles, anonymous ballots, blind bids |
| Rules | Quick card, setup checklist, glossary, scoring reference, source |
| Decks | Standard, Euchre, Skat, Rummy, UNO, tarot, domino or custom; deal and hidden hands |
| Bag | Blind draws from tiles or tokens, with letter values |
| Bracket | Single and double elimination, round robin, groups, Swiss |
| Draft | Linear and snake order, pick clock, auction |
| Buzzer | Who tapped first, false starts, reaction times |
| Script | Say, wait, reveal, start a timer; optional spoken voice |
| Words | Check a word, filters, anagrams, rack solver, Codenames board |
| Prompts | Party and design prompts, custom packs |
| Custom | Build a tracker from fields, counters, a checklist, a table and formulas |
| Splits | Speedrun splits with targets and personal bests |

There is also a **play log** (search, win rates, CSV/JSON export), **display mode** for a second screen, and print styles for score sheets, brackets and rules.

## Templates

86 games are set up already, including: Catan, Ticket to Ride, 7 Wonders, Wingspan, Azul, Splendor, Dominion, Terraforming Mars, Spirit Island, Uno, Coup, Love Letter, Hanabi, Skull, Decrypto, Dixit, poker, chess, Yahtzee, Phase 10, Perudo, Farkle, Darts, Scrabble, Boggle, Bananagrams, Codenames, Just One, Scattergories, Werewolf, Secret Hitler, Avalon, Wavelength, Charades, Monikers, Spyfall, Taboo, Mario Kart night, Smash night, Jackbox night, speedrun practice, D&D 5e, Gloomhaven, Betrayal, and 20 templates for Pandaqi's own games.

Each template carries its own settings, a short rules summary in original words, a setup checklist and a source link. The rules are ours; no rulebook text is copied. Game names are used descriptively, and the project is not affiliated with any publisher.

- [Template gallery](https://pandaqi.com/game-buddy/#/templates)
- [Template catalogue](https://pandaqi.com/game-buddy/templates.json)
- [The `.gamebuddy` format](docs/TEMPLATE-FORMAT.md)

## Languages

English, Nederlands, Deutsch, Español, Français, Português, Italiano, Bahasa Indonesia, Türkçe, Tiếng Việt, Polski, 日本語, 简体中文 and 한국어. Every shell and tool string is translated; each language is loaded only when picked. The Words tool loads a full dictionary for the chosen language on demand and falls back to a short built-in list.

## Offline and privacy

- No account, tracking, ads or analytics.
- No background network requests. The only exception is the Words dictionary, fetched when you open that tool in the hosted build. The single-file build uses its built-in list.
- Templates and play history stay in the browser or in exported files.

## Install from npm

The package contains the built app, so it can be served from a static host or opened directly:

```bash
npm install @pandaqi/pq-game-buddy
npx pq-game-buddy          # opens dist/pq-game-buddy.html
npx pq-game-buddy --path   # prints the file path
```

The same files are in `node_modules/@pandaqi/pq-game-buddy/dist/`. `index.html` is the hosted build; `pq-game-buddy.html` is the single offline file.

## Run the code

Requires [Bun](https://bun.sh) 1.3 or newer.

```bash
bun install
bun run dev          # dev server with HMR
bun run check        # manifest, typecheck, tests, template lint, build
```

| Command | Result |
|---------|--------|
| `bun run build` | `dist/`: hosted app plus `dist/pq-game-buddy.html` |
| `bun run build:site` | Also a page per tool and per template |
| `bun run build:single` | Only `dist/index.html`, with JS, CSS and fonts embedded |
| `bun run build --langs=nl` | A build with one language |
| `bun run gen` | Regenerate the manifest, schemas and template index |
| `bun run size` | Check the size budgets |
| `bun run audit:layout` | Check every screen at 320–1280 px for horizontal scroll |
| `bun run lint:templates` | Check every bundled template |

`bun run check` is the gate used by CI. Version bumps and releases are described in [docs/RELEASING.md](docs/RELEASING.md).

## Documentation

| Read | For |
|------|-----|
| [docs/USER-GUIDE.md](docs/USER-GUIDE.md) | Playing and hosting a game |
| [docs/TEMPLATE-FORMAT.md](docs/TEMPLATE-FORMAT.md) | Writing a `.gamebuddy` template |
| [docs/PLUGIN-FORMAT.md](docs/PLUGIN-FORMAT.md) | Sharing a tool as a `.gamebuddy-tool` file |
| [docs/THEME-FORMAT.md](docs/THEME-FORMAT.md) | Restyling with a `.gamebuddy-theme` file |
| [docs/TOOL-AUTHORING.md](docs/TOOL-AUTHORING.md) | Adding a tool to the repository |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Invariants, layers, storage, build |
| [docs/STYLE.md](docs/STYLE.md) | Tokens, type, marks, motion |
| [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) | What the app promises and how to check it |
| [docs/LICENSES.md](docs/LICENSES.md) | Fonts, marks, word lists and attribution |
| [docs/WORD-DATA.md](docs/WORD-DATA.md) | Word data and dictionaries |
| [docs/LANGUAGES.md](docs/LANGUAGES.md) | Adding a translation |
| [docs/COMMUNITY.md](docs/COMMUNITY.md) | Contributing a template |
| [docs/RELEASING.md](docs/RELEASING.md) | Versions, npm, deployments and checks |
| [AGENTS.md](AGENTS.md) | Working rules for this repository |

## Contributing

Bug reports, template fixes and translations are welcome: open an issue or a pull request. Run `bun run check` first; it is the same gate CI runs. A template submission needs its own prose and a source link; see [docs/COMMUNITY.md](docs/COMMUNITY.md).

Large parts of the core framework were made with AI coding assistants. The project grew out of four tools I had built by hand and is now a mix of both.

## Licence

The code is MIT licensed; see [LICENSE](LICENSE). Templates are fan-made helpers under CC BY-SA 4.0, with original rules summaries and a source link. Fonts and word data have their own notices in [docs/LICENSES.md](docs/LICENSES.md).

Made by [Tiamo](https://pandaqi.com/).
