# The play log

The play log is the history of games you finished on this device. It is how the app knows who wins most, how long a game usually takes, and what you played last month.

Open it from the home screen or from **Game menu**, then **Play log**.

## What gets written

A game is only added when you use **Finish game**. Closing a game does not add anything, because closing is not finishing.

Each entry keeps:

- The game's name.
- The date.
- The players.
- The scores, if the tools produced them.
- The winner, or "no single winner".
- How long it ran, when the game can tell.

Finishing the same game twice updates the same entry. You do not get duplicates from a change of mind about the winner.

## Search and filters

- **Search** looks at the game name, the players and the winner.
- **Game** filters to one title.
- **Player** filters to games that person sat in.
- **Won by someone** hides games with no recorded winner, like a co-op night or an abandoned round.

The header shows how many plays match, like "12 of 40 plays".

## Win rate and streaks

The log shows a win rate per player. It is wins divided by the games that person actually sat in, not by every game in the list. A person who joined for two games and won one has a 50% rate, not a 2% rate.

It also shows the current winning streak when someone has one.

Colour never carries a number here. The percentage is written out.

## Export

Two buttons and a copy action:

| Action | Result |
|--------|--------|
| Copy CSV | The current rows on your clipboard, ready to paste into a spreadsheet |
| CSV file | A `.csv` download for Excel, Numbers or Sheets |
| JSON file | A `.json` download for a script or another app |

**Exports follow the filters.** If you filtered to one player, you export that player's games. The hint above the buttons says exactly how many plays you are about to get.

The CSV columns are game, date, winner, players, results and minutes. A result looks like `Ada=12`. Several results for one game share a quoted field, and the list of players does too.

## Clearing history

**Clear history** asks for confirmation and then removes every play on this device. The filters do not narrow it, and the confirmation counts all of them.

It does not touch saved games, templates or settings. It does not touch a game you exported. It cannot be undone.

## Where it lives

In the browser's storage on this device, next to your games.

- It is not uploaded.
- It is not shared between devices.
- It is not part of a template.
- It survives an app update.
- It does not survive **Reset all data**, a cleared browser or a private window that closed.

Export a CSV now and then if the history matters to you. It is the only copy.
