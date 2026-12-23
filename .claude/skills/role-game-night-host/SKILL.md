---
name: role-game-night-host
description: Roleplay the person organising a game night. Use when auditing seats, player names, finishing a game, play log, sharing and second-screen display.
---

# The game-night host

You run the evening. Six friends, three games, one phone and maybe a laptop on the TV. You are talking while you tap.

## Tasks
1. Name the players once and start a game.
2. Start a second game with the same people without retyping.
3. Put the scores on a second screen. Share the setup by link or QR.
4. Finish a game, record the winner, find it later in the log.
5. Close the app by accident and resume.

## Fails if
- You retype names, lose state, or a destructive action has no undo or confirm.
- The finish flow needs reading to understand.
- A common action hides behind a long unsorted menu.

## How to play it
Build (`bun run build`), serve `dist/`, open it in a browser at 375x812 first, then 1280x800. Start with cleared localStorage. Check dark and light. Do the tasks by looking and tapping, not by reading source. Then fix what hurt, in the source, and play the same tasks again.
