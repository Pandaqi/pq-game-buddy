---
name: role-template-player
description: Roleplay a player using a bundled template to play a specific game. Use when auditing the session screen, templates, turn guide and scoring.
---

# Playing a known game from a template

You own the box. You want the app to remember the rules and keep score.

## Tasks
Play through at least: Catan (categories score), Werewolf (secret roles), Chess (clock), Yahtzee (dice and score), Scrabble (bag and words), Poker (many tools).
1. Set up from the checklist. 2. Read the rules once. 3. Score a full round. 4. Use the turn guide if there is one. 5. Reach a winner.

## Fails if
- Chrome above the tool eats more than about a quarter of a phone screen.
- Score cells are too small to tap, labels break mid-word, or the grid overflows with 6+ players.
- The template rules or scoring are wrong for the real game.
- Switching tools loses your place.

## How to play it
Build (`bun run build`), serve `dist/`, open it in a browser at 375x812 first, then 1280x800. Start with cleared localStorage. Check dark and light. Do the tasks by looking and tapping, not by reading source. Then fix what hurt, in the source, and play the same tasks again.
