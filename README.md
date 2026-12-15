<p align="center">
  <img src="docs/public/icon.png" alt="The Game Buddy icon" width="96" height="96">
</p>

# Game Buddy

**Small tools for game night: timers, dice, scorepads, secret roles, brackets, and 86 game templates.**

It runs in the browser. Works offline, saves on your device, and needs no account.

- **Hosted:** [buddy.pandaqi.com](https://buddy.pandaqi.com/)
- **Offline:** download [pq-game-buddy.html](https://github.com/Pandaqi/pq-game-buddy/releases/latest/download/pq-game-buddy.html) and open it. The whole app is in that one file.
- **Docs:** [pandaqi.github.io/pq-game-buddy](https://pandaqi.github.io/pq-game-buddy/)
- **npm:** `npm install @pandaqi/pq-game-buddy`, then `npx pq-game-buddy` to open the offline file.

[![npm version](https://img.shields.io/npm/v/@pandaqi/pq-game-buddy?label=npm&color=blue)](https://www.npmjs.com/package/@pandaqi/pq-game-buddy)
[![tools](https://img.shields.io/badge/tools-20-success)](https://pandaqi.github.io/pq-game-buddy/reference/tools)
[![templates](https://img.shields.io/badge/templates-86-success)](https://pandaqi.github.io/pq-game-buddy/start/pick-a-game)
[![languages](https://img.shields.io/badge/languages-14-informational)](https://pandaqi.github.io/pq-game-buddy/reference/languages)
[![runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-1%20bundled-success)](https://pandaqi.github.io/pq-game-buddy/reference/architecture)
[![licence](https://img.shields.io/badge/licence-MIT-blue)](https://pandaqi.github.io/pq-game-buddy/reference/licensing)

![The Game Buddy home screen: a painted game room behind "Game night, sorted." and the tool shelf](docs/screenshots/home.webp)

## What is in it

| Tool | Use it for |
|------|------------|
| ⏱️ Timer | Countdown, stopwatch, flip timer, chess clock, intervals, phases |
| 🎲 Dice | Any notation (`4d6kh3`, `2d20`, `d%`), pools, exploding and success dice, saved macros, custom faces |
| 🪙 Coin | Fair or weighted flips, best-of series |
| 🎯 Pick | Random numbers, lists, teams or seats. List, card, wheel or slot view |
| ✍️ Score | Totals, rounds, categories with formulas, or a money ledger |
| ❤️ Lives | HP, lives or stocks, extra tracks, conditions, elimination |
| 🔢 Counters | A shared bank with transfers, or a plain points counter |
| 🔄 Turns | Whose turn, round, phase, optional clock, initiative order |
| 🕵️ Reveal | Secret roles, anonymous ballots, blind bids |
| 📜 Rules | Quick card, setup checklist, glossary, scoring reference, source |
| 🃏 Decks | Standard, Euchre, Skat, Rummy, UNO, tarot, domino or custom. Deal and hidden hands |
| 🎒 Bag | Blind draws from tiles or tokens, with letter values |
| 🏆 Bracket | Single and double elimination, round robin, groups, Swiss |
| 📋 Draft | Linear and snake order, pick clock, auction |
| 🔔 Buzzer | Who tapped first, false starts, reaction times |
| 🎬 Script | Say, wait, reveal, start a timer. Optional spoken voice |
| 🔤 Words | Check a word, filters, anagrams, rack solver, Codenames board |
| 💡 Prompts | Party and design prompts, custom packs |
| 🧩 Custom | Build a tracker from fields, counters, a checklist, a table and formulas |
| ⏲️ Splits | Speedrun splits with targets and personal bests |

There is also a **play log** (search, win rates, CSV/JSON export), **display mode** for a second screen, and print styles for score sheets, brackets and rules.

![The dice tool: a 4d6kh3 roll of 11, the kept dice, and one-tap macros](docs/screenshots/dice.webp)

## Templates

86 games are set up already.

> 🎲 INCLUDING: Catan, Ticket to Ride, 7 Wonders, Wingspan, Azul, Splendor, Dominion, Terraforming Mars, Spirit Island, Uno, Coup, Love Letter, Hanabi, Skull, Decrypto, Dixit, poker, chess, Yahtzee, Phase 10, Perudo, Farkle, Darts, Scrabble, Boggle, Bananagrams, Codenames, Just One, Scattergories, Werewolf, Secret Hitler, Avalon, Wavelength, Charades, Monikers, Spyfall, Taboo, Mario Kart night, Smash night, Jackbox night, speedrun practice, D&D 5e, Gloomhaven, Betrayal, and 20 templates for Pandaqi's own games.

Each template carries its own settings, a short rules summary in original words, a setup checklist and a source link. Bundled templates also connect a **turn guide**: a [pq-rules-aid](https://rulesaid.pandaqi.com) tree that opens in a full-screen overlay, one step at a time. Its interface follows all fourteen Game Buddy languages; the bundled tree texts are translated in seven (English, Dutch, German, Spanish, French, Italian and Portuguese), and the other languages show the English tree with a note.

![The template gallery: search, the Pandaqi, Favourites and Recent filters, and cards for 7 Wonders and Azul](docs/screenshots/gallery.webp)

- [Template gallery](https://buddy.pandaqi.com/#/templates)
- [Template catalogue](https://buddy.pandaqi.com/templates.json)
- [The `.gamebuddy` format](https://pandaqi.github.io/pq-game-buddy/reference/template-format)

> Game names are used descriptively, and the project is not affiliated with any publisher.

## Languages

Every shell and tool string is translated. Each language is loaded only when picked. The Words tool loads a full dictionary for the chosen language on demand and falls back to a short built-in list.

> 🌍 INCLUDED: English, Nederlands, Deutsch, Español, Français, Português, Italiano, Bahasa Indonesia, Türkçe, Tiếng Việt, Polski, 日本語, 简体中文 and 한국어.

## Offline and privacy

- No account, tracking, ads or analytics.
- No background network requests. The only exceptions are the Words dictionary, fetched when you open that tool in the hosted build, and a turn guide whose template names a tree URL, fetched when you open the guide. Bundled, inline and locally imported trees need no connection, and the single-file build uses its built-in word list.
- Templates and play history stay in the browser or in exported files.

![The Reveal tool: a pass-the-phone screen that keeps the next role hidden until tapped](docs/screenshots/reveal.webp)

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
bun install          # also fetches @pandaqi/pq-rules-aid for the turn guide
bun run dev          # dev server with HMR
bun run check        # manifest, typecheck, tests, template lint, build
```

| Command | Result |
|---------|--------|
| `bun run build` | `dist/`: hosted app plus `dist/pq-game-buddy.html` |
| `bun run build:without-rules-aid` | The same, with no turn guide and no pq-rules-aid chunks |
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

Version bumps and releases are described in [Releasing](https://pandaqi.github.io/pq-game-buddy/reference/releasing).

![The timer tool: a 4:45 countdown, add and subtract keys, presets and an undo bar](docs/screenshots/timer.webp)

## Documentation

The docs are a VitePress site of their own, deployed to GitHub Pages by `.github/workflows/docs.yml`. They start at the level of someone who has never used the app.

| Read | For |
|------|-----|
| [Play your first game](https://pandaqi.github.io/pq-game-buddy/start/quickstart) | Opening the app and playing, no jargon |
| [Find the right game](https://pandaqi.github.io/pq-game-buddy/start/pick-a-game) | Choosing a template for your group |
| [A game from start to finish](https://pandaqi.github.io/pq-game-buddy/start/first-session) | Every button in a running game |
| [Without internet](https://pandaqi.github.io/pq-game-buddy/start/offline) | The single file and offline installs |
| [Make your own template](https://pandaqi.github.io/pq-game-buddy/advanced/make-a-template) | Writing a `.gamebuddy` file by hand |
| [Share and import](https://pandaqi.github.io/pq-game-buddy/advanced/share-and-import) | Links, QR codes, files and tool files |
| [The tools](https://pandaqi.github.io/pq-game-buddy/reference/tools) | Every tool and its settings |
| [Template format](https://pandaqi.github.io/pq-game-buddy/reference/template-format) | The frozen v1 grammar |
| [Turn guide](https://pandaqi.github.io/pq-game-buddy/reference/turn-guide) | The optional pq-rules-aid overlay and `[tree]` block |
| [Tool file format](https://pandaqi.github.io/pq-game-buddy/reference/tool-file-format) | `.gamebuddy-tool` files |
| [Theme format](https://pandaqi.github.io/pq-game-buddy/reference/theme-format) | `.gamebuddy-theme` keys |
| [Architecture](https://pandaqi.github.io/pq-game-buddy/reference/architecture) | Invariants, layers, storage, build |
| [Adding a tool](https://pandaqi.github.io/pq-game-buddy/reference/tool-authoring) | A new folder in `src/tools/` |
| [Style](https://pandaqi.github.io/pq-game-buddy/reference/style) | Tokens, type, marks, motion |
| [Accessibility](https://pandaqi.github.io/pq-game-buddy/reference/accessibility) | What the app promises and how to check it |
| [Adding a language](https://pandaqi.github.io/pq-game-buddy/reference/languages) | A new translation |
| [Word data](https://pandaqi.github.io/pq-game-buddy/reference/word-data) | Dictionaries and their sources |
| [Licensing](https://pandaqi.github.io/pq-game-buddy/reference/licensing) | Fonts, marks, word lists and attribution |
| [Contributing](https://pandaqi.github.io/pq-game-buddy/reference/contributing) | Sending a template or a fix |
| [Releasing](https://pandaqi.github.io/pq-game-buddy/reference/releasing) | Versions, npm, deployments and checks |

## Contributing

Bug reports, template fixes and translations are welcome: open an issue or a pull request.

* Run `bun run check` first. (It is the same gate CI runs.)
* A template submission needs its own prose and a source link.

See [Contributing](https://pandaqi.github.io/pq-game-buddy/reference/contributing).

Large parts of the core framework were made with AI coding assistants. The project grew out of four tools I had built by hand and is now a mix of both.

## Licence

* The code is MIT licensed (see [Licensing](https://pandaqi.github.io/pq-game-buddy/reference/licensing)).
* Templates are fan-made helpers under CC BY-SA 4.0, with original rules summaries and a source link.
* Fonts and word data have their own notices in [Licensing](https://pandaqi.github.io/pq-game-buddy/reference/licensing).
* Made by [Tiamo Pastoor / Pandaqi](https://pandaqi.com/).
