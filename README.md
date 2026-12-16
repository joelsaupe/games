# Sock Fort Games

Homemade games for phones and tablets, hosted on GitHub Pages.
The landing page (`index.html`) lists every game; each game lives in its own folder
and installs as its own app.

```
index.html          landing page (game list is the GAMES array near the bottom)
assets/             landing-page art and icon
_template/          starter files for a new game
rink-duel/          Rink Duel (hockey)
bath-bedtime/       Bath & Bedtime (toddlers)
detour/             Detour (maze tower defense)
peekaboo-pairs/     Peekaboo Pairs (toddler memory game)
  index.html  sw.js  manifest.webmanifest  icons/
.nojekyll           tells Pages to serve files as-is
CLAUDE.md           house rules Claude reads before working on this repo
```

## Hosting

Settings → Pages → **Deploy from a branch** → `main`, `/ (root)`.
Every push to `main` goes live within a minute or two.

## Adding a game

The full checklist is in `CLAUDE.md`. In short:

1. Copy `_template/` to a new folder, e.g. `my-game/`, and fill in the name. It already has
   `index.html`, `manifest.webmanifest` (`start_url` and `scope` set to `./`) and `sw.js`.
2. Give the service worker a cache name unique to the game (e.g. `my-game-v1`), and only
   delete caches with that prefix when it activates. All games share one website, so a
   worker that clears every cache would wipe the other games' offline copies.
3. Use storage keys unique to the game (Rink Duel uses `rinkduel` and `rinkduel-career`).
4. Add an entry to the `GAMES` list in the landing page's `index.html` and a screenshot in `assets/`.
   Give it a `category` (Toddlers, Sports, ...); the landing page builds its filter buttons from these.
   The first entry shows first. Give it `players` (like `[1,2]`) for the Two players filter.

## Updating a game

Change the files in its folder and bump the version in its `sw.js`
(Rink Duel: `const V = 'rink-duel-v10'`). Installed copies pick up the new version on
their own, usually by the second launch.
