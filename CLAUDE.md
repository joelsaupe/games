# Sock Fort Games: notes for Claude

Joel's personal collection of homemade games for phone and tablet. Each game is an
installable, offline web app (PWA). The site is hosted on GitHub Pages at https://sockfort.games/
(custom domain; the old https://joelsaupe.github.io/games/ forwards there) and is personal and
non-commercial.

**Every push to `main` goes live in 1–2 minutes.** Test before you push.

## Layout

```
index.html        landing page; the game list is the GAMES array near the bottom
sw.js             landing page's own service worker (see below); games have their own
manifest.webmanifest  makes the landing page installable as "Sock Fort" (icons in assets/)
assets/           landing-page art (one screenshot per game) and favicon
_template/        starter files for a new game (copy it, don't edit it in place)
rink-duel/        Rink Duel (hockey). Each game folder holds index.html, sw.js,
                  manifest.webmanifest and icons/
golazo/           Golazo (11-a-side soccer seen from the stands: matches, seasons, penalties, training)
bath-bedtime/     Bath & Bedtime (toddlers), plus voice/ for optional recorded voice clips
detour/           Detour (tower defense where your towers are the maze; Meadow and Crossroads maps)
neck-and-neck/    Neck & Neck (giraffe math runner: pick topics, grab the right answer)
peekaboo-pairs/   Peekaboo Pairs (toddler memory game), plus voice/ for optional recorded voice clips
.nojekyll         serve files as-is (keep it)
CNAME             the custom domain, sockfort.games (GitHub Pages reads it; keep it)
```

## Rules for every change

- **Stay in your lane.** Change only the game you were asked about, plus that game's GAMES
  entry and screenshot. Other sessions may be working on other games at the same time.
- **Never rename or move a game folder.** Installed home-screen apps and shared links point
  at that URL; changing it breaks them.
- **Use relative paths only** (`sw.js`, `icons/icon-192.png`, `../` for the landing page).
  The site has lived under `/games/` before, so a path that starts with `/` can break.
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
- Keep the "More games" link (it goes to `../` and only shows on sockfort.games or github.io).

## Landing page notes

- `sw.js` at the root only handles the landing page and `assets/`; it ignores the game folders,
  so each game's own worker stays in charge there. It is network first, so a pushed landing page
  shows up the next time it's opened (and works offline from its saved copy). Keep it that way.
  Bump its `site-v<N>` only when you change the files it pre-caches.
- Opened while online, the landing page registers every game's own service worker (one per `GAMES`
  slug, `<slug>/sw.js` with scope `<slug>/`) and calls `update()` on ones it already has, so installing
  the Sock Fort app saves every game for offline play. It also fetches each card picture so the root
  worker keeps a copy. Offline, it shows a banner, and each card says "Ready offline" or "Needs
  internet" (dimmed; a tap explains instead of opening a browser error page). "Ready" means
  `caches.match('<slug>/')` finds the game, so every game's worker must keep `'./'` in `CORE`
  (the template does).
- The site is called Sock Fort Games (`SITE.name` in `index.html`). Its icon is `assets/icon.svg`;
  `assets/app-icon-*.png` and `assets/apple-touch-icon.png` are rendered from it (the maskable one
  keeps the art in the middle 80%). Redraw the PNGs if the SVG changes.
- Opened from a Home Screen, the page reloads itself after being away more than five minutes,
  because iOS resumes Home Screen apps as they were.
- Look: the inside of the sock fort at night. A plum blanket ceiling with faint polka dots, a string of lights
  across the top (`drawLights()`, bulbs light up one by one on load, then twinkle on their own
  rhythm (`.tw`, `--t` and `--d` per bulb), and blink fast during Surprise me), and each game
  taped up as a photo (`.snap`, tape in the game's `accent`). Font: Baloo 2. Everything is centered, and every
  game should fit on the first screen of a phone (390×844 portrait, 844×390 and 667×375 landscape) and an
  upright tablet (two by two, or three across once more than four games show: `body.many`, set in `apply()`, also
  shortens phone photos and fits six in a row on a phone on its side); check those sizes after adding a game. The board's width follows how many
  photos are showing (`--n`, `--tw`), so they stay centered.
- Controls: category chips (from `category`; `#toddlers` etc. in the address opens filtered), Two players
  (games whose `players` includes 2), Surprise me (a spotlight hops across the photos and offers the one it
  lands on), and Get the app (the browser's install prompt where there is one, otherwise the how-to sheet).
  The photo of the game last opened from here says "Played last" (`sockfort-home` in localStorage).

## Rink Duel notes

- Wi-Fi play ("Two devices") is host-authoritative: the host runs the simulation, the guest
  sends stick and button input and draws snapshots the host streams over WebRTC. Devices
  pair by scanning QR codes (a small QR encoder and camera decoder are built into the file),
  with no server and no internet.
- If you change any network message or snapshot field, bump `PROTO` in `rink-duel/index.html`
  so mismatched versions refuse to connect instead of misbehaving.
- Real player names live in the `ROS` table in `rink-duel/index.html` (two skaters and the No. 1
  goalie per team, 2026-27) and `SUBS` (two subs per team, picked from players on that team in December 2026
  with their current numbers). Update them when rosters change; custom teams get made-up names. No two skaters
  on a team may share a last name: goals are credited by last name.
- Five players per team: `rosterOf()` returns four skaters (two starters, then two subs) and a goalie. In a game
  `G.T[T].ros` holds the four, `on` says who wears on-ice slots 0 and 1, `bench` is the queue, `shift` and `chg`
  run line changes (`lineChanges()`, `doChange()`, `wear()` copies name, number and skill multipliers onto
  the on-ice skater object). The skater a human controls never changes on his own; the other one (and both of
  the computer's, one at a time) changes when his shift is up and the puck is away from his end, at the bench door
  (`benchXY()`), or on the spot at a faceoff. Shift length is `shiftLen()`; Settings `lc` turns changes off.
  Shootout shooters rotate through the four. The snapshot carries each skater's `pid` (`PROTO` 6).
- `window.RD` exposes test hooks (game state, network, QR, ratings, career credits) for Playwright tests.
- Ratings and skills: `TR` holds each NHL team's rating. `genSquad()` builds a team's players from a rating
  (styles and star bonuses in `PRO`, goalie bonuses in `GKB`, recentered so the team averages its rating);
  `squadOf()` returns a custom team's own players instead. Skaters have `ska sht pas def`, goalies
  `ref pos reb`; team rating is `sqOvr()` (weights `SQW`: starters .25 each, subs .1 each, goalie .3; subs are
  built `SUBK` points weaker before recentering). `applySquad()` turns skills into per-player multipliers that are
  exactly 1 at 80, so an 80 team plays like the game did before ratings. Abilities (`ABIL`) switch on at a
  skill mark for everyone. Ratings apply in Play the computer (Settings `rat`, on by default) and always in
  Career; two players on one device, Wi-Fi and the menu demo stay neutral.
- Custom teams can carry players (`pl`: four skaters and a goalie with names, numbers and skills, checked by
  `mkPl()`); the editor gives every skill 70 and a 190-point pool (`PBASE`, `POOL`, 60 to 90 per skill).
  `mkPl()` gives a two-skater `pl` from before subs two made-up subs at `OLDSUB`. Older custom teams without
  `pl` play as an even 80 with subs at 76. `pl` travels over Wi-Fi in `teamWire`.
- Career saves are `v: 3`: `dev` (your five players' skills), `cr` and `crT` (credits to spend and earned), `cnt`
  and `ach` (milestone counts and tiers paid, see `ACH`), `sa` (season awards, `SAW`), `ps` (goals per
  skater, shutouts) and `news`. `upgradeCareer()` converts a `v: 1` save and pays credits for its history; a
  `v: 2` save gets its team's two subs (built from its rating) and a credit bonus on load.
  Credits buy skill points at `costOf()` (8% more per point). All rewards are scaled by `CRK` (1.8) so five
  players take about as long as three did. Pacing was checked with a scripted career: a perfect run takes Utah
  to 99 in about 9 to 10 seasons of 16 games; a strong but imperfect one about 14.
  Re-check with a script after changing costs or rewards.
- Goalies react to any loose puck headed on net (`coming` in `goalies()`), not only to shots, and the computer's
  passes always go to its teammate (only a human's stick aims a pass into open ice).
- Goalie control (Settings `gc`, off by default, carried in the game's rules as `G.R.gc`): double-tap Switch
  within 0.4 s while the puck is in your end (`inOwnEnd()`) to take your goalie (`startGC()`, `t.gc`). The stick
  moves him in the crease, Shoot dives (`g.dive`, a longer `g.half`, then `g.rec`), Switch goes back
  (`endGC()`); holding the puck, Pass clears to a teammate and Shoot fires it up ice. Control returns to a
  skater when the puck leaves your end, a teammate takes it, the goalie clears it, or at any faceoff. The
  snapshot carries `t.gc` and the goalie's `half`.
- What's new: `NEWS` in `rink-duel/index.html` is the player-facing changelog, newest first. **When you ship
  something players would notice, add an entry at the top with the next `v`** (date, a short title, a few
  plain bullets). On load, players see every entry newer than `S.seen`; "Got it" sets it to the newest.
  Brand-new players start caught up and see nothing. The home screen's What's new button shows the full list.

## Golazo notes

- 11-a-side soccer filmed from the stands. World x runs along the pitch (goals at x = ±52.5), y across it (-34 is the
  near touchline at the bottom of the screen, +34 the far one), z up; all in metres. `proj(x,y,z)` is the broadcast camera
  (fixed tilt, slides along x with the ball, `CM.pan` tilts it up and down); `layout()` picks how many metres show
  (`LY.vis`) and zooms tablets in until the pitch fills the height. The input stick is screen-relative: `inp.my` is
  positive for up, which is world +y. Team 0 attacks +x in the first half; `G.T[T].dir` flips at half-time and in
  extra time. `ax(T,x)` gives x in a team's attacking frame.
- Clubs: `TEAMS` holds the 2026-27 Premier League (20) and Championship (24) with real names, our own ratings (`r`)
  and kits (`k` home, `a` away: style s/v/h/l/a, shirt, second colour, shorts, socks). Badges are made-up monogram
  circles. Players have made-up names, seeded per club (`squad()`), in a 4-3-3 (`FORM`). Skills become multipliers
  that are 1 at 75 (`mods()`); two-player and Wi-Fi games are neutral. `chooseKits()` swaps the away side into its
  away kit on a clash and gives each keeper a colour nobody else wears. Update `TEAMS` when the divisions change.
- Engine (`c_engine` section): fixed 120 Hz step. The ball is 3D with rolling friction (`C0`, `C1`, `rollV0()` for
  pass speeds) and bounces. `touch()` decides a first touch (control, header, volley, block, interception). Shots
  call `gkReact()`, which works out where and when the ball crosses the line and rolls whether the keeper gets there
  (`G.gkPlan`, resolved in `gkPlanCheck()`; he can't also grab it on the way past). Computer players: `aiTeam()` (one
  chaser presses or collects, one covers, the rest hold `homeSpot()` shape, forwards run in behind, everyone attacks a
  cross) and `carrierAI()` (dribble into space; shoot, cross or pass when it helps). Difficulty is `DIFF`; a human's
  teammates always use `MATE`. Checked with scripted players through `window.GZ`: a simple bot beats Easy comfortably,
  edges Normal and usually loses on Hard. Re-check after changing numbers.
- Controls: a floating stick plus Shoot (hold for power), Pass and Lob (hold for a long ball; a cross from the wing,
  a chip near goal). Without the ball they become Tackle, Switch and Slide. Shoot pressed while a ball comes in heads
  or volleys it. A receiver runs onto a lofted ball unless you steer him away. Set pieces (`stopPlay()` → `deadStep()`
  → `spStep()`/`spHuman()`): throw-ins, corners, goal kicks, free kicks with a wall. Fouls (Settings `fouls`) give free
  kicks, cards and penalties; offside (Settings `offside`) is off by default.
- Penalties are their own scene (`G.pk`, `drawPK()`): the camera sits behind the taker (`PC`, `pp()`). The taker aims
  with the stick, holds Shoot for power (over 0.84 starts sailing over) and lets go. A human keeper slides along the
  line and dives with Shoot; the computer taker goes the other way if the keeper dives early (`PKD`). Saves are
  geometric (`pkBody()` is the keeper's body in the goal plane). The background is drawn once per layout (`PKBG`).
  Shootouts (`startShootout()`, `G.so`): five each, then sudden death, takers in order of shooting skill.
- Season (`golazo-season` in storage, `C`, `v: 1`): your division's matchdays make the calendar, with FA Cup and League
  Cup rounds slotted in (`CUPAT`); the other division is simulated in step. Cups: the 24 Championship clubs play a
  first round, then 32 remain. End of season: bottom three of the Premier League go down; the top two of the
  Championship go up with the playoff winner (5th v 8th and 6th v 7th, the winners meet 3rd and 4th, then a final; all
  one game here). Cup and playoff draws go to extra time and penalties. `startNextSeason()` swaps the clubs and nudges
  ratings. The Championship is the bottom division here, so nobody goes down from it.
- Training (`LESSONS`, `TUTS`): drills on the real engine. Each sets up players with `only()`/`put()`/`giveBall()`
  (`p.anchor` pins a player in place), counts events from `tev()`, and resets with `later()`, which runs on the game
  clock. Every lesson was finished by a scripted player; rerun that after changing a lesson.
- Wi-Fi works like Rink Duel (QR pairing, host runs the game). `snap()`/`applySnap()` are also what goal replays are made
  of. If you change a snapshot field or message, bump `PROTO` in `golazo/index.html`. Its QR codes start with byte
  0x47, so Rink Duel and Golazo codes can't be mixed up.
- Storage keys `golazo` (settings, finished lessons) and `golazo-season`; caches `golazo-v*`. `NEWS` is the What's new
  list (same rules as Rink Duel). `window.GZ` exposes test hooks; `G.dbg(kind, a, b)` sees every game event.
- The source is one file; it was written as parts and joined, but edit `golazo/index.html` directly.

## Bath & Bedtime notes

- It's for a 2-year-old: nothing can be lost or failed, there are no timers and no text to read,
  and every tap does something. When she seems stuck (no tap and no progress for `GUIDE_WAIT`
  seconds), a glowing ring and a tapping hand show what to touch next and a dotted arrow shows
  where a dragged piece goes (`guide()`, drawn on the canvas; every scene sets it each frame, and
  `progress()` resets the wait). Narration is optional and off by default. Keep it that way.
- Each friend goes yard → bath (scrub, rinse, dry, then brush teeth) → pajamas → bed. Teeth and
  pajamas are drag and drop (`makeItem`): a piece let go anywhere else floats home, and after two
  misses or two taps it glides partway to its target to show the way; after two misses any drop
  counts. Once a shirt and pants are on, a green check appears and she taps it to confirm the
  outfit (she can still swap until then). The chosen pajamas (`G.pj`) stay on in bed and in the
  goodnight scene.
- Settings sit behind a press-and-hold on the moon button (a grown-up gate). The "More games"
  link is on the start screen (press and hold, like the moon) and inside that panel, never on
  screen mid-game, so little hands can't leave the game.
- After all four friends are asleep it plays a lullaby, wakes everyone up in the morning and starts
  over by itself; no grown-up is needed.
- Spoken lines use the device's speech voice unless `voice/manifest.json` lists recorded clips,
  made on a Mac by `bath-bedtime/voice/make-voice.sh` (instructions inside). Every spoken line
  must be listed in `allPhrases()` in `bath-bedtime/index.html`; when you add or change one,
  regenerate `voice/phrases.txt` from `BB.phrases()` and tell Joel to rerun the script.
- Background music is three original 8-bar tunes (`SONGS`: yard, bath, bed) played by a small
  Web Audio step sequencer; it ducks under the voice and stops at lights-out for the lullaby.
  Sound effects, music and recorded voice all go through one compressor (`bus`), then the output
  gain set by the grown-up Volume setting (`VOLS`: Quiet, Medium, Loud), which also scales the
  speech voice. Keep Medium gentle: a phone at low volume should still be quiet.
- On iPhone and iPad the speech voice turns other sound down while it talks, and web audio can go
  quiet after the app is backgrounded. So speech starts a beat after a sound effect, the audio
  context resumes after interruptions and is rebuilt on the next tap after 20+ seconds away.
  Recorded voice clips avoid the speech voice entirely, which is the best fix.
- It owns the `bath-bedtime` storage key and the `bath-bedtime-v*` caches. `window.BB` exposes
  test hooks (scene switching, `scene.dbg()`, spoken lines in `BB.SAID`).

## Peekaboo Pairs notes

- A first memory game for a 2-year-old, built on the same rules as Bath & Bedtime: nothing can be lost, no
  timers, no text she needs to read, and every tap does something (a tap on a matched or open card wiggles it
  and plays its sound again; a tap on empty space sparkles). Narration is optional and off by default.
- Flow: start screen (Play) → theme picker (`THEMES`, one tile each, drawn by `TILE_ART`) → a round → a
  celebration, then the picker comes back by itself. The home button (top left, press and hold) returns to the
  picker; the moon (top right, press and hold) opens the grown-up panel. "More games" is only on the start
  screen (press and hold) and in that panel.
- Themes: Animals, Fairy tales, Colors, Numbers, Shapes, Fruit, Things that go, and Mix it up (`mixItems()`
  takes cards from different themes). Every card (`mk()`) has an `id` unique across themes, a `word`, a spoken
  `say` line, its own sound `snd` (a case in `cardSound()`; colors are xylophone notes `x<Hz>`, numbers ding
  `n<N>` times) and `art` from `ART`. All art is original SVG on a 200×200 grid with the `OL` outline.
  A theme needs at least 6 cards so the 12-card board can be filled.
- Rounds (`startRound()`): deal, then a peek (`peek()`: every card shows for a moment, then "Peekaboo!"; a tap
  ends it early), then play. `G.open` holds face-up cards still waiting for a partner. A tap while two
  mismatched cards are up flips them back at once; a palm landing on several cards flips only one
  (`G.lastFlip`, 230 ms). After two misses in a row, flipping a card makes its partner glow (`hint` class,
  Settings "Helping hints"). The idle guide (ring and tapping hand) shows after `GUIDE_WAIT` seconds with no
  tap, pointing at the partner when one card is up. Timers go through `later()`, which drops anything
  scheduled for an earlier round (`G.rid`).
- Board size: Settings "Cards" is Grow (default: 2 pairs, one more pair after each win, up to 4; resets when
  the app opens) or a fixed 4, 6, 8 or 12 cards. `grid()` picks the column count that gives the biggest cards
  (cards are `CARD_AR` taller than wide), keeping clear of the two corner buttons (`playArea()`).
- Sound: Web Audio only. `cardSound()` (animal calls via `syn()`, horns, bells), `sfx()` for flips, matches,
  misses (soft, never a buzzer) and the win fanfare, and five original tunes in `SONGS` (menu, farm, castle
  waltz with 6 steps a bar, rainbow, parade) on the same step sequencer as Bath & Bedtime. Same `bus`, `VOLS`
  and iOS audio handling as Bath & Bedtime. `SLEN` says how long each card sound lasts so the spoken word
  waits for it.
- Spoken lines: `LINES`, theme names and each card's `say`; `allPhrases()` must list every one. When you add
  or change one, regenerate `voice/phrases.txt` from `PP.phrases()` (format `<pid>|<text>`) and tell Joel to
  rerun `peekaboo-pairs/voice/make-voice.sh`.
- It owns the `peekaboo-pairs` storage key (settings and the last theme) and the `peekaboo-pairs-v*` caches.
  `window.PP` exposes test hooks (`PP.play(theme)`, `PP.endPeek()`, `PP.tap(i)`, `PP.pairOf(i)`, `PP.idle(sec)`,
  `PP.SAID`).

## Detour notes

- Open-field tower defense: there is no road. Aliens path-find around towers, so the player's towers
  form the maze. The grid is 20×12. Levels (`LEVELS`) pick which lanes (`LANES`) are active: Meadow
  has lane a (left portal to the sock fort on the right); Crossroads adds lane b (top to bottom,
  crossing a). On a tall screen the whole board is drawn turned a quarter; the game logic never
  changes, only `setWorld()`, `w2s()` and `s2w()`.
- Routing is one distance field per lane from that lane's exit (`flow()`, Dijkstra, 8 directions, no
  corner cutting), recomputed when a tower is built or sold. Distances must stay `Float64Array`: with
  32-bit floats diagonal distances round down and Dijkstra skips nodes. `check()` refuses any tower
  that would close any lane's route, sits on a gate cell, or lands on or traps an alien.
- Towers (`T`): Wall blocks only and converts into any tower (paying the difference). `hits` says
  ground, air or both (Cannon ground only, Flak air only). Each tower has three upgrade paths
  (`PATHS`: Range, Speed, Power), up to 3 tiers each and `UPCAP` = 6 in total, so two paths can max
  but never all three. `stat()` turns a tower's tiers into numbers. Power 3 unlocks `perk`, which for
  Dart, Frost and Zap beats the alien immune to them (Tank, Frosty, Sparky; see `E[].immune` and
  `canHit()`). Selling refunds in full until the next wave is sent (`t.fresh`), 70% after.
- Aliens (`E`), never "critters": Blob, Zipper, Tank, Saucer (flies straight across, ignores the
  maze), Sparky, Frosty and the Overlord boss. Wave makeup is `waveSpec()`; on Crossroads spawns
  alternate between the two portals.
- UI: the info card (`renderCard()`) shows the picked tower type, or the tapped tower with its
  upgrade paths; it is placed away from the tower. Tapping the wave number opens wave info
  (`openWave()`), tapping an alien shows a toast, and the end screens show `statsHTML()`
  (per-tower damage and kills are tracked in `hit()`).
- Numbers live at the top of the script. They were tuned with a scripted bot playing all 30 waves
  through the `window.DT` hooks (`DT.start(diff, level)`, `DT.place`, `DT.conv`, `DT.up(x, y, path)`,
  `DT.send`, `DT.run(sec)`, which simulates without drawing). Targets: on Meadow, Easy is won without
  leaks even by a sloppy maze, Normal by a decent maze, and Hard needs a strong one. Crossroads is the
  tougher map (more gold, weaker aliens per stream, but two routes to cover). Re-check with a bot after
  changing numbers.
- Menus: the main menu has a card per map with a picture drawn by `drawBoard()` (sample mazes in
  `SAMPLES`; `boardState()` works out the routes on a throwaway board by swapping `G` for a moment)
  and best results per difficulty. There is one main button: "Continue · wave N" when the chosen map
  and difficulty have a saved game (the card then shows that saved board and a "Saved" tag, and the
  difficulty gets a dot), otherwise "Play <map> · <difficulty>". "Start over" under it and Restart on
  the pause screen both need a second tap. How to play has tabs (Basics with a before/after maze
  picture, Towers, Aliens). Everything must fit without scrolling at
  390×844, 844×390 and 667×375 (the overlays scroll only as a fallback).
- Music is an original four-bar loop from a small Web Audio step sequencer (`playStep()`). Its
  intensity comes from `musicWant()`: 0 menu, 1 building, 2 wave, 3 boss on the board, and only
  changes on a bar line. Music (`S.music`, `MUS.gain`, `MUSVOL`) and sound effects (`S.mute`,
  `master`) have separate toggles and share one compressor. Music ducks under the win and lose
  jingles, and the audio context is suspended while the app is hidden.
- Each map and difficulty keeps its own saved game, `detour-run:<level>:<diff>` (`v: 2`), written at
  the start of every wave (`saveRun()`, `loadRun(level, diff)`); an old single `detour-run` save is
  moved over on load. Settings, the last map and difficulty played, and best waves per level and
  difficulty are in `detour`. Caches are `detour-v*`.

## Neck & Neck notes

- Subway Surfers-style math runner. The camera sits high behind the giraffe and looks down (`CAMY`, `PITCH`); every
  shape goes through `P(x, y, z)`, which returns screen x, y and pixels per unit at that point, so tall things are
  drawn corner by corner (`quad`, `bar`). The giraffe's body never leaves the middle lane: only the neck moves
  (`G.lane`, `G.hx`). Things meet it at different depths (`hitZ()`): vines, trees, leaves, number fruit and round
  arches at the head (`ZH`), branches at the neck (`ZN`), logs at the legs.
- The menu picks topics (`S.topics`, at least one): Times tables, Division, Multiples, Factors & primes, Adding &
  subtracting, Fractions (`TOPICS`, each a list of rounds, easiest first; past the end the harder half repeats,
  `topicRound()`). Rounds of 10 (`PER`) take turns between the picked topics. A round is a rule (`rule()`: "Multiples
  of 7", pick the number that fits; `rowNums()` picks tricky wrong ones near a fitting number, or odd ones for primes)
  or questions (`ask()`: "7 × 8", wrong answers from likely mistakes). Every row has three number fruit and exactly
  one is right. The pill at the top (`ruleUI()`) shows the round's rule or the next row's question, with progress.
- Right: +10. All 10 right: +50 (`BONUS`). Leaves in the gaps between rows: +1. Wrong or missed: the right fruit turns
  green, the answer shows at the bottom of the screen (kept low so it never covers the next row), and it counts as a
  bump. Three hearts (`LIVES`, shown in the HUD): every bump, from a wrong answer or an obstacle, costs one
  (`G.strikes`) and the lion steps closer; the third one ends the run. A heart comes back after `HEAL` (12) seconds
  without a bump, and a perfect round gives one back too. Obstacles start in round 2. Best points are kept per topic
  mix (`S.bests`).
- Sound: Web Audio effects plus an original four-bar marimba loop at 112 bpm (`playStep()` in `sfx`; busier while a
  heart is missing). Music (`S.music`) and sound effects (`S.sfx`) have their own switches; the HUD speaker flips both.
- Storage key `neck-and-neck`, caches `neck-and-neck-v*`. `window.NN` exposes test hooks (`start`, `act`, `update`,
  `step`, `ob`, `hitZ`, `TOPICS`, `topicRound`, `rowNums`). Checks used: every topic and level generates rows with
  exactly one right answer; a bot that always answers right gets the bonus every round; random guessing is caught
  within seconds. Rerun those after changing topics or numbers.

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
5. Add an entry to `GAMES` in the root `index.html`. The first entry shows first, with a New
   tag when `isNew` is set, so put a new game first with `isNew:true` and remove `isNew` from the
   game it replaces. Fields: `slug, title, sport, category, isNew, accent, art, alt, players, lede,
   blurb, facts` (`players` lists the player counts it supports, like `[1,2]`; three short facts). `category` sets which filter button on the landing page
   shows the game (Toddlers, Sports so far). Reuse one that fits; a new name adds a new button.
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
