# Style: the lantern table

> For people changing how the app looks. This page is the contract for tokens and CSS.

The visual contract for Game Buddy. Read this before touching CSS, adding a tool or reviewing a screen. Behaviour lives in the other docs. This page is about how the app looks and why.

**Hierarchy first.** Every screen has one thing a player must see or tap, a few things that matter sometimes, and everything else. The loudest thing is always the first. A pretty screen that hides the score is a failure.

The mood: a game found in a woodland cabin. Warm cream paper, deep forest ink, a lantern above the table, six bright family accents, Game Buddy for anything loud and Raleway for anything read. Round, borderless, a little bouncy, with air between things and the quiet details folded away.

## 1. Tokens

Everything lives in `src/core/styles/tokens.css`. No view may contain a hex colour, radius or shadow of its own.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--paper` / `--bg` | `#fbf2dd` | `#1c1710` | Page background |
| `--surface` | `#fffaf0` | `#262019` | Cards, sheets, keys |
| `--surface-2` | `#f5e7cc` | `#33291c` | Secondary blocks, quiet keys |
| `--field` | `#f7ead1` | `#2d2418` | Input cushions |
| `--ink` / `--text` | `#2f2517` | `#f7edd9` | Body text |
| `--text-dim` | `#6d5c43` | `#d2c1a4` | Secondary text, labels |
| `--text-faint` | `#786444` | `#a9967a` | Placeholders, captions |
| `--line` | `#e7d7ba` | `#3d3222` | Table rules, handles |
| `--forest` | `#1f5c40` | `#8fd3b2` | Screen titles, brand |
| `--on-accent` | `#fffaf0` | `#1c1710` | Text on a family accent |
| `--on-seat` | `#fffaf0` | `#fffaf0` | Initials on a seat dot |

**Tool families.** A tool borrows one accent by putting `data-family` on its container. The session sets it from `meta.family`.

| Family | Light accent | Wash | Tools |
|--------|--------------|------|-------|
| randomize | `#c0403a` berry | `#ffe2d9` | dice, coin, pick, decks, bag, prompts |
| time | `#9c6000` honey | `#ffedc2` | timer, splits, buzzer |
| track | `#0f6f60` teal | `#d5f1e8` | score, lives, counters, custom, demo |
| reveal | `#7d3f8c` plum | `#f5dff7` | reveal |
| reference | `#52711f` moss | `#e9f3ce` | rules, words |
| flow | `#2f63a8` sky | `#deeafc` | turns, bracket, draft, script |

Dark mode uses a lighter tint of the same hue and a deeper wash. Never invent a seventh family. Pick the primitive the tool serves. Extra semantic tokens: `--danger`, `--danger-soft`, `--warning`, `--warning-soft`, `--success`, each with a dark counterpart.

**Seats.** Nine player colours live in `src/data/colours.ts` and stay as stored hex, so seat identity survives export. A template writes the same names as `colour = green`. The dot is filled with the seat colour and the initials use `--on-seat`.

A template or imported file may name any hex, so `core/colour.ts` chooses cream on a dark seat and deep ink on a pale one, whichever measures better. A colour in the narrow band is nudged the shortest way until AA is met. **A view never paints text on a seat colour without `seatVars()`.** Colour is never the only cue: initials are always there.

## 2. Type

Three self-hosted typefaces in `.woff2` files under `src/core/styles/fonts/`, named by `@font-face` rules in `fonts.css`. Nothing comes from a CDN.

```css
--font-display: 'Game Buddy', ui-rounded, system-ui, sans-serif;  /* headings, keys, numbers */
--font-body:    'Raleway', ui-sans-serif, system-ui, sans-serif;  /* reading text */
--font-num:     'Buddy Zero', var(--font-display);  /* plain 0 */
```

Game Buddy is one Bold drawing (239 KB). Its `@font-face` declares `font-weight: 100 900`, so every heading weight uses the drawing unchanged instead of being faux-bolded. It carries the full glyph set for Polish, Turkish and Vietnamese. The one letter it lacks, `đ`, falls through to Raleway.

Raleway ships as three files of one family: Latin (48 KB), Latin extended (31 KB) and Vietnamese (11 KB), each with a `unicode-range`. The browser downloads only what a page uses. Cyrillic and Greek are not carried.

Japanese, Chinese and Korean each draw with their own bundled Noto face: 763 KB, 981 KB and 1,026 KB. They are cut by `bun run fonts:cjk` to kana and the 2,136 jōyō kanji, the 3,500 common simplified hanzi and all 11,172 hangul syllables. Each keeps the `wght` axis, so a CJK heading is truly heavier. A character outside the set falls through to the platform face.

The hosted build copies the files to `dist/fonts/` and `app.css` asks for `./fonts/<name>.woff2`, relative to the stylesheet. The single-file build is the only one that embeds them, as base64. With the faces outside `app.css`, the stylesheet is about 17 KB gzipped. A page also fetches whichever faces its codepoints need.

To restyle, change `--font-display` and `--font-body`. To replace a Latin face, drop the `.woff2` into `src/core/styles/fonts/`. To change CJK coverage, edit the character sets in `scripts/fonts-cjk.ts` and run `bun run fonts:cjk`.

Scale in `rem`: **13 / 15 / 17 / 22 / 30 / 40 / 52 / 72** (`--text-xs` … `--text-4xl`). Headings and read numbers use `--font-display` with tabular numerals. **No number a player must read is under 20 px**. Scores, clocks and results are 40 px or larger, and a lone result is 72 px or more. Screen titles are `--text-2xl` in `--forest`. Section labels are uppercase Raleway at `--text-xs` with 0.12em tracking.

## 3. Space, shape and shadow

- **Space:** a 4 px scale, `--space-1` 4 px through `--space-7` 64 px. Table mode multiplies it. Screens stack with `--space-5`/`--space-6`. Cards use `--space-4`/`--space-5`.
- **Radius:** `10` (`--radius-sm`), `16` (`--radius`), `26` (`--radius-lg`), `28` (`--radius-card`), `999` (`--radius-pill`) for chips, fields and dots. Keys are not pills. Their edge is a cutout.
- **Borders are the exception.** A card is a fill, a radius and a soft shadow. A key is a fill. A field is a cushion. Only table row rules, the focus ring and a deliberate state ring keep an edge. Never a box inside a box.
- **Shadows:** `--shadow-card`, `--shadow-lift`, `--shadow-soft`, `--shadow-key`. They are warm brown, never grey.
- **A key is a button:** filled, no outline. Hover lifts it 2–3 px and `filter: brightness(1.04)` keeps its colour. Press pushes it down. Never swap a coloured key's background on hover.
- **Five kinds of key, and no others:**
  - **go:** solid family accent (`.primary`, `.wide.primary`), moves the game on.
  - **selected:** the accent at full strength on an active tab or chip, or an accent wash where the state is soft.
  - **away:** a red wash (`--danger-soft` under `--danger`, `.danger`), throws something away.
  - **quiet:** cream (`--surface-2`), closes, saves, navigates, adds. Most keys are this.
  - **player:** the seat's own colour, whose turn it is.
- Two things stay uncut: a **ghost** (a boundaryless link inside a card) and an **icon button** (a circle in the chrome).
- **Calm, not grungy.** Tears are shallow and the tilt is barely there. One loud key (`.primary`) per screen or sheet. Real secondary actions are quiet tiles. Minor links (app settings, discard) are plain text with `.ghost`.
- **How a key is cut.** `cutouts.css` gives every button a torn edge through a masked `::before`. `--cut-1…6` are loud, for committing keys (`.primary`, `.danger`). `--tile-1…6` are the same tears at a third of the depth, for ordinary keys and cards. `--band-1…6` are for a full-width key. `.wide` uses a band, and `.band` marks any other full-width action. Shapes rotate down a row so neighbours never share a silhouette.
- **A key's paint never sits on the key.** The element is transparent, so the label, focus ring and badge are never clipped. A fill is `--cutout-fill`, a shape is `--cutout-shape`, a depth is `--cutout-filter`. A state changes the variable.
- **A mask hides a `box-shadow`,** so depth is a filter: `--filter-key`, `--filter-danger`, `--filter-key-soft`, `--filter-tile`. A key that wants a ring uses a wash. `--cutout-opacity` lets the seat colour tint a buzzer pad without putting text on a mid-tone.
- **Let it look made, not measured.** The tilts and silhouettes are deliberately uneven. Straighten one only when real text would be clipped.
- **A field is a cushion:** pill or 16 px for a textarea, `--field` fill, 48 px tall, no underline, no box. File pickers are restyled once in `base.css` through `::file-selector-button`.
- **A fold is a details element:** `core/ui/Fold.svelte`, summary in Game Buddy at `--text-lg`, chevron in the accent.
- **A row of modes is separate pills**, not one slab. Each is a `--surface-2` pill. The active one takes the family accent. Six options wrap. A strip never scrolls sideways.
- **Chrome rows fold.** The player strip and tool row are one quiet line that opens into chips.

## 4. Marks and doodles

A mark belongs to its owner: one 24 px grid, one 1.8 px stroke, round caps and joins. Dots may be filled. Nothing else is. `src/core/ui/icons.ts` holds only the shell's four marks (`sound`, `notes`, `muted`, `gear`).

Each tool keeps its drawing in `src/tools/<id>/icon.ts`, imported by `meta.ts`. Deleting the tool deletes the mark. A bundled template keeps `<id>.icon.svg` beside its `.gamebuddy` and names it with `icon:`. An imported template may pair an image named like `icon:` or like the file. It renders through `<img>`.

Template marks are their own chunk (`core/ui/marks.svelte.ts`): a list paints the name and reserved slot immediately, and the 86 drawings arrive after first paint from `template-icons.generated.ts`. Nothing in start-up imports them. Pandaqi templates keep their drawings in `src/data/templates/pandaqi/`.

**Layout:** on a gallery card and on home, the mark and name are one flex row, centred, so the title sits beside the mark. On a tool screen the mark is large and above the title, because it is the screen's identity.

`src/core/ui/doodles.ts` holds the decorative woodland set as inline SVG drawn from tokens. Decorative SVG is `aria-hidden`.

**The app's own art** is four bitmaps: the badge (`brand-mark.ts`), the room behind the home hero (`home-art.css`), and `public/icon.webp` with `public/icon-192.png` for the tab and installed app. The first two are data URLs in the bundle so the single file works from `file://`. The icons need real URLs because a browser asks for a favicon by URL.

No emoji as UI. No new raster images except the brand art above. New marks use the same grid, stroke and `currentColor` only, so they work on every surface and in both themes.

## 5. Motion

Playful, short, and always ending in a correct static state.

| Token | Time | Use |
|-------|------|-----|
| `--motion-pop` | 120 ms | A tap: the key presses down |
| `--motion-settle` | 200 ms | A state change: a sheet arrives |
| `--motion-reveal` | 280 ms | A secret: the cover lifts |
| `--motion-bounce` | 340 ms | One-shot entrance |

`--ease-bounce` overshoots slightly. `--ease-out` settles. Entrances use `bloom` or `pop-in`, run once, and shelf tiles stagger in 18 ms steps. Switching tool tabs remounts and blooms the tool. The fold chevron turns with the bounce. Nothing animates continuously. `prefers-reduced-motion` and the in-app override remove all of it. Confetti appears once, for a finished game with a winner, and not under reduced motion. Dice and the coin change instantly.

## 6. Layout and hierarchy

- **Home** opens with a hero: the painting of the room behind the words at 55% opacity, blurred in the file and faded out, with a paper cloud between art and copy so the title keeps its contrast. Then the kicker pill and "Game night, sorted." at `clamp(3rem, 12vw, 5.5rem)` in `--forest`. A resume card follows when a game is saved.
- **Full-bleed means the page's own box.** The page has no column of its own. Each block carries the 60 rem column and gutter, and the hero art spans `left: 0; right: 0`. Nothing measures against `100vw`, which counts a classic scrollbar and causes sideways scroll.
- **The shelf:** two tools per row on a phone, three on a tablet, four on a wide screen. Each tile is a wash-to-surface gradient, a 54 px mark, the name and one line of blurb.
- **A session** is a slim header (home badge, game name, turn guide, menu), a one-line seat bar, and one row of tool tabs that scrolls sideways. Then the tool owns the screen. The app header is not drawn; its actions live in the menu. A template opens on its rules, listed first. Tools that do not use players do not show the seat bar. No panel around the tool.
- **The stage:** the primary readout sits in the upper third at 40–72 px, controls within thumb reach, everything secondary behind a fold, sheet or menu. Fold a control that is not needed for the next tap.
- Sections stack with air, not rules. Wide tables may scroll inside their wrapper, never the page. Layout works at 320 px and at 200% zoom with no horizontal page scroll.

## 7. Modes and print

- **Light** is cream paper under a lantern. **Dark** is a dim room: warm charcoal, pastel accents, warm off-white text, never pure white on pure black.
- **Table mode** is a phone lying flat: 1.25× type, thicker targets, dim text raised to full ink, shell header hidden on a session screen.
- **Huge mode** goes one step further for a large screen or low vision. It raises type and space and strengthens dim text. It never hides a control. With both on, huge wins.
- **Print** is ink on white: no grain, no shadows, no chrome, hairlines instead of accent fills, `11pt` body. Score sheets, brackets and rules must read in black and white.

## 8. Contrast (measured)

Measured with WCAG relative luminance. Text at 4.5:1, large text and UI edges at 3:1.

| Pair | Light | Dark |
|------|-------|------|
| ink on surface | 14.4 | 13.9 |
| ink on paper | 13.5 | 15.3 |
| dim on surface | 6.2 | 9.1 |
| dim on surface-2 | 5.3 | 8.1 |
| faint on surface | 5.5 | 5.6 |
| forest on paper (titles) | 7.1 | 10.3 |
| on-accent on each family accent | 4.9 – 6.8 | 7.8 – 10.2 |
| family accent as text on surface | 4.9 – 6.8 | 7.8 – 10.2 |
| danger on surface | 6.4 | 7.8 |
| focus ring on paper | 7.1 | 10.0 |
| initials on each seat dot (`seatVars()`) | 4.5 – 14.5 | 4.5 – 14.5 |

The tightest values are deliberate: honey (`time`) and the faint captions. If you change a token, re-measure it and update this table in the same change.

## 9. Restyling a tool

1. Root element: `class="<tool>"`. The session sets `data-family`.
2. Use the shared primitives from `components.css`: `.panel`, `.block`, `.stage`, `.row`, `.field`, `.modes`, `.wide`, `.primary`, `.ghost`, `.check`, `.dim`, `.small`, `.hint`, `.history`, tables, `.fold`. Do not redefine them.
3. One primary accent key, at the bottom on a phone. Secondary actions are quiet fills or folds.
4. Readout in `--font-display`, tabular numerals, at least `--text-xl`, first and biggest.
5. Empty state through `core/ui/EmptyState.svelte`, with a warm sentence and one action.
6. No new keyframes. Use the press, entrance and fold you inherit.
7. Check light, dark, table mode, 320 px, 200% zoom and print.
8. Run `bun run check`. The build prints the gzipped size.

## 10. Do and don't

| Do | Don't |
|----|-------|
| One loud readout, huge Game Buddy, family accent | Three equal-weight cards |
| Fills, space, warm shadows | Borders, outlines, boxes inside boxes |
| Air between sections | Divider lines between everything |
| Fold what is not needed for the next tap | Show every setting at once |
| One accent per screen | A rainbow of accents in one tool |
| Bouncy one-shot entrances | Looping or spinning anything |
| Empty states that say what to do next | "No data" |
| Marks drawn on one grid | Emoji, icon fonts, raster art |

## 11. Theme files

A `.gamebuddy-theme` restyles colours, fonts, radii and header chrome without CSS. It writes the tokens above as custom properties on `:root`, validates every key against a fixed list, and can set `dark-` values. Nothing in a view knows it exists: keep using tokens and a theme keeps working. See [Theme format](./theme-format.md).

## 12. Copy

Warm, direct, concrete, short. Address the player as "you" and the table as "we". One aside after a dash is plenty. An exclamation mark belongs in a celebration, never in an error. Say what happened, then what to do next.

| Instead of | Write |
|------------|-------|
| "Random number generator with configurable parameters" | "Settle it: numbers, lists, teams, seats or who goes first." |
| "Error: invalid template syntax on line 4" | "Line 4 is not a setting this build knows. Fix the name, or delete the line." |
| "No data available" | "Nothing here yet. Add a player and the score pad wakes up." |
