# Display, print and keys

Three things that are not the game itself but make a table run better.

## A second screen

If you have a TV, a projector or a spare tablet, put the score on it.

1. Open the game on the device you will control.
2. Open **Game menu**, then **Open display view**.
3. A second tab opens. Scores show as a large leaderboard. Other tools show their normal screen, a little larger.
4. Move that tab to the TV and make it full screen.

The score leaderboard cannot change the game. It has a link back to the controls. It follows the controller tab, so nobody can change the score from the sofa.

The two tabs talk through the browser itself, so it also works in the single offline file as long as the browser allows storage for local pages. It does not work across two devices, because there is no server to connect them.

If the display says "Nothing to display", the controller tab is not on a running game. Start one, then open the display link again from its menu.

## Printing

**Game menu**, then **Print this game** prints what the current tool shows in a readable form:

- A score sheet, with the rounds and the players.
- A bracket.
- The rules card and setup list.
- A splits table.

The interface gets out of the way. Buttons, chrome and shadows disappear, tables get thin ink borders and the text goes to 11 pt. It is meant to read in black and white on a home printer.

To keep a digital copy, choose **Print to PDF** in the print dialog instead of a printer.

Printing is per tool. If you want the score sheet and the bracket, print each from its own tab.

## Keys

Every control is reachable by keyboard and focus is always visible. A few tools add shortcuts for speed.

| Key | Where | Does |
|-----|-------|------|
| `Space` | Splits | Start, split, stop |
| `R` | Splits | Reset the attempt |
| `A S D F J K L ;` | Buzzer | One lane per player |
| `Space` or `Enter` | Reveal cover | Hold to show a secret, release to hide |
| `Escape` | Any sheet, cover or dialog | Close it |
| `Tab` and `Shift+Tab` | Everywhere | Move focus |

The buzzer prints each key on its pad, so a keyboard player competes on the same terms as everyone else.

## Check that it is healthy

The app has a self-test at **`#/selftest`**. Add that to the address of the hosted site:

```
https://buddy.pandaqi.com/#/selftest
```

It boots every tool with its default settings, mounts each one once and unmounts it. Then it counts network requests. The count should be zero, apart from the word dictionaries the Words tool may fetch when you open it.

If a tool fails, the page names it. That is the first thing to check after an update, and the first thing to include in a bug report.

## Printing a bracket for the wall

A bracket is the one tool people actually want on paper. Print it after the first round, not before, so the names are on it. The printed page uses ink borders and no fills, so it stays readable on a cheap printer and in a photocopy.
