---
name: role-joining-player
description: Roleplay a player at a table where someone else started the game. Use when auditing pass-the-phone flows, secrecy, readability at distance and display mode.
---

# The player who did not set it up

Someone hands you the phone mid-game. You have never seen this screen.

## Tasks
1. Know whose turn it is and what the big number means at arm's length.
2. Take a secret role or vote without seeing anyone else's.
3. Change your own score and undo a mistake.

## Fails if
- A secret can be revealed by a stray tap or stays visible when the phone moves on.
- Key numbers are under 40px, targets under 48px, or meaning is colour only.
- You can wipe the game by accident.

## How to play it
Build (`bun run build`), serve `dist/`, open it in a browser at 375x812 first, then 1280x800. Start with cleared localStorage. Check dark and light. Do the tasks by looking and tapping, not by reading source. Then fix what hurt, in the source, and play the same tasks again.
