# Licensing and attribution

> For anyone shipping, forking or contributing content. This page records what is ours and what is derived.

Game Buddy ships content written for this project plus small, curated data sets. This page records what is ours, what is derived, and what a template author promises.

## Code

The application code is **MIT licensed**. See [LICENSE](https://github.com/Pandaqi/pq-game-buddy/blob/main/LICENSE). Use, copy, modify, merge, publish, distribute, sublicense and sell, as long as the copyright and permission notice travel with it. It comes with no warranty.

Runtime dependencies: one bundled Pandaqi library, `@pandaqi/pq-rules-aid` (MIT), compiled into lazy chunks and included in the single-file build; `bun run build:without-rules-aid` leaves it out. Svelte 5 is a build-time compiler. Its emitted runtime is bundled, and Svelte is MIT licensed. Bun and `happy-dom` are development dependencies. The vendored QR encoder keeps Project Nayuki's MIT notice in its header.

Templates, word lists and prompt packs are content, not code, and are under **CC BY-SA 4.0**.

## Fonts

Three typefaces ship as `.woff2` files in `src/core/styles/fonts/`, named by ordinary `@font-face` rules. Nothing is fetched at runtime. The hosted build serves the files beside the app. The single-file build embeds them as base64 so it works from `file://`.

- **Game Buddy** is the display face: one Bold drawing derived from **DejaVu Sans Bold** and therefore from **Bitstream Vera** (Copyright © 2003 Bitstream, Inc.). It carries the Bitstream Vera licence, which allows use, copy, merge, publish, distribute, sell and modify on one condition: the copyright and permission notice travels with every copy. The files shipped here, and any build that carries them, are a copy, so the notice below must travel with them. The upstream text, including the Arev section for glyphs DejaVu imported, is at <http://dejavu.sourceforge.net/wiki/index.php/License>.
- **Raleway** by Matt McInerney, Pablo Impallari, Rodrigo Fuenzalida and Igino Marini (The League of Moveable Type), SIL Open Font License 1.1. Body face.
- **Noto Sans JP**, **Noto Sans SC** and **Noto Sans KR** (Google / Adobe, Noto CJK), SIL Open Font License 1.1. The full licence text ships at `src/core/styles/fonts/OFL-Noto.txt` and the hosted build copies it to `dist/fonts/`. Noto reserves no font name, so the subsets keep their family names.

> Fonts are (c) Bitstream (see below). DejaVu changes are in public domain. Glyphs imported from Arev fonts are (c) Tavmjung Bah. Bitstream Vera is a trademark of Bitstream, Inc. Permission is hereby granted, free of charge, to any person obtaining a copy of the fonts accompanying this license ("Fonts") and associated documentation files (the "Font Software"), to reproduce and distribute the Font Software, including without limitation the rights to use, copy, merge, publish, distribute, and/or sell copies of the Font Software, and to permit persons to whom the Font Software is furnished to do so, subject to the condition that the above copyright and trademark notices and this permission notice be included in all copies of one or more of the Font Software typefaces. The Font Software may be modified, altered, or added to, and in particular the designs of glyphs or characters in the Fonts may be modified and additional glyphs or characters may be added to the Fonts, only if the fonts are renamed to names not containing either the words "Bitstream" or the word "Vera". This licence and the font-related rights granted are perpetual and irrevocable. The full text, which governs, is the upstream one linked above.

Game Buddy and Raleway are used unmodified apart from woff2 compression and (for the display face) its own name. The Raleway files are the upstream Google Fonts build split by Unicode range, not a trimmed glyph list. Replacing one is dropping a `.woff2` into `src/core/styles/fonts/`.

The Noto CJK files **are** subsets, which the OFL permits: `scripts/fonts-cjk.ts` cuts the upstream variable font to kana and the 2,136 jōyō kanji, the 3,500 common simplified hanzi and the 11,172 hangul syllables, with harfbuzz through the `subset-font` development dependency. The outlines and `wght` axis are original. Only the glyph set is narrower, which is why the subsets stay OFL and keep their family names. `bun run fonts:cjk` regenerates them. It is the one script that touches the network, and `bun run check` never runs it. The character sets come from the jōyō kanji and 通用规范汉字表 level 1 lists. The kana and hangul blocks are ranges in the script.

## Marks and uploaded images

The line drawings beside templates and inside tool folders are original work for this project, under the same terms as the code. The app's own pictures are the badge (`src/core/ui/brand-mark.ts`), the room behind the home hero (`src/ui/home-art.css`) and the tab icon (`public/icon.webp`, `public/icon-192.png`), painted for this project by its owner. Images a player uploads belong to that player: they stay on the device, are never bundled or uploaded, and the app claims no licence over them. A community `my-game.icon.svg` must be the contributor's own drawing or carry a compatible licence recorded in the pull request.

## Game templates

Every file in `src/data/templates/` and `src/data/templates/pandaqi/` follows the same rules:

- The rules summary is **original prose**, written for this project. No rulebook text is copied, paraphrased line by line, or translated from a publisher's file.
- Game names are used **nominatively** ("a helper for Catan"). No logo, box art, card scan, board image, icon or trademark asset is included.
- Each file carries `source:`, `author:` and `license:`. The default is **CC BY-SA 4.0**.
- Templates are fan-made helpers. They do not replace owning the game, and they are not affiliated with or endorsed by any publisher.
- The Pandaqi folder holds first-party templates for Tiamo's own games. The same originality and attribution rules apply.
- Bundled turn-guide texts come from the pq-rules-aid package templates, under its MIT licence.

If you are a rights holder and want a template changed or removed, that request wins immediately. The file is content, not architecture.

## QR encoder

`src/core/qr/qrcodegen.ts` is Project Nayuki's QR Code generator (TypeScript), MIT licensed. It is vendored with its licence header. The only change is an `export` at the end. It loads on demand in its own chunk when a player asks for a QR code.

## Word lists

`dictionaries/` holds one JSON file per language, generated from `lib-pqWords.json` plus English Wiktionary translation tables. Each entry keeps its category path and difficulty tier. `src/data/words/` holds the short core pack per language and `packs.ts`, which loads a full dictionary on demand and falls back to its core pack. Details are in `src/data/words/LICENSES.md` and [Word data](./word-data.md).

- The base list, categories and tiers are **Pandaqi pqWords**, written for this project, CC BY-SA 4.0.
- Translations come from **English Wiktionary**, CC BY-SA 3.0. The generated files carry that attribution in their `source` field. A build that ships them carries the same notice.
- The lists are **not** Scrabble, Wordfeud or any tournament dictionary, and they are not complete dictionaries. The checker reports "not in this list", never "not a word".
- Letter values follow the familiar published point tables (a common convention, not a copyrightable list) and are attributed in the About panel.
- A new language adds its origin and licence here in the same change. A list with unclear redistribution rights does not ship.

## Prompt packs

`src/data/prompts.ts` contains prompt and idea packs written for this project: party prompts, charades and pictionary words, would-you-rather questions, story dice, design constraints and random tables. They are original lists, CC BY-SA 4.0. No third-party prompt deck is reproduced.

## Player-facing attribution

Settings ends with a small footer: who made the framework, the version read from `package.json`, and links to pandaqi.com and the repository. The licences above live here and next to each data file, where a contributor or rights holder looks. The app collects nothing. The only requests it can make are a lazy tool's data file, when that tool is opened and the build is hosted, and a turn-guide tree whose `[tree]` names a URL, when the player opens the guide. The About text says so.

## What the app never does

- No analytics, telemetry, crash reporting, ads or "anonymous usage statistics".
- No remote fonts, images, scripts or stylesheets.
- No background requests. A `data: 'lazy'` tool may fetch its own data file when opened. A template whose `[tree]` names a URL fetches that tree when the guide opens. Bundled, inline and locally imported trees make no request, and the single-file build carries the word fallback instead.
- No account, email address or identifier.
- No uploaded user content: templates and sessions stay on the device unless the user exports them.
