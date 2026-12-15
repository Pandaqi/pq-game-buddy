# Adding a language

> For translators. It needs a text editor and the repository. A language is not complete until every gate below passes.

The app ships fourteen languages: English, Dutch, German, Spanish, French, Portuguese, Italian, Indonesian, Turkish, Vietnamese, Polish, Japanese, Chinese (Simplified) and Korean. This page is the whole job, in the order the gates complain about it. [Architecture](./architecture.md) explains how the pieces fit.

A language is **two chunks**: `src/core/locales/<id>.ts` for the shell and the generated `src/core/locales/tool-text-<id>.generated.ts` for the tools. If the Words tool should work in it, it also needs a full dictionary under `dictionaries/` and a small core pack in `src/data/words/<id>.ts`. The chunks cost nothing to the first visit and about 22 KB to the deferred total. The optional turn guide adds its own lazy library-language chunk (about 4.3 KB, fetched when the guide opens) and tree texts where a translation exists. The dictionary is not a bundle file. A half-finished language must not be committed.

## Steps

1. **Shell dictionary.** Copy `src/core/locales/en.ts` to `<id>.ts` and translate every value. Keep the keys exactly as they are: `tests/i18n.test.ts` compares key sets and fails on a missing or extra one. Keep `{count}`-style placeholders and their names.
2. **Tool dictionaries.** Every folder in `src/tools/<tool>/locales/` needs `<id>.ts`. Copy each `en.ts`. Keys are namespaced at runtime as `<tool>.<key>`.
3. **Regenerate.** `bun run gen` writes `tool-text-<id>.generated.ts` and adds the language to `registry.generated.ts`. This is what makes the build and the picker see it.
4. **Word data.** Add the language to `LANGS` in `scripts/gen-dictionaries.ts`, run `bun run dictionaries`, and commit `dictionaries/<id>.json` plus the generated core pack `src/data/words/<id>.ts`. Register the id in `WordLang`, `WORD_LANGS` and `LOADERS` in `src/data/words/packs.ts`, add its alphabetical position to the `profile` enum in `src/tools/words/preset.ts`, give it a letter set in `ALPHABETS` (`src/tools/words/logic.ts`), and add a row to `src/data/words/LICENSES.md` with its count, licence and source. The generator writes Latin-script core packs with spaces and CJK ones with `、`. A single character is a valid word there, and the parser knows it. Accents and CJK characters survive normalising. The checker folds the query the same way.
5. **Name.** `src/core/langs.ts` carries an entry for every language. A new one needs a line there too: the label in its own script, and its English name as the quiet second line. A language with no dictionary chunk never reaches the picker.
6. **Run the gate.** `bun run check`. It also compares the localized tool folders with the explicit `LOCALES` list in `tests/i18n.test.ts`. Add a tool there only if it grew a `locales/` folder.

## Japanese, Chinese and Korean

The fonts are already there: `src/core/styles/fonts/cjk-{ja,zh,ko}.woff2`, named by [Style](./style.md) §2, and `fonts.css` sets the face, line height and character-level wrapping by `:lang()`. A translation needs nothing font-shaped unless it uses characters outside the bundled sets. Then add them to `scripts/fonts-cjk.ts` and run `bun run fonts:cjk`. The Japanese face has kana and the 2,136 jōyō kanji, the Chinese face the 3,500 common simplified characters, and the Korean face every hangul syllable.

What to watch in the copy:

- **No spaces between words** in Japanese and Chinese, so a sentence can wrap anywhere. The body line height is 1.75 in those languages.
- **Fullwidth punctuation:** `。、！？` and `「」` for Japanese, `。，！？` and `“”` or `「」` for Chinese. The bundled faces carry these marks.
- **No case.** Text the interface uppercases with `text-transform` stays as written, so a label does not need a second translation for capitals.
- **Korean spaces its words** like Latin and mixes hangul with Latin acronyms. Keep those runs.
- **Numbers and units** read left to right in all three. Keep `{count}` where the counter belongs in the sentence.
- **Keep the tone:** plain, warm and short. A translation that turns it formal or chatty is a different app.

## What a reviewer checks

- Switch to the language and walk home, one tool and the About panel: no missing key should reach a screen (the fallback shows the key itself, which is loud on purpose).
- A session with a long team name and a long template title still fits.
- The Words tool loads that language's dictionary and shows a plausible count. With the network off it falls back to the core list instead of an empty screen.
- Open a template's **Turn guide**: the button, title and close label use the language. A tree without that translation falls back to English and shows the note.
- Print and the single-file build still work. The fonts travel with them.
