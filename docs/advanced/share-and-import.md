# Share and import

Everything you make can travel. There are three ways to send it, and they suit different moments.

| You want to | Use | Best for |
|-------------|-----|----------|
| Send a game to someone far away | A link | Chat, email, a forum post |
| Send a game to someone in the room | A QR code | A phone camera, no typing |
| Keep a copy that always works | A file | A USB stick, a backup, a folder of games |
| Bring in someone else's game | The drop zone or the file picker | Any file you received |

Nothing is uploaded in any of these. The text travels in the link, in the code or in the file.

## Share a link

A share link carries the whole template in the address. Open it and the game is there, ready to start. No account, no storage, no expiry.

- From a running game: **Game menu**, then **Share as link**.
- From the gallery: open a bundled template card, then **Copy link**. A template you imported has no stable page, so it has no link to copy.

Paste it wherever you like. The link is long, because it contains the game, and that is the point.

There is a limit of about 12 KB. A big template, or one with a lot of prose, goes over it. The app says so and tells you to share the file instead.

## Show a QR code

**Game menu**, then **Show QR code**.

Point a phone camera at the screen and the same template opens on that phone. This is the fastest way to get a game from your laptop to four phones at the table.

A QR code needs the hosted version of the app. In a single offline file, save the template as a file instead.

## Send a file

**Game menu**, then **Save as template**. You get `<game-name>.gamebuddy`, a plain text file.

Send it the way you send any file: chat, email, a cloud folder, a USB stick. The person who receives it opens it with the app and plays.

A template file is small, usually a few kilobytes, and it opens in any text editor if you want to read it or change it.

## Bring in a game someone sent you

Open the templates page and scroll to **Bring your own**. You can also drop files anywhere on the page.

The picker accepts:

- A `.gamebuddy` template.
- A saved game's `.json`, which resumes that session.
- Images that belong to a template.
- A `.gamebuddy-theme` theme file, which applies immediately.
- A `.ruletree` or `.ruletree.md` turn guide file. A template whose `[tree]` block names it uses it.

You can pick several at once. That is how a game and its images travel together.

A `.gamebuddy-tool` file is a tool rather than a game. Install it in **Settings**, under **Tool files**, or drop it anywhere on the page. The section below covers it.

Imported templates appear under **Recently imported** so you do not have to find the file again.

### What the pairs look like

- `my-game.gamebuddy` looks for `my-game.png`, `my-game.jpg`, `my-game.jpeg`, `my-game.webp` or `my-game.svg`.
- Or the template's `icon:` line names the image: `icon: pirate-hat` finds `pirate-hat.png`.
- Case, spaces and punctuation in the names are ignored.

Images stay on the device as data URLs. Each one is limited to 350 KB, and all of them together to 1.5 MB.

Turn guide files stay on the device as plain text. Each one is limited to 400 KB, up to 24 files, and 1.5 MB together.

## Install a tool file

A `.gamebuddy-tool` file adds a tool the app does not ship with. It is a text file made of the app's own blocks, plus optional little scripts.

Open **Settings**, then **Tool files**, and choose the file. If the tool came with a `.js` file, pick both at once.

The tool appears on the shelf with a "yours" mark, and a template can use it like any other tool.

::: warning Read before you install
A tool file's scripts run as the page. There is no sandbox. They can reach the browser the same way any script on a website can. Install tool files from people you trust, and read the `[script]` sections first.
:::

**Save file** exports it again, **Copy link** makes a share link, and **Remove** takes it off the device. A game that needs a removed tool still opens, with an unavailable card in its place.

## Share a theme

A theme is plain text. Save it as `name.gamebuddy-theme` and send it. The other person applies it in **Settings**, under **Theme file**, with **Or choose a file**.

A theme is device taste, not part of a game. It does not travel inside a template.

## A word about privacy

- Nothing is uploaded, ever. There is no server to upload to.
- A share link contains the game text in the part after the `#`. Anyone with the link has the game. Nobody else does.
- An imported file stays in your browser's storage on that device.
- Removing a template does not remove a game you already started from it.

## When a link does not work

Links get cut by chat apps and email clients. If someone says the link is broken:

1. Ask them to open the whole link, not a preview.
2. If it still fails, the app says the link was cut short. Send the `.gamebuddy` file instead.
3. A link to a bundled template (`#/template/catan`) only works if that game is in their version of the app.

Files are the reliable path. Links are the convenient one.
