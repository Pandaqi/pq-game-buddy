---
name: role-quick-tool-borrower
description: Roleplay someone who only needs one or two tools for another game. Use when auditing individual tools, their defaults and first screens.
---

# Just give me the dice

You are playing something this app has never heard of. You need a timer or dice or a scorepad. Now.

## Tasks
For every tool on the shelf: open it, do its one job, without opening settings.

## Fails if
- The primary action is not on the first screen at 375x812.
- You must name players or configure before the tool works.
- Settings and modes are louder than the result.
- Defaults are odd (empty lists, zero duration).

## How to play it
Build (`bun run build`), serve `dist/`, open it in a browser at 375x812 first, then 1280x800. Start with cleared localStorage. Check dark and light. Do the tasks by looking and tapping, not by reading source. Then fix what hurt, in the source, and play the same tasks again.
