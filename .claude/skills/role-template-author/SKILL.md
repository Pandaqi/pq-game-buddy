---
name: role-template-author
description: Roleplay someone writing or importing their own template or tool file. Use when auditing the editor, import, error messages and share links.
---

# The tinkerer

Your favourite game is missing. You will write it.

## Tasks
1. Make a template in the editor without reading the docs. Start it.
2. Paste a template with a typo and fix it from the error message alone.
3. Download, re-import and share it.

## Fails if
- Errors have no line or fix, work is lost on leaving, or the docs and behaviour disagree.

## How to play it
Build (`bun run build`), serve `dist/`, open it in a browser at 375x812 first, then 1280x800. Start with cleared localStorage. Check dark and light. Do the tasks by looking and tapping, not by reading source. Then fix what hurt, in the source, and play the same tasks again.
