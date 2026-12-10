# Game Buddy

**Small tools for game night: timers, dice, scorepads, secret roles, brackets, and 86 game templates.**

It runs in the browser. Works offline, saves on your device, and needs no account.

- **Hosted:** [buddy.pandaqi.com](https://buddy.pandaqi.com/)
- **Offline:** download [pq-game-buddy.html](https://buddy.pandaqi.com/pq-game-buddy.html) and open it. The whole app is in that one file.
- **npm:** `npm install @pandaqi/pq-game-buddy`, then `npx pq-game-buddy` to open the offline file.

## What is in it

| Tool | Use it for |
|------|------------|
| Timer | Countdown, stopwatch, flip timer, chess clock, intervals, phases |
| Dice | Any notation (`4d6kh3`, `2d20`, `d%`), pools, exploding and success dice, saved macros, custom faces |
| Coin | Fair or weighted flips, best-of series |
| Pick | Random numbers, lists, teams or seats. List, card, wheel or slot view |
| Score | Totals, rounds, categories with formulas, or a money ledger |
| Lives | HP, lives or stocks, extra tracks, conditions, elimination |
| Counters | A shared bank with transfers, or a plain points counter |
| Turns | Whose turn, round, phase, optional clock, initiative order |
| Reveal | Secret roles, anonymous ballots, blind bids |
| Rules | Quick card, setup checklist, glossary, scoring reference, source |
| Decks | Standard, Euchre, Skat, Rummy, UNO, tarot, domino or custom. Deal and hidden hands |
| Bag | Blind draws from tiles or tokens, with letter values |
| Bracket | Single and double elimination, round robin, groups, Swiss |
| Draft | Linear and snake order, pick clock, auction |
| Buzzer | Who tapped first, false starts, reaction times |
| Script | Say, wait, reveal, start a timer. Optional spoken voice |
| Words | Check a word, filters, anagrams, rack solver, Codenames board |
| Prompts | Party and design prompts, custom packs |
| Custom | Build a tracker from fields, counters, a checklist, a table and formulas |
| Splits | Speedrun splits with targets and personal bests |

There is also a **play log** (search, win rates, CSV/JSON export), **display mode** for a second screen, and print styles for score sheets, brackets and rules.

## Templates

86 games are set up already.

> INCLUDING: Catan, Ticket to Ride, 7 Wonders, Wingspan, Azul, Splendor, Dominion, Terraforming Mars, Spirit Island, Uno, Coup, Love Letter, Hanabi, Skull, Decrypto, Dixit, poker, chess, Yahtzee, Phase 10, Perudo, Farkle, Darts, Scrabble, Boggle, Bananagrams, Codenames, Just One, Scattergories, Werewolf, Secret Hitler, Avalon, Wavelength, Charades, Monikers, Spyfall, Taboo, Mario Kart night, Smash night, Jackbox night, speedrun practice, D&D 5e, Gloomhaven, Betrayal, and 20 templates for Pandaqi's own games.

Each template carries its own settings, a short rules summary in original words, a setup checklist and a source link.

- [Template gallery](https://buddy.pandaqi.com/#/templates)
- [Template catalogue](https://buddy.pandaqi.com/templates.json)
- [The `.gamebuddy` format](docs/reference/template-format.md)

> Game names are used descriptively, and the project is not affiliated with any publisher.

## Languages

Every shell and tool string is translated. Each language is loaded only when picked. The Words tool loads a full dictionary for the chosen language on demand and falls back to a short built-in list.

> INCLUDED: English, Nederlands, Deutsch, Español, Français, Português, Italiano, Bahasa Indonesia, Türkçe, Tiếng Việt, Polski, 日本語, 简体中文 and 한국어. 

## Offline and privacy

- No account, tracking, ads or analytics.
- No background network requests. The only exception is the Words dictionary, fetched when you open that tool in the hosted build. The single-file build uses its built-in list.
- Templates and play history stay in the browser or in exported files.

## Install from npm

The package contains the built app. It can be served from a static host or opened directly:

```bash
npm install @pandaqi/pq-game-buddy
npx pq-game-buddy          # opens dist/pq-game-buddy.html
npx pq-game-buddy --path   # prints the file path
```

The same files are in `node_modules/@pandaqi/pq-game-buddy/dist/`. 

* `index.html` is the hosted build
* `pq-game-buddy.html` is the single offline file.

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
| `bun run docs:dev` | The docs site with hot reload |
| `bun run docs:build` | The built docs in `docs/.vitepress/dist` |

`bun run check` is the gate used by CI. 

Version bumps and releases are described in [Releasing](docs/reference/releasing.md).

## Documentation

The docs are a VitePress site of their own, deployed to GitHub Pages by `.github/workflows/docs.yml`. They start at the level of someone who has never used the app.

| Read | For |
|------|-----|
| [Play your first game](docs/start/quickstart.md) | Opening the app and playing, no jargon |
| [Find the right game](docs/start/pick-a-game.md) | Choosing a template for your group |
| [A game from start to finish](docs/start/first-session.md) | Every button in a running game |
| [Without internet](docs/start/offline.md) | The single file and offline installs |
| [Make your own template](docs/advanced/make-a-template.md) | Writing a `.gamebuddy` file by hand |
| [Share and import](docs/advanced/share-and-import.md) | Links, QR codes, files and tool files |
| [The tools](docs/reference/tools.md) | Every tool and its settings |
| [Template format](docs/reference/template-format.md) | The frozen v1 grammar |
| [Tool file format](docs/reference/tool-file-format.md) | `.gamebuddy-tool` files |
| [Theme format](docs/reference/theme-format.md) | `.gamebuddy-theme` keys |
| [Architecture](docs/reference/architecture.md) | Invariants, layers, storage, build |
| [Adding a tool](docs/reference/tool-authoring.md) | A new folder in `src/tools/` |
| [Style](docs/reference/style.md) | Tokens, type, marks, motion |
| [Accessibility](docs/reference/accessibility.md) | What the app promises and how to check it |
| [Adding a language](docs/reference/languages.md) | A new translation |
| [Word data](docs/reference/word-data.md) | Dictionaries and their sources |
| [Licensing](docs/reference/licensing.md) | Fonts, marks, word lists and attribution |
| [Contributing](docs/reference/contributing.md) | Sending a template or a fix |
| [Releasing](docs/reference/releasing.md) | Versions, npm, deployments and checks |
| [AGENTS.md](AGENTS.md) | Working rules for this repository |

## Contributing

Bug reports, template fixes and translations are welcome: open an issue or a pull request. 

* Run `bun run check` first. (It is the same gate CI runs.) 
* A template submission needs its own prose and a source link. 

See [Contributing](docs/reference/contributing.md).

Large parts of the core framework were made with AI coding assistants. The project grew out of four tools I had built by hand and is now a mix of both.

## Licence

* The code is MIT licensed (see [LICENSE](LICENSE)). 
* Templates are fan-made helpers under CC BY-SA 4.0, with original rules summaries and a source link. 
* Fonts and word data have their own notices in [Licensing](docs/reference/licensing.md).
* Made by [Tiamo Pastoor / Pandaqi](https://pandaqi.com/).
