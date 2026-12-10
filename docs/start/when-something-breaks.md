# When something breaks

Nothing here needs a developer. Most of it is one reload or one setting away from fixed.

## The game is gone

Open Game Buddy again. If a game was running, the home screen offers **Pick up where you stopped**. Tap it.

If that card is not there, open **Play log**. A game you finished is in there.

If you exported the game at some point, use **Bring your own** on the templates page and pick the `.json` file. You can also drop it anywhere on the page.

Next time, use **Game menu**, then **Export session JSON** at the end of the night. It takes a second and it is the only backup that survives a cleared browser.

## It says it cannot save

Some browsers block storage for a page opened from a file on disk, and some throw away private-window storage when the tab closes.

- Use the hosted site at [buddy.pandaqi.com](https://buddy.pandaqi.com/) if you can.
- Leave private or incognito mode.
- Check that the browser is not set to clear data when it closes.
- If neither is possible, play on and use **Export session JSON** before you close the tab.

The banner is honest on purpose. It only appears when saving really is not durable.

## The timer was wrong

A timer cannot run while the screen is off or the tab is asleep. It does not count down in the background, because phones do not let a page do that.

It works from timestamps instead. When you come back, it shows the correct time, including the minutes the screen was dark. It cannot keep the phone awake by itself, though it asks the browser to try.

## There is no sound

Browsers block audio until you touch the page once. Tap anywhere, then try again.

If that does not help, check **Settings**, then **Sound**. The volume slider is there, and **Mute all cues** may be on. On a phone, check the silent switch as well.

Every sound has a visual twin, so muting never takes information away from the table.

## A template will not open

Open it in the editor. Every problem carries a line number.

- **Errors** block the template. The editor marks the line and says what it expected. You can still choose **Start anyway with defaults**.
- **Warnings** do not block anything. They are usually a typo in a key name, and the editor suggests the one you meant.

If the file came from someone else, it may use a tool this version does not have. The app opens the rest of the game and shows an unavailable card in place of that tool.

## A tool looks stuck

Switch to another tool and back. Each tool is mounted on its own, so switching rebuilds it.

If it is still stuck, reload the page. Your game is saved.

If a screen ever fails to render, the app shows a small panel with **Try again** and a reset for that tool. Your saved game is untouched.

## Everything looks wrong after an update

Reload the page. Sessions are stored separately from the app, so a new version does not touch them.

If you installed the app to your home screen, close it completely and open it again. The next online visit picks up a new version.

If the layout is broken in a way a reload does not fix, check that you are not zoomed in oddly. The layout works at 320 px wide and at 200% zoom, but a browser extension that changes fonts or blocks styles can break any site.

## It is in the wrong language

Open **Settings** and pick a language. There are fourteen, each with its own name in its own script: English, Nederlands, Deutsch, Español, Français, Português, Italiano, Bahasa Indonesia, Türkçe, Tiếng Việt, Polski, 日本語, 简体中文 and 한국어.

The choice is saved with your other settings. A downloaded single file carries whichever languages it was built with.

## I want my data out

There is no single backup button. Exports are per thing, which is why they stay readable.

- **A game:** **Game menu**, then **Export session JSON**. Open that file with **Bring your own** to continue it later or on another device.
- **A game you set up:** **Game menu**, then **Save as template**.
- **The play log:** open it and use **CSV file** or **JSON file**. It follows the filters you set.

Settings has **Reset all data**, which deletes everything on this device. It asks you to type DELETE first. See [Settings, explained](../advanced/settings.md).

## Nothing helps

Ask. The repository is at [github.com/Pandaqi/pq-game-buddy](https://github.com/Pandaqi/pq-game-buddy). Open an issue and include:

- What you were doing, in one or two sentences.
- What you expected, and what happened instead.
- The browser and device, for example "Safari on an iPhone 13" or "Chrome on Windows".
- The version, which is at the bottom of **Settings**.
- The template file, if the problem is with one. You can attach it.

A screenshot helps when the problem is visual, but a sentence is enough to start.

## What it cannot do

These are real limits, not bugs to report.

- **A timer cannot run with the screen off.** It catches up, it does not count in the background.
- **Sound needs one tap first.** Browsers require a gesture before audio can play.
- **Storage can be denied.** Some browsers restrict it for local files, and the app says so.
- **The offline word list is short.** The full dictionaries are files of the hosted build.
- **There is no sync.** No account, no server, no shared table. One device holds one game, and export is the bridge.
- **There is no undo after a finished game.** Finish writes the result. You can finish again to update it, but an undo history does not survive the close.
- **The app cannot see the table.** It tracks the bookkeeping. It does not know what is on your board.
