# Word data: sources and licences

The Words tool has two layers.

- **`dictionaries/<code>.json`** is the full list: one JSON file per language, fetched
  only when a player opens that language. It is not in any JavaScript bundle and not
  in the single-file build. Each row keeps its category path and difficulty tier.
- **`src/data/words/<code>.ts`** is the short offline list: the first 300 easy words of
  that dictionary, one lazy chunk per language. It answers when the full file cannot
  be fetched, when the app runs from `file://`, and in the single-file build. The
  screen says it is the short list.

`dictionaries/` is generated. Do not edit it by hand: change `lib-pqWords.json`, the
old-word list or the generator, then run `bun run dictionaries`.

## Counts

| Language | Full list | Themes | Offline core |
|----------|-----------|--------|--------------|
| English (`en`) | 6,464 | 29 | 300 |
| Dutch (`nl`) | 4,647 | 27 | 300 |
| German (`de`) | 4,941 | 28 | 300 |
| Spanish (`es`) | 4,841 | 28 | 300 |
| French (`fr`) | 4,842 | 28 | 300 |
| Portuguese (`pt`) | 4,702 | 28 | 300 |
| Italian (`it`) | 4,589 | 28 | 300 |
| Indonesian (`id`) | 3,661 | 27 | 300 |
| Turkish (`tr`) | 4,264 | 27 | 300 |
| Vietnamese (`vi`) | 3,853 | 28 | 300 |
| Polish (`pl`) | 4,788 | 28 | 300 |
| Japanese (`ja`) | 4,706 | 28 | 300 |
| Simplified Chinese (`zh`) | 4,732 | 28 | 300 |
| Korean (`ko`) | 4,317 | 28 | 300 |

A language can have fewer words than English: when Wiktionary has no translation for
a word, it is left out rather than shown in English. Proper names that have no
translation keep their English spelling (about 1,000 per language). The core list is
always in the language itself.

## Where the data comes from

- **Base list, categories and tiers:** `lib-pqWords.json`, the pqWords library written
  for Pandaqi, CC BY-SA 4.0.
- **English words the old hand-written pack had and pqWords did not:** listed in
  `scripts/legacy-words.txt`. They join the base list under `nouns/general` at the easy
  tier. The file is the stable record of those words; the generator does not read the
  generated `en.ts`, so a rerun cannot lose them.
- **Translations:** English Wiktionary, CC BY-SA 3.0. The generator reads each word's
  noun translation table and cleans Wiktionary's annotations (an optional part in
  parentheses, variants separated by a slash). It does not use a machine translation
  service.
- **Combined file:** the dictionaries carry the attribution and are shared under
  CC BY-SA 4.0, compatible with both sources.

Every generated dictionary file carries `source` and `license` fields; a copy of the
data keeps that notice. `docs/WORD-DATA.md` records the pipeline and the API research.

## What these lists are not

They are **not** official Scrabble or tournament dictionaries. A word missing here is
not "invalid" in the real game; the app says so on the Words screen. If a
tournament-grade list is ever bundled, it must be added with its own licence file and a
source line in the About panel first.

## Adding a language

1. Add its code and Wiktionary name to `LANGS` in `scripts/gen-dictionaries.ts`, and its
   theme labels to `THEME_LABELS`.
2. Add the code to `WordLang`, `WORD_LANGS` and `LOADERS` in `src/data/words/packs.ts`.
3. Add it to `src/core/langs.ts` if the app does not offer it yet, and to the
   `ALPHABETS` table in `src/tools/words/logic.ts`.
4. Add it to the `profile` values in `src/tools/words/preset.ts`.
5. Run `bun run dictionaries`, then `bun run gen`, then `bun run check`. Update this
   table with the real counts.

## Letter values

Scrabble letter values for English live in `src/tools/words/logic.ts`. Other languages
are scored by length, because their tile values differ between editions; inventing
values would be worse than saying we do not know them.
