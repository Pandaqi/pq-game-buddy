# Settings, explained

Settings holds the things that are about you rather than about a game. Open it from the home footer, the game menu or the gear in the header.

Everything here is stored on this device. There is no account and no sync.

## Language

The language picker is in the header. Fourteen languages ship: English, Nederlands, Deutsch, Español, Français, Português, Italiano, Bahasa Indonesia, Türkçe, Tiếng Việt, Polski, 日本語, 简体中文 and 한국어.

The choice is saved with your settings. Each build carries the languages it was built with, and a language is only listed when its text is complete.

## Light or dark

Three choices: **System**, **Light** and **Dark**.

- **Light** is cream paper under a lantern. It is the default and the easiest in a bright room.
- **Dark** is a dim room: warm charcoal, pastel accents, never pure white on black.
- **System** follows the device, which is what most people want.

## Theme file

A text file that changes colours, corners and fonts. Paste it or choose a file, then press **Use this theme**.

**Remove theme** returns to the built-in palette. [Themes](./themes.md) explains what to write, and [Theme format](../reference/theme-format.md) lists every key.

A theme cannot hide Settings, because that page is the only way to remove it.

## Tool files

Tools you installed from a `.gamebuddy-tool` file. Each one shows its name and three buttons: **Save file**, **Copy link** and **Remove**.

This section also takes a dropped file. See [Share and import](./share-and-import.md#install-a-tool-file) for the warning about scripts.

## Table mode

For a phone lying flat on the table. Type and targets get bigger, the chrome gets quieter, and dim text is raised to full ink.

Turn it on when the phone is the scoreboard and nobody is holding it.

## Huge mode

Bigger than table mode, for a large screen or for low vision. It raises type and spacing and strengthens dim text.

It never hides a control. At a narrow width the page scrolls instead of clipping. With table mode and huge mode both on, huge wins.

## Switch access

For a single switch, a head pointer or anyone who needs bigger targets.

- Every target goes up to 64 px.
- The focus ring gets thicker.
- Hover movement is removed, so the focus does not shift under the pointer.

## Motion

**System** follows the device's reduced-motion setting. **Reduced** turns animation off regardless. **Full** turns it on regardless.

Every animation has a static end state, so turning motion off loses nothing.

## Sound

- **Mute all cues** silences every sound.
- **Volume** sets the level.
- **Vibration where the device supports it** turns haptics on or off.

Every sound has a visual twin. A mute table still sees the result, the warning and the turn change.

Audio needs one touch before it can play, because browsers require a gesture. That is normal and happens once per session.

## Saving

This is a status line, not a switch. It says one of three things:

- **Saved on this device.** Everything is working.
- **Only while this tab stays open.** The browser is using session storage, so export the game to keep it.
- **This browser cannot save.** Storage is blocked, usually for a file opened from disk. Export the game, or use the hosted build.

There is nothing to configure here. If the line says something other than the first, take it seriously and export.

## Data

**Reset all data** deletes the games, settings, play log, imported templates and installed tool files on this device.

It asks you to type `DELETE` first. It cannot be undone, and there is no backup on a server because there is no server.

Before you reset, save what you want to keep:

- A running or finished game: **Game menu**, then **Export session JSON**.
- The play log: open it and use **CSV file** or **JSON file**. The export follows the filters.
- A template you wrote: **Game menu**, then **Save as template**.

There is no single "export everything" button. Exports are per game, per log and per template on purpose, so a backup is a folder of small files you can actually open.

## About

The version, the author, a link to pandaqi.com and a link to the source repository. The version number is useful when you report a problem.

It also credits the fonts and the word data. The full notices are in [Licensing](../reference/licensing.md).

## What settings do not do

- They do not sync. Two devices have two sets of settings.
- They do not travel with a shared template. A theme is device taste.
- They do not change a finished game. The play log keeps what happened.
- They do not need an account, an email address or a password.
