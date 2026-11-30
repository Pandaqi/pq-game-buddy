# User guide

Game Buddy is a set of small tools for the game in front of you: a timer, a scorepad, a bag of dice, a way to settle who goes first. It runs in the browser, keeps your data on the device, and never asks for an account.

There are two ways to use it:

- **Hosted:** open [pandaqi.com/game-buddy](https://pandaqi.com/game-buddy/) and play.
- **Offline:** download `pq-game-buddy.html` and double-click it. The whole app is in that one file.

## Start a game

1. On **Home**, pick a game from the library or a tool from the shelf.
2. For a game, choose the players, then start. The session opens with the tools that game needs, already configured, on its rules sheet.
3. For a tool, press the big button. No setup is needed.

A seat left blank becomes "Player 1", "Player 2", in the current language. Your game saves automatically; closing the tab and coming back offers to resume it.

## The tools

| Tool | Use it for |
|------|------------|
| Timer | Countdown, stopwatch, per-player hourglasses, chess clock, intervals, phase sequences |
| Dice | Any notation (`4d6kh3`, `2d20`, `d%`), pools, saved macros, custom word faces |
| Coin | One flip, weighted flips, best-of series |
| Pick | Random numbers, lists, teams, seats; list, card, wheel and slot views |
| Score | Totals, rounds, categories with formulas, a money ledger |
| Lives | HP, lives, stocks; tap a score to type a whole hit; extra tracks; elimination |
| Counters | Wood, coins, tokens, a shared bank, or a plain points counter |
| Turns | Whose turn, round, phase, optional clock, initiative order |
| Reveal | Secret roles, anonymous ballots, blind bids |
| Rules | Quick card, setup checklist, glossary, scoring reference, source link |
| Decks | Shuffle, cut, deal, draw, hidden hands |
| Bag | Blind draws from tiles or tokens, with letter values |
| Bracket | Single and double elimination, round robin, groups, Swiss |
| Draft | Linear and snake order, pick clock, auction |
| Buzzer | Who tapped first, false starts, reaction times |
| Script | Narrate a round: say, wait, reveal, start a timer, optional spoken voice |
| Words | Check a word, filter lists, anagrams, rack solver, Codenames board |
| Prompts | Random party and design prompts, custom packs |
| Custom | Build a tracker from fields, counters, a checklist, a table and a formula |
| Splits | Speedrun splits against your best run |

The **play log** is a separate page: search, filters, win rates, time played and CSV/JSON export.

Every template also opens a **Rules** sheet with a short explanation, a setup checklist and a source link. When a template carries rules, that tab opens first.

## In a session

- **Players bar:** starts folded as one quiet line with initials. Tap it to see the seats and choose the active player. A template takes its names from the start sheet; **Edit players** in the game menu changes them later.
- **Header:** folds away over a tool. The chevron at the top brings it back.
- **Undo:** sits above the tool and names the step it will undo. It keeps 50 steps.
- **Game menu:** copy summary, print, display view, save as template, share link, QR code, sync players, export session, finish game.
- **Tool tabs:** with more than one tool, the tabs wrap above the tool. They do not scroll sideways.
- **Finish game:** asks each tool for standings, lets you pick the source if two disagree, and writes the result to the play log. Running it again updates the same entry.

### Secrets and pass-the-phone

Reveal, hidden hands in Decks, private trays in Bag and hidden scores in Score use the same cover: hand the phone to the named player, tap to continue, then press and hold (or Space) to see the secret. The cover never shows the previous player's information, and every cover has a way out.

### Display mode

Choose **Open display view** from the game menu. A second tab opens with only the large readout: no controls, very large type, dark background. The controller tab is the only one that changes anything; the display follows it.

### Narrator voice

The Script tool can read its `say` steps with the voice already on the device. Nothing is downloaded. The words stay on screen too, so a quiet table or a screen reader loses nothing.

### Printing

**Print this game** prints the current tool's readable content: a score sheet, bracket, rules sheet or splits table. Interface chrome is hidden and tables get ink borders. Print to PDF to keep a copy.

## Templates

86 games ship as plain-text templates. The gallery filters by players, length and tag; the **Pandaqi** chip shows the templates for Tiamo's own games. **What should we play?** picks from whatever the filters currently show.

- **Bring your own:** at the bottom of the templates page, choose a `.gamebuddy` file, a saved game's `.json`, its images and a `.gamebuddy-theme` together. You can also drop the files anywhere on the page. Everything stays on the device.
- **Variants:** some templates offer house-rule variants on the start sheet. A variant adds text to the rules sheet; it never changes the tools.
- **Write one:** the built-in editor checks as you type and shows line numbers. Start with [TEMPLATE-FORMAT.md](TEMPLATE-FORMAT.md).
- **Save as template:** turns the current game into a reusable file.

## Keyboard

| Key | Where | Does |
|-----|-------|------|
| `Space` | Splits | Start, split, stop |
| `R` | Splits | Reset the attempt |
| `A S D F J K L ;` | Buzzer | One lane per player |
| `Space` | Reveal cover | Hold to show a secret |
| `Escape` | Any sheet, cover or dialog | Close it |
| `Tab` / `Shift+Tab` | Everywhere | Move focus |

Every control is reachable by keyboard, and focus is always visible.

## Install it

The hosted build can be installed like an app with the browser's **Install** or **Add to Home Screen** action. After one online visit it opens offline, because a service worker keeps a copy. Updates are fetched when you are online.

The downloaded single file needs no install and no service worker. It works from `file://`, offline, for as long as the file exists.

## Settings

Settings holds theme (light, dark, system), a theme file, table mode, huge mode, sound volume, haptics, reduced motion, language, and a data section to export, import or reset everything.

- **Table mode** makes type and targets bigger and hides chrome, for a phone flat on the table.
- **Huge mode** goes further for a large screen or low vision.
- **Switch access** raises targets to 64 px and thickens the focus ring for a single switch or head pointer.
- **Theme file:** paste or choose a `.gamebuddy-theme`, then **Use this theme**. It stays on this device. [THEME-FORMAT.md](THEME-FORMAT.md) lists the keys.
- **About** shows who made the app, the version, and links to pandaqi.com and the repository.

### Initiative

In the Turns tool, open **Settings** and choose **Initiative**. Each player gets a value with − and +; the highest acts first. **Next turn** follows the ranking, and **New round** clears the values. A template can set starting values with `mode: initiative` and `initiative: Ada=18, Bo=12`.

### Custom dice faces

In Dice, choose **Faces**, type the words or symbols on the die, choose how many to roll, and roll. **Save set** keeps the list by name. Faces are plain text, so they read correctly with a screen reader and print in black and white.

## Where your data lives

Data stays on this device: in `localStorage` where the browser allows it, otherwise in session storage or memory. There is no account and no sync.

- If the app says it cannot save (some browsers do this for local files), export the session and open it later.
- **Settings → Data** exports a JSON backup and is also how you move to another device.
- The play log is per device. Export is the bridge.

## Limitations

- A timer cannot run with the screen off or the tab discarded. The app shows the correct time when you return, but it cannot keep the phone awake.
- Sound needs one tap before it can play, because browsers require a gesture.
- Safari can restrict storage for files opened from disk. The app tells you when that happens.
- The Words tool's full dictionaries are files of the hosted build. A copied HTML file, a `file://` page or a first offline visit uses the short core list, and the screen says so. Neither list is a tournament dictionary: the checker says "not in this list", never "not a word".
- Fourteen languages ship: English, Dutch, German, Spanish, French, Portuguese, Italian, Indonesian, Turkish, Vietnamese, Polish, Japanese, Chinese (Simplified) and Korean. The header lists the languages the build carries; the choice is saved with your settings.

## If something goes wrong

1. **A tool looks broken:** switch to another tool and back. Each tool is mounted alone, so this rebuilds it. If it still fails, the error panel offers a reset for that tool.
2. **A template will not load:** open it in the editor. Errors carry line numbers and a suggestion; warnings do not block loading. Unknown keys are kept, so a newer file still opens.
3. **The reveal screen with a screen reader:** the dealt-roles panel has a folded guide; hold Space or Enter to reveal, release to hide, Escape to cancel.
4. **A game is missing:** check the play log first; autosave keeps the last session. If it is gone, restore the JSON export from Settings → Data.
5. **Everything looks wrong after an update:** Settings → Reload. Sessions are stored separately from the app.
