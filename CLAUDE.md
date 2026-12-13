# Game Night: notes for Claude

Joel's personal collection of homemade games for phone and tablet. Each game is an
installable, offline web app (PWA). The site is hosted on GitHub Pages at
https://joelsaupe.github.io/games/ and is personal and non-commercial.

**Every push to `main` goes live in 1–2 minutes.** Test before you push.

## Layout

```
index.html        landing page; the game list is the GAMES array near the bottom
assets/           landing-page art (one screenshot per game) and favicon
_template/        starter files for a new game (copy it, don't edit it in place)
rink-duel/        Rink Duel (hockey). Each game folder holds index.html, sw.js,
                  manifest.webmanifest and icons/
.nojekyll         serve files as-is (keep it)
```

## Rules for every change

- **Stay in your lane.** Change only the game you were asked about, plus that game's GAMES
  entry and screenshot. Other sessions may be working on other games at the same time.
- **Never rename or move a game folder.** Installed home-screen apps and shared links point
  at that URL; changing it breaks them.
- **Use relative paths only** (`sw.js`, `icons/icon-192.png`, `../` for the landing page).
  The site lives under `/games/`, so a path that starts with `/` breaks.
- **Keep each game self-contained:** plain HTML, CSS and JS with no build step, ideally one
  `index.html`. It must work offline after the first load. Google Fonts are fine because
  the service worker caches them; avoid other CDNs.
- **Use original art only.** No real team, league, brand or character logos or likenesses,
  even though this is a personal site. Real team names and colors as text are fine (Rink
  Duel does this, with made-up monogram badges).
- **Namespace storage by slug.** All games share one origin, so prefix every localStorage,
  IndexedDB and cache key with the game's slug. Rink Duel owns `rinkduel`,
  `rinkduel-career` and the `rink-duel-v*` caches.
- **Bump the version in `sw.js` on every change you ship** (`const V = '<slug>-v<N>'`).
  Without that, installed copies keep running the old files.

## House style for games

- Touch first: Pointer Events, big on-screen controls, no page scroll, zoom or text selection.
- Works on iPhone and iPad in portrait and landscape, and respects safe-area insets
  (notch, home bar).
- Local two-player on one device is a favorite where the game allows it, often with a
  1-player vs computer mode and Easy/Normal/Hard. Easy should actually be easy.
- Sound uses Web Audio synth effects (no audio files needed), with a mute setting.
- Keep the "More games" link (it goes to `../` and only shows on github.io).

## Rink Duel notes

- Wi-Fi play ("Two devices") is host-authoritative: the host runs the simulation, the guest
  sends stick and button input and draws snapshots the host streams over WebRTC. Devices
  pair by scanning QR codes (a small QR encoder and camera decoder are built into the file),
  with no server and no internet.
- If you change any network message or snapshot field, bump `PROTO` in `rink-duel/index.html`
  so mismatched versions refuse to connect instead of misbehaving.
- Real player names live in the `ROS` table in `rink-duel/index.html` (two skaters and the No. 1
  goalie per team, 2026-27). Update it when rosters change; custom teams get made-up names.
- `window.RD` exposes test hooks (game state, network, QR) for Playwright tests.

## Adding a new game

1. Pick a slug: lowercase letters, digits and dashes (e.g. `pond-hockey`). Copy
   `_template/` to `<slug>/`, then replace `GAME_SLUG`, `GAME_TITLE` and the colors in all
   three files.
2. Build the game in `<slug>/index.html`. If you add more files, list them in `CORE` in
   `sw.js` so they're cached for offline play.
3. Make the icons: run `python3 _template/make_icons.py <slug> "<letters>" <bg> <accent>`
   (needs Pillow), or draw your own: `icon-192.png`, `icon-512.png`,
   `icon-maskable-512.png` (keep artwork inside the middle 80%) and `apple-touch-icon.png`
   (180×180, no transparency).
4. Save a gameplay screenshot as `assets/<slug>.jpg`, about 1200px wide and landscape-ish.
5. Add an entry to `GAMES` in the root `index.html`. The first entry is the big featured
   game at the top, so put a new game first with `isNew:true` and remove `isNew` from the
   game it replaces. Fields: `slug, title, sport, isNew, accent, art, alt, lede, blurb,
   facts` (three short facts).
6. Test (below), then commit and push.

## Testing

From the repo root, run `python3 -m http.server 8000` and open
`http://localhost:8000/<slug>/`. Check that:

- there are no console errors
- it looks right at phone portrait (390×844), phone landscape (844×390) and tablet
  (1024×1366) sizes; use Playwright with touch emulation if it's available
- once the service worker is active, a reload with the network off still works
- the landing page shows the new card and its links open the game

## Git

- Run `git pull --rebase` before you push, since other sessions may have pushed.
- Commit straight to `main` unless Joel asks for a branch or a pull request.
- Write commit messages as `<slug>: what changed`, or `site: ...` for the landing page.
