# Without internet

Game Buddy was built for a table with bad wifi. There are two ways to have it offline, and they suit different people.

## The easy way: open it once and install it

If you use the same phone or tablet every week, this is enough.

1. Visit **[buddy.pandaqi.com](https://buddy.pandaqi.com/)** while you have internet.
2. Install it to your home screen. [Game Buddy on your phone](./phone.md) has the steps.
3. That is it. It now opens without a connection.

The installed version keeps a copy of the app on the device. When you are online again, it picks up updates.

## The sure way: one file you keep forever

The whole app is also built as a single HTML file. No folder, no install, no server. Copy it anywhere and double-click it.

1. Go to **[the download link](https://github.com/Pandaqi/pq-game-buddy/releases/latest/download/pq-game-buddy.html)**.
2. Your browser saves it as `pq-game-buddy.html`. That link always gives the newest version.
3. Put it wherever you keep things: the desktop, a USB stick, a folder called Game Night, a cloud drive.
4. Double-click it. It opens in your browser and works.

You can email it to yourself, put it on the tablet's storage, or copy it to a friend's laptop. Every copy is the whole app.

::: tip If a browser asks what to do with the file
Choose **Open with** and pick Chrome, Firefox, Edge or Safari. You can tick "always do this" so the next double-click is enough.
:::

## What is different in the single file

Almost nothing. Everything is inside the file: the tools, the templates, the turn guides, the fonts, the interface in all fourteen languages.

The one exception is the **Words** tool. The full dictionaries are files of the hosted site, and the single file does not carry them. Offline, Words falls back to a short list of about 300 easy words per language and says so on the screen. That list is enough for a word check at the table. It is not a tournament dictionary, and the checker says "not in this list", never "not a word".

The same fallback happens whenever the dictionary cannot be fetched: a copied HTML file, a `file://` page, or no connection.

A template's **Turn guide** works offline too: bundled tree texts, inline trees and imported `.ruletree` files sit on the device. Only a tree that names a URL needs a connection when it opens.

## Saving, when the browser is strict

Some browsers, mostly Safari, restrict storage for pages opened from a file on disk. Game Buddy detects this and shows a banner instead of pretending everything is fine.

If you see that banner:

- Use the hosted build instead, if you have any connection at all.
- Or keep playing, and use **Game menu**, then **Export session JSON** when you want to keep the result. Open that file later to continue.
- A template you wrote can be saved as its own file with **Save as template**.
- The play log exports as CSV or JSON from its own page.

Do not use a private or incognito window. Some browsers throw that storage away when the tab closes.

## What to put in the bag

For a weekend away, this is the whole checklist:

- The tablet, charged.
- The single file, copied to the tablet.
- Your saved games exported as JSON, if you want to continue an old one.
- The games themselves. The app tracks them, it does not replace them.

## For people who use a terminal

The same build is on npm, which is handy if you want to serve it to a table over a local network.

```bash
npm install @pandaqi/pq-game-buddy
npx pq-game-buddy          # opens the offline file
npx pq-game-buddy --path   # prints where the file is
```

The package contains the built app in `dist/`. `index.html` is the hosted build and `pq-game-buddy.html` is the single file. Serving `dist/` from any static host gives you the same thing as the live site, including the dictionaries.

If you want to build it yourself, [Architecture](../reference/architecture.md) and [Releasing](../reference/releasing.md) have the commands.
