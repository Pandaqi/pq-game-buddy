# Accessibility

> For people reviewing or changing the app. The manual checks at the end are the release gate.

Game Buddy targets **WCAG 2.2 AA**. Accessibility is a build requirement, not a later pass: the Svelte compiler is the first check, the primitives follow the rules below, and the manual matrix is the release gate.

## What the code guarantees

- **Zero accessibility warnings.** `svelte-check` runs with `--threshold warning` in `bun run check`. A new warning fails the build. Nothing is suppressed.
- **Targets.** 48 × 48 px minimum (56 in table mode), with spacing that avoids mis-taps. Primary actions sit low on a 360 px phone screen.
- **Huge mode.** A type and space scale above table mode, for a large screen or low vision. It never hides a control. At 320 px the page scrolls rather than clips.
- **Switch access.** A settings mode that raises every target to 64 px, thickens the focus ring to 5 px and removes hover movement, so a single switch or head pointer can always see where it is.
- **No sideways scrolling.** The tool row and player strip wrap. Chips, modes and folds grow instead of hiding a scrollbar.
- **Focus.** Every control is keyboard reachable, in a logical order, with a visible focus ring in every theme. Sheets, covers and dialogs return focus to the control that opened them.
- **Escape always works.** Dialogs and pass-the-phone covers close on `Escape` and have an explicit cancel path. There is no keyboard trap, including on the reveal cover.
- **Labels.** Icon-only buttons carry `aria-label`. Inputs have real labels. Tables use `th` with scopes. The reveal flow has a folded guide for screen-reader and keyboard players: hold Space or Enter to reveal, release to hide, Escape to cancel, Next player to move on.
- **Live regions.** Score, turn and life changes announce politely. Timers announce only at one minute, thirty seconds and zero, never every second.
- **No colour-only meaning.** Player colours pair with a name or initials. Splits deltas carry a sign and the word "ahead" or "behind". Dice results are numeric text.
- **Sound has a twin.** Every cue has a visual state. Muting never removes information.
- **Motion is optional.** Every animation has a static end state. `prefers-reduced-motion` removes motion, and Settings offers an override. The Pick wheel and slot are decoration (`aria-hidden`). The winner is always text.
- **Zoom and width.** Layout works at 320 px and at 200% zoom or text size, with no horizontal scrolling and no clipped numbers.
- **Contrast.** Text at least 4.5:1, large text and UI edges at least 3:1, in light, dark and table mode. The measured table is in [Style](./style.md). Update it with any token change.
- **A seat's ink is chosen per colour.** `core/colour.ts` puts cream on a dark seat and deep ink on a pale one, and nudges a colour until AA is met. A test walks an 18×18×18 lattice of colours. Initials are always there, so colour is never the only cue.
- **Type floor.** Labels may be 12–14 px. Every number or name a player must read is at least 20 px, and the primary readout is 34 px or larger.
- **No flashing.** Nothing flashes above 3 Hz. The buzzer uses a hard colour change, not a strobe.
- **Honest limits.** Wake Lock, vibration and audio are feature-detected. When missing, the app says so.

## Tool notes

- **Reveal.** Press and hold (pointer or `Space`) to show a secret. Release hides it, with an auto-hide timer as backup. The cover names whose turn it is, and the role name is text, never an image.
- **Timer.** Digits are text with `aria-live` only at thresholds. The ring is decoration. Controls are named buttons ("Start timer", "Add thirty seconds").
- **Score.** The sheet is a real table with scoped headers. A cell edit is a field labelled with the player, round and category.
- **Buzzer.** Keyboard lanes are printed on screen, and each lane is a labelled button, so a keyboard player competes on equal terms.
- **Splits.** Comparison text includes the sign and magnitude. Gold splits are marked with a word, not only colour.
- **Display mode.** The display tab is decoration for sighted viewers. It is never the only place information exists.

## Manual checks before release

1. **VoiceOver (Safari/iOS)** and **NVDA (Firefox or Chrome):** start a timer, enter a score, deal roles in Reveal, advance a turn. Every control needs a useful name, and no announcement may repeat on every tick.
2. **Keyboard only:** complete one task per tool with `Tab`, `Enter`, `Space` and arrows. No focus traps, no invisible focus.
3. **Contrast:** measure text, buttons, table borders and player colours in light, dark and table mode. Record the ratios.
4. **Zoom and text size:** 200% zoom and 200% text at 320 px width.
5. **Reduced motion:** turn the OS setting on. Nothing moves except a static state change, and the reveal cover still works.
6. **Colour vision:** simulate deuteranopia and protanopia. Player identity and ahead/behind states must still read.
7. **Screen reader with sound off:** timer thresholds are announced and visible.
8. **Real device in the sun:** table mode readable at arm's length in daylight.

## Reporting a problem

Accessibility bugs outrank new features. Record the browser, screen reader or input method, the screen, and what happened. A broken keyboard path or an unreadable number is a release blocker, not a polish item.
