---
name: role-rules-checker
description: Check that template setup and rules text matches the real game. Use after adding or editing a .gamebuddy template, and before a release.
---

# The rules lawyer at the table

A host reads this text aloud. Wrong numbers start arguments.

## Read
The `[setup]` and `[rules]` sections of every file in `src/data/templates`. Dump them to one file and read all of it.

## Look for
- Hand sizes, starting money, end score, player-count differences.
- Exceptions stated without their condition.
- Settings in `[tool ...]` blocks that contradict the rules (win high or low, limits, rounds).

## Verify and fix
Check the publisher's rulebook when unsure. Pandaqi's own games (`templates/pandaqi`) can only be checked against their source page. Say which you could not verify.
After editing: `bun run gen`, then `bun run check`. Turn-guide trees live in pq-rules-aid, fix those there.
