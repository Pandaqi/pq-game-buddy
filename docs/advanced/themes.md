# Themes

A theme changes how the app looks. It is a small text file of colours, corner sizes and fonts. It stays on your device and applies immediately.

A theme cannot add rules, load a file or reach the network. It can only set values the app already understands.

## The smallest theme that does something

Go to **Settings**, find **Theme file**, and paste this into the box:

```ini
name: Forest night
paper: #101a14
ink: #eef4e8
forest: #8fd3b2
```

Press **Use this theme**. The page turns dark green, and the name appears above the box as the active theme.

**Remove theme** puts everything back.

That is the whole idea: one `key: value` per line.

## Light and dark

The app has a light and a dark mode, and a theme can set both. A value without a prefix applies in both modes. A value with `dark-` in front applies only in dark mode.

```ini
name: Lantern night
paper: #fdf6e3
ink: #2b2118
forest: #1f5c40

dark-paper: #14100c
dark-ink: #f4ecd8
dark-forest: #f6c05e
```

If you set a light value and no dark value, dark mode keeps your colour. That can look fine, and it can also lose contrast. When in doubt, set both.

## What you can change

| Group | Keys | What moves |
|-------|------|------------|
| Page | `paper`, `surface`, `surface-2`, `field` | Backgrounds and cards |
| Text | `ink`, `text-dim`, `text-faint` | Body text, labels, captions |
| Lines | `line` | Table rules and handles |
| Brand | `forest`, `glow`, `shade` | Screen titles and the brand mark |
| State | `danger`, `warning`, `success`, `focus` | Warnings, errors and the focus ring |
| Families | `fam-time`, `fam-track`, `fam-randomize`, `fam-reveal`, `fam-reference`, `fam-flow` | The six tool accents |
| Shape | `radius`, `radius-small`, `radius-large`, `radius-card` | Corner sizes |
| Type | `font-display`, `font-body` | Headings and reading text |
| Chrome | `hide-chrome` | Hides the sound board or the mute button |

Every family has three shades: `fam-time`, `fam-time-deep` and `fam-time-wash`. The wash is the pale background behind a tool, the deep one is for text.

The full list, with what each key writes, is in [Theme format](../reference/theme-format.md).

## Rules that keep it readable

- **Text needs 4.5:1 contrast** against what is behind it. Buttons and edges need 3:1.
- **Set dark values** for anything you change, or dark mode inherits a light colour.
- **Change as few keys as you can.** Ten well-chosen colours look better than forty.
- **Fonts must already be on the device.** A theme names a font stack, it cannot download one.
- **Settings always stays reachable.** `hide-chrome: settings` is ignored on purpose, because that page is the only way to remove a theme.

## Trying one without committing

Paste it, look at the home screen, a game and the play log. Then check dark mode, table mode and a phone width.

If it looks wrong, **Remove theme** is one tap. Nothing else changes.

## Sharing a theme

A theme file is plain text, so you can send it in a chat or keep it in a note. Save it as `something.gamebuddy-theme` and someone can open it with **Or choose a file** in the same Settings section.

A theme is not part of a template, a game or an export. It is device taste, like light and dark.
