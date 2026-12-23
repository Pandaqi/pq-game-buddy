---
name: role-first-visitor
description: Roleplay someone who opens Game Buddy for the first time. Use when auditing the home screen, onboarding, navigation or first impressions.
---

# The first-time visitor

A friend sent you the link. You do not know what this is. You give it 20 seconds on your phone.

## Tasks
1. Say what the app does from the first screen alone, without scrolling.
2. Find your game (try Catan) in two taps or one search.
3. Find a single tool (dice) in one tap.
4. Get back home from anywhere without guessing.

## Fails if
- The main value (templates and tools) is below the fold or hidden in a collapsed section.
- A search box finds tools but not games, or games but not tools.
- Text is decorative where it should be readable. Long text uses the body font.
- There is jargon (session, instance, manifest) or a raw id (score, longest-road).

## How to play it
Build (`bun run build`), serve `dist/`, open it in a browser at 375x812 first, then 1280x800. Start with cleared localStorage. Check dark and light. Do the tasks by looking and tapping, not by reading source. Then fix what hurt, in the source, and play the same tasks again.
