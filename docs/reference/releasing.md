# Releasing

> For the maintainer. It assumes the repository, Bun, npm access and a Cloudflare Pages project.

One source builds three artifacts: the hosted app, a page-per-tool site build, and one self-contained offline file. The npm package ships the built app. CI runs the gate, cuts GitHub releases and publishes npm. Cloudflare Pages builds the hosted app on every push to `main` and serves it at buddy.pandaqi.com.

## 1. Build and check

```bash
bun install
bun run gen          # only after adding a tool, template or language
bun run check        # gen --check, typecheck, tests, template lint, build
```

`bun run check` must pass. It fails on a stale manifest, a type error, an accessibility warning, a failing test, a template lint error or a size regression.

| Artifact | Use |
|----------|-----|
| `dist/index.html`, `app.js`, `app.css`, `chunks/`, `fonts/` | Hosted build |
| `dist/pq-game-buddy.html` | One file, works from `file://` |
| `dist/<tool>/index.html`, `dist/template/<id>/index.html` | Only with `build:site` |
| `dist/templates.json` | Catalogue that pandaqi.com checks its links against |
| `dist/manifest.webmanifest`, `sw.js`, icons, `og.jpg`, `sitemap.xml` | Hosted install and link previews |
| `dist/size.json` | Size report for `bun run size` |

Do not ship source maps, `node_modules`, `vault/` or `tests/`. The service worker is network-first with a cache fallback. Bump `CACHE` in `public/sw.js` when the caching strategy changes.

## 2. Version

Semantic versioning. `package.json` is the only place the number is written. `bun run gen` copies it into `src/core/version.generated.ts`.

- **patch:** a fix with no new surface.
- **minor:** a tool, template, language, screen, file format or setting.
- **major:** a change to the template format, a saved session's shape or a route.

Do not bump the number in your own commit. The release workflow bumps it when you run the workflow by hand, as section 3 describes. You do not tag by hand either.

## 3. GitHub release and npm

`.github/workflows/release.yml` releases only when you start it by hand. A push to `main` never publishes anything.

1. Run `bun run check` and make it pass.
2. Open GitHub and go to **Actions → Release → Run workflow**.
3. Choose the default branch and choose `patch`, `minor` or `major`.
4. Start the run and wait for it.

The run does this:

- installs with Bun. It builds nothing yet, because the number in `package.json` still has to change and every build writes that number into the app.
- reads `package.json`. If `@pandaqi/pq-game-buddy@<version>` is already on npm, it bumps the number. If the version is new, it keeps it, so the first release is the version in the file and not the one after it.
- runs `bun run gen`, so `src/core/version.generated.ts` has the new number, then commits both files as `Release v<version>` and tags `v<version>`.
- builds the three downloads after the bump, so all three carry the new version: the hosted build (its own run, because the hosted zip must not carry the tool pages), the site build and the single file. It stops if a file is missing or empty, before anything is pushed.
- pushes the commit and the tag.
- publishes to npm.
- creates the GitHub Release `v<version>`, with the notes GitHub writes, and attaches the three downloads:

| Download | What it is |
| --- | --- |
| `pq-game-buddy.html` | The whole app in one file. Double-click it: it works from disk, offline. It keeps this version-free name so the stable link `https://github.com/Pandaqi/pq-game-buddy/releases/latest/download/pq-game-buddy.html` always serves the newest one. |
| `pq-game-buddy-<version>-hosted.zip` | The hosted build. Serve the folder from any static host. |
| `pq-game-buddy-<version>-site.zip` | The hosted build plus a page per tool and per template, a sitemap and the template catalogue. |

A run that fails before the push leaves no release and no tag behind. Run it again; the version only changes once it is on npm.

The repository needs three settings:

- Actions enabled.
- workflow permissions set to "Read and write".
- an `NPM_TOKEN` repository secret, described in section 4.

## 4. The npm token

The package is `@pandaqi/pq-game-buddy`, public. `package.json` sets `publishConfig.access`, `files` and a `prepack` build, so `npm publish` packs only `bin/`, `dist/`, the docs, `AGENTS.md` and the licence, and builds `dist/` first.

The workflow authenticates with a repository secret named `NPM_TOKEN`. Create a **granular access token** on npmjs.com:

- **Read and write** access to `@pandaqi/pq-game-buddy` (or to the `@pandaqi` scope).
- **Bypass two-factor authentication** enabled. Without it, npm rejects CI publishes with the 2FA error.
- No IP allowlist, or an allowlist that includes GitHub-hosted runners. The runner addresses change, so leaving the token unrestricted is simplest.

Then open GitHub → **Settings → Secrets and variables → Actions → New repository secret**, name it `NPM_TOKEN`, and paste the token. The workflow exposes it only to the publish step. Never put the token in this repository.

For a local publish, authenticate once as the account that owns the `@pandaqi` scope. `bunx npm login` works with Bun alone. With npm installed, `npm login` is the same. Alternatively, create a token and add it to your own `~/.npmrc`:

```
//registry.npmjs.org/:_authToken=<your token>
```

Then, from the repository root:

```bash
bun pm pack --dry-run     # list the files and size first
bun publish               # access is public through publishConfig; 2FA may ask for a code
bunx npm view @pandaqi/pq-game-buddy version
```

`npm publish` works too if npm is installed. Both run `prepack`, which runs `bun run build`.

The launcher (`npx pq-game-buddy`) opens `dist/pq-game-buddy.html`. `--path` prints its path.

## 5. Verify a downloaded copy

Open `dist/pq-game-buddy.html` directly from disk:

- home renders and the tool shelf works.
- a timer starts and catches up after switching tabs.
- a template opens, the score pad accepts a number, undo works.
- finishing a game writes one log entry.
- `#/selftest` reports no console errors and no network requests.

Repeat in a private window to prove nothing depends on old storage.

## 6. Publish to buddy.pandaqi.com

The app is its own Cloudflare Pages project (`pandaqi-game-buddy`), connected to this repository. A push to `main` runs `bun run build:site` and publishes `dist/`. There is no copy step into pandaqi.com any more. The build command, output directory and `NODE_VERSION` live in the Pages project settings, not in this repository.

1. Push to `main`, then check the deployment under Workers & Pages → `pandaqi-game-buddy`. A failed build shows its log there. A passing one is already live.
2. The canonical origin is `https://buddy.pandaqi.com`: `SITE_ORIGIN` in `scripts/build.ts` writes it into every page head and into `dist/sitemap.xml`. Set `PQGB_ORIGIN` only to build for a preview host.
3. Old links keep working: `pandaqi.com/game-buddy/*` redirects to this origin, and `public/_redirects` sends a `/game-buddy/…` path on this origin to the same page without the prefix.
4. Check the live site over HTTPS: home, one tool, one template, one download.
5. Install the hosted build, open it once online, then go offline and reopen it. Home and the last-used tool must load. Reload while online and confirm the version in Settings changes, proving the worker is network-first.
6. Check the About panel credits the data sources and shows the right version.
7. Open `https://github.com/Pandaqi/pq-game-buddy/releases/latest/download/pq-game-buddy.html` and confirm it downloads a file called `pq-game-buddy.html`.
8. Open `https://buddy.pandaqi.com/sitemap.xml` and one template page. Every URL must answer, and the canonical URL must be the deployed origin. Submit the sitemap once.

## 7. Checks a person must do

These cannot be automated, and none is done until it is actually done.

- **Devices:** Chrome, Firefox, Edge, Safari desktop, iOS Safari and Android Chrome, plus one browser at the Tier A floor (Chrome 87 or Safari 14), portrait and landscape, hosted and `file://`.
- **Screen readers:** VoiceOver and NVDA on timer, score, reveal and turns. Checklist in [Accessibility](./accessibility.md).
- **Contrast:** both themes plus table mode, measured rather than eyeballed.
- **Keyboard only:** one task per tool.
- **First-use test:** five people find a timer, start it, score a round and load a template. Fix what trips them, then repeat with two new people.
- **Low-end phone:** 2018-era Android, 4× CPU throttling. Check time to interactive, memory and long tasks.
- **Second screen:** display mode on a projector or TV, readable at 2 m.
- **Visual check:** table mode on a phone in daylight. 320 px width and 200% zoom in light and dark. Run `bun run build && bun run audit:layout` first: it checks every screen and shelf tool at 320–1280 px for horizontal page scroll.
- **Screenshots:** replace the set in `docs/screenshots/` when the UI changes. Delete any claim the old pictures no longer support.

## 8. After a release

1. Open the hosted build and the downloaded file. Both must load.
2. Load three templates from different families.
3. Start a timer, finish a game, confirm the log entry.
4. Open display mode in a second tab.
5. Print one score sheet.
6. Switch light, dark and table mode. Nothing may scroll the page sideways.
7. Run `#/selftest`: no console errors, no network requests.
8. Check the About panel and the version.

## 9. When something is broken

- **A bundled template fails to load:** release blocker. Fix or remove it. Never ship a file the linter or round-trip test rejects.
- **A user's template fails:** ask for the file, reproduce it in the editor, and add a test for the case.
- **A size regression:** cut code. Do not raise a budget without a written reason and arithmetic (see [Turn guide](./turn-guide.md)).
- **A security report:** there is no server and no account. The realistic areas are storage, URL-fragment parsing and template parsing. Reproduce offline, add a test, then ship.

## 10. Rollback

Keep the previous `dist/` and the previous single file. Rolling back is copying the old folder back. User data is separate. Storage keys are versioned, and sessions do not depend on the build. Never ship a migration that deletes sessions.
