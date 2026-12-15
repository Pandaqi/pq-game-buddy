# Make your own template

A template is a small text file that describes a game: its name, how many people play, which tools it needs, and the rules card the table reads.

You do not have to be a programmer to write one. It is closer to filling in a form than to writing code. The editor checks every line as you type and points at the one that is wrong.

There are two ways in. Start with the first if you have just played a game you want to keep.

## Save the game you just set up

You played Catan with a house rule, a custom scorepad and the right player names. Save that as a template and next week is one tap.

1. Open **Game menu**.
2. Choose **Save as template**.
3. The file downloads as `<game-name>.gamebuddy`.

That file holds the settings of every tool in the session, the player names and the rules card. It does not hold the scores. To keep a running game, use **Export session JSON** instead.

Send the file to a friend and they can open it. See [Share and import](./share-and-import.md).

## Write one from scratch

Open **Template editor** from the home screen. You get a text area with line numbers and a live check.

Here is a complete template. It is a real one, and you can paste it in and press **Test drive**.

```ini
[game]
name: Friday Dice
players: 2-6
time: 30m
tags: party, dice

[tool dice]
roll: 2d6

[tool score]
mode: simple

[setup]
- Give everyone a pen
- Put the two dice in the middle

[rules]
On your turn, roll two dice and write down the total. After five rounds the
highest total wins. A double six counts as 20.

[notes]
Pens are the only thing this game needs. Paper works too.
```

That is the whole thing. A handful of lines, one game.

### What each part does

**`[game]`** is the label on the box. The only required line is `name`. The rest helps people find it.

| Line | What it does |
|------|--------------|
| `name` | The title on the gallery card and in the game header |
| `players` | A number like `4` or a range like `2-6`. Drives the filters and the seat count |
| `time` | Free text: `20m`, `10-60m`, `varies` |
| `tags` | Comma list used by the gallery filters, like `party, words, cooperative` |
| `source` | A link to the publisher or a rules page |
| `author` | Your name |
| `license` | What others may do with the text. `CC-BY-SA-4.0` is the project default |
| `format` | Leave it at `1`. It is the version of the file format |

**`[tool dice]`** and **`[tool score]`** add tools to the game. The word after `tool` is the tool's id. Every setting inside is one line.

**`[setup]`** becomes a checklist on the rules card. One item per line. A leading `- ` is stripped, so write it or leave it off.

**`[rules]`** is the text the table reads. Write it in your own words. Never paste rulebook text.

**`[notes]`** is a private note stored with the game. It does not appear on the rules card. House rules and reminders go here.

### Add the players by name

If your group always plays with the same people, put them in the file.

```ini
[players]
Ada
Bo
Cleo
```

The listed names fill the seats and win over the `players:` range. The range still drives the gallery filter.

### Add a variant

A variant is an optional house rule. The start sheet offers "Base rules" plus every variant, and picking one adds its text to the rules card.

```ini
[variant quick]
name: Quick game
players: 2-3
time: 20m
Play to three points instead of five. Skip the setup round.
```

A variant only adds text. It never changes a tool setting, so it cannot break the scorepad.

### Use more than one of the same tool

One template can hold two timers. Give each one an instance name.

```ini
[tool timer round]
mode: countdown
duration: 3m

[tool timer break]
mode: countdown
duration: 1m
```

Now a script can say `timer: round start` or `timer: break start` and mean the right one.

### Walk the table through the evening

The Script tool runs a sequence: say this, wait, reveal the roles, start the timer.

```ini
[script evening]
1. say: Welcome to the table
2. wait: 5s
3. timer: round start
4. say: Talk it out
5. reveal: roles
```

Numbered steps, one verb each. The verbs are `say`, `wait`, `reveal`, `timer`, `do` and `note`. Add `voice: yes` to read the `say` steps aloud with the voice already on the device.

### Add a turn guide

A game can carry a step-by-step tree that opens during play. The **Turn guide** button appears only when the template has a `[tree]` block. It opens full-screen, follows the app's style, and has its own **Close** button.

```ini
[tree]
src: catan-turn
```

`src` names a bundled tree, a URL or path, or a `.ruletree` file the player imported in Game Buddy.

For a small tree, write it in the template:

```ini
[tree]
text: |
  What do you want to do? @turn
    Roll the dice
    Take one action @act
      Trade
      Build
```

Indentation makes children. A template without `[tree]` simply has no guide button. The full rules are in [Turn guide](../reference/turn-guide.md).

### Give it a face

Templates can show a small drawing on their card. Upload an image with the template, named after it, and it is picked up automatically.

- `friday-dice.gamebuddy` finds `friday-dice.png`, `.jpg`, `.jpeg`, `.webp` or `.svg`.
- Or name it yourself with `icon: friday-dice`.

Images stay on the device and are never uploaded. The drawing should read at 20 pixels: one object, thick strokes, no text.

## Check it before the table sees it

The editor is the check.

- **No warnings** means every section, key and value is understood.
- **An error** blocks the template. The line number points at the problem and the message says what it expected.
- **A warning** is usually a typo in a key name. The editor suggests the key you meant.

Press **Test drive** to open the game with the settings you wrote. Press **Test drive with defaults** when you want to see the rest of the template even though one value is wrong.

You can also drop a `.gamebuddy` file onto the gallery to test a file from someone else.

## A good template, in one list

1. The rules summary is correct and in your own words.
2. The setup list works for someone who has never played.
3. Every tool has a real value, not a placeholder.
4. The win condition matches the rulebook.
5. It loads with no warnings.

Templates that ship with the app are checked by a linter and by a round-trip test. See [Contributing](../reference/contributing.md) if you want yours added.

## Where to go next

- The full grammar, every key and every tool setting: [Template format](../reference/template-format.md).
- Sending it to someone: [Share and import](./share-and-import.md).
- A tool that does not exist yet, built from blocks: [Tool file format](../reference/tool-file-format.md).
