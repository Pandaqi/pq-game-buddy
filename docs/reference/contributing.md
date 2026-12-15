# Contributing

> For anyone sending a template or a fix. Read the rules before you write the file, because the linter enforces most of them.

A community template is a `.gamebuddy` file that ships inside Game Buddy. It is compiled in at build time, so opening one never touches the network and a phone at the table can load it after the first visit.

## Add one

1. Write the template with the in-app editor or any text editor. [Template format](./template-format.md) is the contract.
2. Put the file in `src/data/community/`, named after the game in kebab-case: `wingspan-asia.gamebuddy`.
3. Run `bun run gen` and `bun run check`. The linter reads this folder too. A file with an error or warning does not ship.
4. Open a pull request with the file and one line saying where the rules summary came from.

## Rules for a submission

- **Your own words.** No copied rulebook text, art, logos or publisher images. Write a short original summary and link the official page.
- **One game per file.** Variants go in `[variant <id>]` blocks, not five near-copies.
- **Tools that already exist.** A template composes tools. It does not add code.
- **Honest player count and length.** The gallery filters on both.
- **Licence.** Add `license:` in `[game]` when the summary comes from a source that asks for attribution. The linter and play log show it.

A template may add a `[tree]` block for a turn guide. Write the tree inline with `text:`, or name a bundled tree id; a URL or a local `.ruletree` file belongs to the player. See [Turn guide](./turn-guide.md).

A community template may ship its own mark: put `my-game.icon.svg` beside `my-game.gamebuddy` and use `icon: my-game` in the template. The same 24 px grid and stroke weight as the bundled marks applies. The file is compiled in, never fetched.

Community files carry the `community` tag automatically, so the gallery can tell them apart. They appear in the same list, start the same way and export the same way. There is no separate runtime and no download step.
