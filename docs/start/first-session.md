# A game from start to finish

This page names every part of a running game, so nothing on the screen is a surprise. We will use Catan as the example. Every other game works the same way, with different tools.

## The start sheet

When you pick a game, it asks who is playing.

- **Seats.** One line per player. Type a name or leave it blank. Blank seats become Player 1, Player 2 and so on, so the app can still tell people apart.
- **Variants.** Some games have house rules. Picking one adds its text to the rules card. It never changes the tools, so a variant cannot break the scorepad.
- **Start game.** The button at the bottom.

If the game takes a range of players, the start sheet opens with the lowest count. Add or remove seats before you start if your table is bigger.

## The rules card

A template with rules opens there first. That is on purpose: it is where a table starts.

- **Quick card.** The short version of the rules, in the project's own words. Rulebook text is never copied.
- **Setup.** A checklist. Tap an item to tick it. The ticks are saved with the game.
- **Glossary and scoring.** Some templates add these when the game needs them.
- **Source.** A link to the publisher or a rules page, for when the short version is not enough.

Tools sit in tabs above the card. Tap **Score** when you are ready to play.

## The player bar

At the top of the game there is one quiet line with the players' initials. Tap it to open the list.

- Tap a name to make that player active. Tools that care about whose turn it is follow along.
- **Edit players** opens the same seats you filled in at the start. Adding a player here does not change the tools by itself. Press **Sync tools with these players** to push the list into every tool that keeps its own copy.
- A tool that does not use players never shows this bar.

## The tool tabs

A game can hold several tools. Catan uses Rules and Score. Werewolf uses Rules, Reveal and Timer.

- The tabs sit above the tool. They wrap onto a second line instead of scrolling sideways.
- Only the active tool is loaded, so a big game stays quick.
- Switching tabs does not lose anything. Each tool keeps its own state.

## Undo

Above every tool there is an **Undo** button that names the step it will undo, like "Undo: add 3 points".

- It keeps the last 50 steps.
- Rapid taps on the same control are grouped into one step, so undoing a score of 30 does not take thirty presses.
- Each tool keeps its own undo history. Switching tabs does not mix them.

## The game menu

The **Game menu** holds everything that is not the game itself. Here is each item in plain words.

| Item | What it does |
|------|--------------|
| Copy summary | Puts a plain-text summary of the game on your clipboard, ready to paste into a chat |
| Print this game | Prints the current tool: a score sheet, bracket, rules card or splits table |
| Open display view | Opens a second tab for a TV or a projector. Scores show as a large leaderboard |
| Save as template | Turns this game into a reusable `.gamebuddy` file |
| Share as link | Copies a link that carries the whole game setup in the address |
| Game page | Opens the template's own page on the hosted site, when there is one |
| Show QR code | Draws a code a phone camera can scan to open the same template |
| Export session JSON | Downloads the running game as a file you can open later or on another device |
| Play log | Opens the history of finished games |
| Settings | Opens the settings page |
| Save now | Writes the game to the device immediately, instead of waiting for the next autosave |
| Edit players | Opens the seats, to add, remove or rename a player |
| Save tool file | Only when the game uses an installed tool. Saves that tool's definition as a file |
| Sync players to tools | Pushes the current player list into every tool that keeps its own copy |
| Finish game | Closes the game and writes the result to the play log |
| Close game | Leaves the game saved on the device, ready to resume from home |

You will use three of these most of the time: **Copy summary**, **Finish game** and **Export session JSON**.

## Secrets and passing the phone

Reveal, hidden hands in Decks, private trays in Bag and hidden scores in Score all use the same cover.

1. The screen names the next player and shows nothing else.
2. They take the phone and tap to continue.
3. They press and hold the button, or hold Space or Enter on a keyboard, to see their secret.
4. Letting go covers it again.
5. **Next player** moves on. **Back to the table** ends the round.

The cover never shows the previous player's information, and every cover has a way out.

## Finishing a game

Open **Game menu** and choose **Finish game**.

1. **Results source.** If two tools can decide the result, the app asks which one to believe. A scorepad and a bracket can disagree, and you get to pick.
2. **Winner.** The app suggests one from the scores. If it is a tie, choose who won or pick "no single winner".
3. **Save.** The result goes to the play log with the date, the players and the scores.
4. **Play again** starts a fresh game from the same template.

Running finish twice updates the same log entry instead of adding a second one.

Closing a game keeps it saved. The finish sheet has a separate box if you also want to forget the saved game on this device, and nothing is deleted unless you tick it.

## The things people ask on the first night

**The top bar is gone during a game.** That gives the numbers the space. The Game Buddy badge next to the game name takes you home. Sound, language and settings are in the ⋯ menu.

**Two people scored at once.** Undo the last step and enter them again. The undo label names the player and the amount, so it is easy to spot.

**The timer kept running when I locked the phone.** Time-based tools work from timestamps. They show the correct time when you come back, even if the screen was off. They cannot keep the screen awake by themselves, but the app asks for a wake lock while a timer runs where the browser allows it.

**The score looks wrong but I cannot find the step.** Open the game menu and use **Copy summary** to see the running totals in plain text, or finish the game and check the log entry. Undo is still there afterwards if you close the sheet.

**I want the same game tomorrow.** You do not have to do anything. It is saved. If you want it on a different device, use **Export session JSON**.
