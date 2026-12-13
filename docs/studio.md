# Tengu Studio

One tool for everything about the game's world: maps and rooms, their art and light, animation, effects,
scenes, boss fights and quality checks. It grows by plugins, so any tool can be added later without bolting
it on the side. Asked for by the player on 2026-11-30 ("insanely expanded ... can cover literally everything,
needs to be perfect ... an ever expanding tool with every tool added or can be added in the future"; "if
something is worse u can rework it ... make a waaaaaaay better one that applies to everything").

## Opening it

- From the desktop app's preview: the launch config **studio** (it runs `tools/studio/server.mjs`).
- By hand: `node tools/studio/server.mjs --port 8790 --out C:/Users/admin/tv`, then open
  `http://localhost:8790/tools/studio/` (`?map=hollow4` opens a map straight away).

It's for us only: the desktop build never packs `tools/`, and players never see it.

## How it's built (the rules every part follows)

- **What you see is what the game draws.** The view is the game's own renderer (`drawWorld`) for one world
  (`core/game.js`): a hero, the other players, a dungeon run when the map is a dungeon room. Zoomed in, the
  pieces repaint sharper (their cache picks the size); zoomed out, the map is drawn in game-sized tiles, each
  from a camera spot the game can reach. (Known limit: an overview shows the light pass per game screen, so a
  faint seam can show where tiles meet; at 100% the view is exact.)
- **Light on the machine.** It only draws when something changes, or while you play, animate or simulate.
  Previews (a monster, an effect) are drawn when you pick them, never all at once. Clips are short (2-10 s).
- **Saving goes into the game's data, never its code.** The server saves (and removes) only under
  `src/data/rooms`, `src/data/layouts`, `src/data/pieces`, `src/data/studio` and `docs/studio` (`SAVE_ROOTS`),
  and pictures, clips and reports into the outbox (the tv folder, `studio/<map>/...`). Every edit is undoable
  (`core/history.js`).
- **Fresh code every time.** The server sends no caching headers, so an edited module is never stale.
- **The game only gets fast parts.** Anything the studio makes that the game draws (room dressing, pieces) is
  painted once into cached pictures, like every piece in the game (`render/bossart/kit.js`): no repainting per
  frame, no performance lost.

## The screen

- **Top bar:** the map (any map or dungeon room), Play (F8), Fit / 1:1 / 2x and the zoom, Animate (the room's
  own life runs), Simulate (the world runs: monsters, the other players), HUD (over the view at 100%), Undo /
  Redo, what's open, the pointer's world position, the server light (green: saving works).
- **Rail:** the tools, by group: view, edit, make, check, output. A group's heading folds it away (the studio
  remembers); right-click a tool to pin it to the top; with nothing pinned, the tools opened most sit there.
- **Find (Ctrl+K, or 🔍):** type a bit of a name to jump to any tool, map or action; Enter opens it.
- **Panel:** the open tool's settings.
- **Log** (bottom left): what the studio did and anything that went wrong.
- **Keys:** F8 play/edit, Ctrl+Z / Ctrl+Y undo/redo, F fit, 1 / 2 zoom, L animate, H HUD, X x-ray, P picture.
  Pan: drag with the right or middle button, or hold Space and drag. Zoom: the wheel (about the pointer).
  Alt+click: put the hero there. In the edit tools (Room, Layout), for what you picked: Del deletes, Ctrl+D
  copies, the arrows nudge (Shift: 10), Ctrl+S saves, Esc lets go.

## The tools so far

| Tool | Group | What it does | Replaces |
| --- | --- | --- | --- |
| World and play | view | the map's facts and doors (click to go through), time of day, darkness, light and glow passes, bosses standing or waiting, and the expert play controls (the Play tool's panel: untouchable, autopilot, speed, frame stepping, boss entrances, start over), every shortcut. The map picker, zoom and Play from here are in the top bar (merged 2026-12-01) | `tools/map-shot.html` |
| World map | view | the World maker: the island as the game's world map shows it (drag a place to an empty spot; Shift-drag between two places to join them with a door each way, saved in both layouts; pick a place for its region and levels), and every door as a line (one-way doors with arrows, doors to nowhere in red, maps nothing leads to); click one to open it | (new) |
| Maker guide | make | "Your first area": nine steps from a new map to every check green, each ticking itself from the game's data, one button to the tool for it, the Mochi cheering; the rule book as lesson cards (why, how, and whether the open map keeps it) | (new) |
| Playtests | view | play a room and it's recorded key by key from a fresh start (the same seed, the room anew, the other adventurers too); watch it again, check it (played back fast: does it still end the same?), or film it; saved in the outbox (`studio/plays/`) | (new) |
| Screens | view | the game's screen at 100% with any window open, each window boxed with its size; what's off the screen or over another marked; every window checked alone; where each first opens moved and saved (`src/data/edits/ui.js`) | (new) |
| X-ray | view | over the map: where you can stand, moves between floors (the bots' paths), platforms, ropes, doors and arrivals, spawns, monsters now, life-skill spots, springs, lamps, zones, the game's view, where the HUD covers it, a grid | (new) |
| Play | (inside World and play) | play the map with your keys, untouchable or not, speed, frame stepping, play a boss's entrance (walk in or at once), start the room over | `tools/field-stage.html`, `tools/dungeon-stage.html` (for live checks) |
| Assets | view | every monster (with a preview and where it lives), map (and where it's reached from), scene (play it in its room), sound (play it), effect strip | `tools/mob-gallery.html`, `tools/asset-gallery.html` (for browsing) |
| Audit | check | the whole game at once: every map against the layout checks and every dressed room against its dressing (a moment), the dressed rooms' art judged (seconds each), the worst first, a click to open one, a report into the outbox | checking maps one by one |
| Rules | check | the player's rules in their words, each with the checks that hold it (green: passes on this map; red: fails; and the rules no check holds yet); add a rule as the player gives it | rules kept only in notes |
| Text | check | every line the player reads (about 5,700: scenes, quests, townsfolk, sweethearts, the adventurers, the Mochi diary, items, skills, jobs, monsters, maps) in one searchable list by where it lives; slips marked (placeholders, doubled spaces, close-up lines too long for their panel; notes for no full stop, long lines, a word said twice); a scene's line opens in the Scenes tool; the list saved for a read-through | (new) |
| Before & after | output | a before picture, then a divider to drag across the view as it is now; the pair saved side by side, or a film of the divider sweeping across | (new) |
| Capture | output | a picture of the view, the whole map in one picture, close-up sets (the map in tiles at twice the game's size), a short clip (steady 60 fps MP4) | `tools/canvasrec.js`, the scattered rec-servers and save helpers |
| Room | edit | dress a room: pieces from the library placed in three layers, lights (pools, shade, shafts), life (dust in the light); pick, drag (settles on floors and shelves; Shift: 10 grid), drag a box round things to pick them all (Ctrl: over the walls too; Shift adds), copy, paste, mirror (M), nudge (arrows), reorder ([ ]), every setting, hide/lock layers, composition guides (thirds, the play band); saved kits (several things kept together, put down anywhere, mirrored with M, each piece a new variation so nothing is a stamped copy); Ctrl+S saves into `src/data/rooms/` | hand-placed art in a room's own code |
| Layout | edit | a map's platforms (drag to move, drag an end to stretch), ropes (drag an end or the whole rope), doors (where they stand, where they lead, sealed, hidden; go through one), monster spawns, gathering spots, springs, lamps, the ground line (points: slopes and cliffs), the map's size; what stands on a platform and its ropes follow it, a rope is hung when a jump won't reach; the walk paths worked out again as you go (green: you can get there and back; orange: a dead end; red: nobody can get there), how far above the floor a platform is, the layout checks after every change; Ctrl+S saves into `src/data/layouts/`; put the map's own layout back | editing `data/maps.js` by hand |
| Art | make | paint pieces the way the game paints its own: soft blobs (smoothed through their points, any point a sharp corner), ellipses, brush lines; each painted with a material ramp and tone, its shade side, a rim of light, a gloss, an inner edge, texture (grain, flecks, weave, stripes), a shadow cast on what's under it, soft own-colour ink on the silhouette; symmetry (a half that meets the middle joins its mirror image), details clipped inside a shape, one light for the whole piece, a contact shadow, light it gives off; a reference picture to trace (drop or paste one); the piece at the game's own size as you go; templates (pot, crate, hanging lamp); Ctrl+S saves into `src/data/pieces/`, then put one in the room | hand-coding every prop |
| Colours | make | the material ramps every piece is painted with: edit any of the five steps, make a ramp from one colour, add new ones, checked that each step reads darker; every piece repaints as you go; saved into `src/data/pieces/colours/palettes.js` | editing `paint.js` by hand |
| Animation | make | any monster or boss on the shared rig (137 rigs: every boss, the blank bases and what's built on them) on a stage: its states (idle, walk, attack, hit, beaten, gloat) and its own code moves; its skeleton (every part's joint; click to pick a part, drag to turn it by its own channel); every channel held to a value with a slider; moves made of keys (held channels in time, each eased in: smooth, linear, out, in, hold, back; a face per key), played through the rig's own springs; exact scrubbing (the rig run from the move's start to that frame), tinted onion skins of the keys either side, a jitter meter; Ctrl+S saves into `src/data/moves/` | `tools/boss-rig.html` (for posing and moves) |
| Effects | make | effects made in a real room on a real monster (or at a spot, or at the hero's feet), drawn in the game's own effects pass: layers on a timeline (drag a bar or its ends), each a soft glow, a soft ring (flattened onto the floor or not), sparkles (four-pointed, soft, never specks), a screen flash, or the game's own shapes (star flash, bloom, smear, shards, puffs, sparks, ground spikes); size, showing and turning from start to end on its ease, colours, how many, scatter, spread and rise; faced either way; its drawing time at its busiest; templates (soft hit, heal bloom, ground warning, magic burst, sparkle aura); Ctrl+S saves into `src/data/fx/` | hand-coding one-off effects |
| Scenes | make | every cutscene as its steps in plain words (this room's own first): play it here from the start or from any step; edit any step's lines, faces, moves, camera, timings (every field, or the whole step as text), open a group's steps, add steps (narration, a line, wait, camera, boss acts, close-up line, title, effect, shake, emote, together), copy, move, delete; Ctrl+S saves into `src/data/scenes/`; put back its own steps | editing `data/scenes.js` by hand |
| Boss fights | make | the room's boss fighting the group as in the game (you can't be hurt; speed up to 4x): its phase's casts on a timeline (the wait before each, its cast bar, where it is now), its health and how long it has fought, a log of every cast; each cast's wait and cast time tuned live; Ctrl+S saves into `src/data/fights/` | tuning rotations in code |
| Data | make | items, monsters (stats, drops), quests, townsfolk (lines, shop stock): search, change any field, put a change back; saved into `src/data/edits/<table>.js`, laid over each table's own | editing data files by hand |
| Check | check | scores the map against the player's rules (below), marks every finding on the map, a heat map of plain wall, the room's drawing time with and without its dressing; saves a report (picture with marks, findings) | eyeballing screenshots |
| Stuck finder | check | wanderers play the map with the game's own physics (each heading for floors it hasn't stood on, with a player's jumps, pauses and changes of mind): a heat map of where they went, where anyone got stuck or was held back (a current, a wind), fell out of the world, the floors nobody reached and the ones reached that the checker thinks can't be; one map, or every map in a row (about half a minute) with a report | (new) |
| Balance | check | the monsters' health, attack, experience and loot by level drawn as curves with the ones far off their level's neighbours; money an hour on every hunting map on the money scale, the maps far off the curve; where the levelling pace hits a wall. Reports only: any change goes to the player first | (new) |
| Task placer | edit | a dungeon room's task things (levers, lanterns, books... or the key carriers) checked (can each be got to, spread over the floors, clear of doors and packs, not bunched) and five better placements drafted, drawn over the room; one picked goes in through the Layout tool (its file saves `objects` too) | (new) |
| Map drafts | edit | a map's layout drafted from a description (width, zones bottom up, each with its rows in a style: long floors, split floors, stairs, islands, mixed), its ground shaped (hills, gentle cliffs, flat at the doors, clear of the ledges), its packs placed (one to a floor, disguises and key carriers kept), the hunting flow measured (a hunter farms it: kills a minute, empty walking, doubling back) and small platform changes tried; five options each, drawn small, through the Layout tool | (new) |
| Notes | top bar (📌 Note, N) | the player's feedback pinned to its spot: click the map, type what's wrong, *Pin it*; saved in the outbox (`studio/notes/<id>.json` + a picture of the spot) with the map, place, time of day and what's there (each thing with the files that draw it); pins drawn over the map, marked done when fixed | feedback that had to be guessed at |
| Mochi lab | make | Mochi hatched from their genes as the game hatches them (a garden drawn, three thousand counted by rarity), every coat checked against a plain Mochi (does it stand out), the breeding odds by tier (from one parent, two, against wild), race course drafts with a difficulty curve as a picture and as code | (new) |

## Rooms (step 2)

- **Room data** (`src/data/rooms/<map>.js`, listed in `src/data/rooms/index.js`; the studio writes both):
  `{ map, version, layers: { back, mid, front }, lights, life }`. An item is `{ id, piece, x, y, s, flip, rot, sway,
  p: { settings }, on }` (`on`: what it rests on when that isn't a floor or a shelf, for the checker). A light is
  `{ id, kind: pool | shade | shaft, x, y, r | w, h | len, angle, spread, c, k, flicker, src }` (`src`: what gives
  it, when no piece in the room does). Life is `{ id, kind: 'motes', x, y, w, h, n, size, speed, k }`.
- **Drawn by the game** (`src/render/roomsheet.js`) in three passes of its own drawing (`render/scenery.js`):
  back (after the room's painted back, behind its own props), mid (over its platforms and props: then shade
  and light pools), front (in front of everyone: shafts, dust). Pieces are painted once into cached pictures;
  a room with no dressing costs nothing. Its light pools also lift the game's light pass (`render/scene.js`).
- **The piece library** (`src/render/roompieces/`): structure (wall boards, posts, beams, knee braces, carved
  growth rings, the wall-foot shadow, a braided rug), lights that give light (lantern, candle: their glow is
  where the room's pools come from), furniture and story (shelf, logbooks with their years, pinned note and
  hanging sign with painted lettering, curtains tied back, cushions, teacup, key board, wall peg with a
  nightcap or scarf, dried lavender, moon mobile, framed painting, tally marks), the foreground frame (root,
  beam, quilt edge). Shared paints, wood grain, nails, contact shadows and the stroke lettering (no font, so
  nothing bakes a stand-in) are in `roompieces/paint.js`.
- **Kits** (`src/data/studio/kits.js`, studio data the game never reads): `{ name, from, floor, items: [{ layer,
  piece, dx, dy, s, flip, rot, sway, p }], lights, life }`, places relative to the kit's anchor (the middle of the
  group, on the floor its lowest standing piece stands on). Put down, every piece is copied into the room. The
  first four, from the Watch Loft: cosy lantern corner, timber wall frame, logbook shelf, window drapes.
- **Adding a piece:** one entry in the right file's list (see `roompieces/index.js` for what a piece is:
  `id, name, cat, rests, layer, params, box, build, ink, glow, live, mount, hint`). It appears in the Room
  tool's library at once. Paint it lit from above, own-colour outlines, soft bands for shade and light;
  anything that changes each frame goes in `live` (cheap drawing), never in its picture.
- **The checker** (`tools/studio/core/checks.js`): each check is one entry in `CHECKS` (`kind: pixel` looks at
  the room's art drawn alone; `kind: data` looks at its dressing). It only judges what the game's camera can
  ever show. Today: plain walls, light and shadow, the floor you fight on (busy-ness, readability), depth and
  dressing, everything rests on something, stamped copies, light comes from something, clean floors, indoors
  is indoors, and the drawing time. The data checks also run as tests for every dressed room
  (`tests/rooms.test.js`).
- **The Watch Loft** (hollow4) was the first room dressed with it (2026-11-30): 39/100 before, 90/100 after,
  the dressing costing about half a millisecond a frame.

## Layouts (step 2)

- **Layout data** (`src/data/layouts/<map>.js`, listed in `src/data/layouts/index.js`; the studio writes both):
  `{ map, version, set: { platforms, ropes, portals, spawns, nodes, springs, lamps, terrain, width, height,
  groundY } }`, only the parts that were changed. `data/maps.js` lays each `set` over its map last of all
  (after the builders, the safe-arrival pass and the spot settling), so the edited layout is exactly what the
  game plays. Putting a map's own layout back removes its file.
- **While you edit,** the game forgets what it worked out from the layout (`forgetNav` in `world/nav.js`, which
  also forgets the surfaces in `world/physics.js`; `forgetLayout` in `render/scenery.js`), so the walk paths, the
  standing surfaces and the scenery follow every change at once. Monsters and doors already in the world are from
  before an edit: the tool says so, and re-enters the room (keeping the undo) when you ask or when you play.
- **Ropes** follow the map rule the builders use (`ropeFor` in `data/climb.js`: a ledge more than a jump (80)
  above whatever is under it gets a rope from its middle; `noRope` when it has its own way up).
- **The layout checks** (`tools/studio/core/layoutchecks.js`, also in the checker's score): every floor can be
  reached from a door (jumps, drops, ropes, springs, updrafts) and has a way back; nobody arrives next to a monster
  (440 on your floor, 300 off it, 320 for flyers; dungeon rooms exempt); ropes hang from a platform and reach a
  floor; doors stand on a floor and lead to a real map and door; gathering spots keep their room (120 from doors
  and monsters on their floor, 40 from rope ends, 50 from springs, 110 apart); monsters and spots stand on floors;
  platforms don't overlap or leave the map. Every map in the game passes them with nothing broken, and every
  saved layout with nothing to look at either (`tests/layouts.test.js`).

## Art (step 3)

- **Piece data** (`src/data/pieces/<id>.js`, listed in `src/data/pieces/index.js`; the studio writes both):
  `{ id, name, cat, rests, layer, mount, hint, main, accent, light, contact, glow, shapes }`. A shape is `{ id, name,
  type: path | line | ellipse, pts | e: { cx, cy, rx, ry, a }, soft, sharp: [point indices], mirror, ramp: main |
  accent | <ramp>, tone (0 lit .. 4 deep), shade, rim, gloss, edge, cast, flat, texture, seed, outline, clip
  (inside another shape), alpha, blur, color, w and taper (lines), hidden }`.
- **Painted by the game** (`src/render/roompieces/made.js`, written by hand once) with the shared Painter, into a
  cached picture like every piece: one light for the whole piece (its angle), a body light, the shade side, rim,
  gloss, texture, cast shadows on what's under, soft own-colour ink that only shows on the silhouette (the
  outlines are painted under every fill), a contact shadow where it rests, its glow as the room's light. Each
  made piece is a room piece (`roompieces/index.js`) with its material (and accent) as settings: colour
  variations for free. Deleting one is refused while a room uses it.
- **The bench**: a tool can take over the view with its own stage (`S.stage`: `{ owner, draw, bounds, zoomMax }`,
  drawn with the same pan and zoom; only its owner's marks show), and hear its panel open and close (`onOpen`,
  `onClose`). The animation editor uses the same.

## Animation (step 4)

- **The shared rig** (`render/mobs/rig.js` `makeRig`): a rig's `pose(m, a)` gives goals for its channels (numbers,
  mostly degrees), springs ease each channel to its goal, and its parts are placed from the channels. The studio's
  say over a monster (`globalThis.__tenguRig`, a WeakMap by monster, dev only): `goals(g, m, a)` laid over the
  pose (held channels, still sprung), `exact(S, m, a)` channels set after the springs, `seen({ spec, S, matOf, a,
  base })` every part's place told back. Nothing for any monster it isn't working on.
- **Moves** (`src/data/moves/<monster>.js`, listed in `src/data/moves/index.js`; the studio writes both):
  `{ name: { len, loop, keys: [{ t, ch: { channel: goal }, face, ease }] } }`. Played in the game by giving a
  monster `m.dataMove = { name, at }` (at: when it began, on the world's clock): its goals are laid over the
  rig's pose, blended in over 0.15 s and out over 0.3 s, through the rig's springs (`sampleMove`, `EASES`).
- **Which channel turns a part**: each channel nudged, the parts it turns counted; a part's own channel is the
  one that turns it while turning the fewest others (the shoulder for the arm, not the waist).

## Effects (step 5)

- **Effect data** (`src/data/fx/<id>.js`, listed in `src/data/fx/index.js`; the studio writes both):
  `{ id, name, dur, layers: [{ id, name, kind, t0, t1, x, y, s0, s1, a0, a1, r0, r1, ease, color, core, add, n, seed,
  thick, squash, spread0, spread1, rise, open, from, to, w, hidden }] }`.
- **In the game**: `playMadeFx(world, id, x, y, dir)` (`world/madefx.js`) adds `{ kind: 'made', id, ... }` to the
  world's effects; `render/madefx.js` draws it in `render/effects.js`'s own pass (gradients and paths, no filters:
  a busy one costs about a tenth of a millisecond a frame). Hooking one to a skill, an attack or a scene is a line
  of code where that happens (step 6 plays them from boss fights and scenes).

## Scenes and boss fights (step 6)

- **Scene edits** (`src/data/scenes/<id>.js`, listed in `src/data/scenes/index.js`): the whole edited list of steps,
  laid over the scene's own last of all (`data/story.js`). Editing in the studio changes the game's own scene at
  once (and forgets its cut-down copies for who's there), so playing it plays the edit.
- **Fight tuning** (`src/data/fights/<boss>.js`, listed in `src/data/fights/index.js`): `{ cast: { gap, dur } }`, read
  by `world/bossfight.js` `runRotation` over the rotation's own numbers. What each cast does (its telegraphs) stays
  the boss's code. The studio watches a rotation through `globalThis.__tenguFight` (`tune`, `seen`), dev only.

## Beyond the plan

The player asked for "all of them and even more" (2026-11-30). Built: the World map, Before & after, Text,
Colours, Playtests, Data, Screens, the autopilot (the Play tool's switch: the hero plays a dungeon by itself;
`tools/studio/core/pilot.js`) with the runner's `dungeon <id> [film]` job (each room's time, a film sped up 4x),
the runner's `replay <file> [film]` job, and a new monster from a copy of a blank base:
`node tools/studio/new-monster.mjs <id> "<Name>" <base kind>` (it writes code, so it's a command, not the studio:
it copies the base's module into `src/render/<id>/base.js` untouched but for its imports, writes
`src/render/<id>/index.js` with the plain base, and prints the two lines that put it in the game; it refuses
the player base, which is a reference only).

## The rest (step 7)

- **Sound on frames**: an effect's layer can name a sound (`sound`), heard as the effect reaches that layer
  (`world/madefx.js` `madeFxSounds`, through the world's sounds: `audio/listen.js` plays 'scene' sounds panned to
  where it is). The Effects tool picks from every sound the game has (its recipes and its recorded library), plays
  it to hear, and can play them as the preview loops. (Scenes already have their sound steps.)
- **The player's rules** (`src/data/studio/rules.js`): each `{ id, about, said, when, checks }`.
- **The background runner** (`tools/studio/runner.cjs`, Electron, which the game already has): the studio in a window
  nobody sees, one job, its results into the outbox, then it quits. Jobs: `audit [pixels]`, `check <map>`,
  `picture <map>`, `film <map> <secs>`, `scene <map> <scene> <secs>`, `jitter <monster> <secs>` (and the
  generators' `stuck`, `sheet`, `fuzz`, `flow`, below). Run it with
  `npx electron tools/studio/runner.cjs <job> ...`. A clip being recorded steps the world itself (`S.recording`),
  frame by frame, so films are exact.
- **Templates**: art (pot, crate, hanging lamp), effects (soft hit, heal bloom, ground warning, magic burst,
  sparkle aura), kits (four from the Watch Loft), scene steps (narration, lines, camera, acts, close-ups...).

## Generators (2026-11-30)

The player asked for every procedural tool on the list ("All of them"). The rules every generator keeps: it
drafts, the player picks (nothing generated goes in without a click); many drafts, judged by the studio's own
checks, the best few shown; the same seed gives the same draft; it writes what the editors write (layouts, room
dressing, pieces, effects, moves), so everything stays editable and costs the game nothing extra; the player's
rules are its limits (floors 80 apart, no stamped copies, cute not gross, sparkles not specks, soft ink, calm
fight floors). The shared kit is `tools/studio/core/gen.js` (`rngOf`, `search`, `anneal`, `spread`, `noise1`,
`grow`, `turtle`, `pickW`).

- **Rooms** (Room tool): *Dress it for me* (`core/dress.js`: a timber frame only where the room's own art is plain,
  features on the thirds, small wall stories on the checker's bare-wall cells, things hung only from a beam and
  only over plain wall, a rug only where the floor has nothing of its own; it measures whether the room's own art
  hides the back layer, and holds back in rooms whose art already fills the walls); *Detail the edges*
  (`core/detail.js`: moss and vines from the ledges' undersides, measured in the art, something tiny at a long
  ledge's tip, ferns, stones and flowers in the corners; never on a floor's middle, at a door or over a rope);
  kit variations, sign options, the light planner.
- **Nature pieces** (`render/roompieces/nature.js`, the library's Nature group): vine, moss, flowers, mushrooms,
  fern, little tree, boulder, stones, pebbles, overhang; each grown from its seed (every placement its own).
- **Art** (Art tool, *Generate*: `core/grow.js`): plants, rocks, skies (cloud banks, puffs, sparkle stars; sky
  colours by mood), backdrops (mountains, tree lines, rooftops, rolling hills, farther layers paler), props in
  families (pot, bottle, lantern, crate, books, jar) with hearts and *More like the hearted* (bred and nudged
  settings); every draft judged at the game's size first (`core/readable.js`: tiny, stringy, wiry, flat, a plain
  lump, melting into its wall) and the unreadable ones never shown; a draft opens in the editor as a new piece;
  *Save a picture of it* for painting over. New textures in the painter: bricks, stone blocks, roof tiles,
  scales, leaf clumps, cloth folds. New colour ramps: stone, slate, sand, leaf, sky, peach, butter, coral.
- **Colours** (Colours tool, *An area's colours*: `core/palettes.js`): from one colour, six ramps that go
  together (its own, an accent, a second colour, a wood, a stone, a deep shade), lit warm and shaded cool, soft
  ink, checked to tell apart; seen on real pieces; added as `<name>main`, `<name>accent`...
- **Effects** (Effects tool, *Generate*: `core/fxgen.js`): recipes (an element: nature, water, holy, shadow,
  stars, fire, ice, wind, thunder; a size: a tap, a hit, a big moment; a shape: a burst, a ring, a rise, a
  slash) and particle presets (sparkles, petals, embers, bubbles, motes, plain feathers), on new effect kinds in
  the game's effect painter (`render/madefx.js`: petals, bubbles, embers, motes, feathers).
- **Maps** (Map drafts tool: `core/mapgen.js`, `core/packs.js`, `core/hunt.js`; the World map's *Door planner*:
  `core/doors.js`): layout drafts on the game's own map rules, the ground shaper, the pack placer, the hunting-flow
  scorer (a hunter with the game's fighting; each hunt from the same snapshot of the world, put back after),
  and the door planner (doors to nowhere, arriving at doors that aren't there, one-way doors with the way back
  put in with a click, maps no door reaches, dead ends).
- **Dungeon tasks** (Task placer: `core/tasks.js`): `taskFindings` and `placeTasks` (puzzle-tied things kept in
  their order: each hallway lever before its door).
- **Animation** (Animation tool: `core/movegen.js`): *Draft a move* (an attack from the rig's own idle and attack:
  wind-up the other way, the strike, past it, the settle; timed snappy, as made, lazy, heavy; as exaggerated as
  asked), *Idle life* (glances, sighs and fidgets at uneven times over a long loop), *How loose parts swing*
  (bouncy, heavy, floaty, snappy for the rig's loose channels, saved in `src/data/moves/springs/index.js`, which
  every rig reads first: `render/mobs/rig.js` `SPRING_EDITS`).
- **Boss fights** (Boss fights tool): *Tune the pace* (`core/fightsim.js`: the fight played out at seven paces,
  twice each, with a hero at the dungeon's level built as the job-balance script builds one; length, wins, wipes,
  downs, against 1.5 to 2 minutes; a pace picked is saved as the fight's `_pace`, every wait and cast bar a factor,
  which `world/bossfight.js` reads) and *Telegraph patterns* (`core/telegraphs.js`: sheets of the game's own
  telegraphs in order across a boss floor, for brainstorming).
- **Balance** (Balance tool: `core/balance.js`).
- **Testing**: the Stuck finder (`core/wander.js`), contact sheets (Capture tool: every map in a group at dawn,
  day, dusk and night, a row a map, eight to a page, into `studio/sheets/`), shaken playtests (Playtests tool,
  *Shake it*: `core/shake.js`: keys a frame or two off, a hesitation, stray jumps and swings, other luck; each
  watched for errors, leaving the world, getting stuck, and set against how the recording ended).
- **Mochi** (Mochi lab: `core/mochigen.js`).
- **The runner's new jobs**: `stuck all [runs] [secs]` (or a map), `sheet <all|group|map> [times]`,
  `fuzz <playtest> [n]`, `flow <map> [tries]`; and from the second round `nightly`, `guard [baseline]`,
  `fightfilm <room>`, `sweep all [draws]`. Every job waits for the page's fonts first.
- **Fixed on the way**: the art snapshot the checker judges now draws the town's own pieces too (inns and rooms
  painted as town pieces were judged blind); the studio's map switch leaves a dungeon run the way the game does
  (its hired group goes home, so the next run can form).

### Whole-game checks and simulators (the second round, 2026-11-30)

Nine more, each reporting and never changing a thing on its own:

- **Regression alarms** (`core/regress.js`; runner `nightly [runs] [secs]`): the whole-game audit, the stuck
  finder and the picture guard run one after another, each set against its last run (kept as JSON in the
  outbox: `studio/audit/`, `studio/stuck/`, `studio/guard/`), and an alarms report of only what's new and what's
  gone (`studio/alarms/`). Spots rounded to 60 px, so a wanderer's luck isn't an alarm. The Audit tool shows
  *Since the last audit*, and the Stuck finder's *Every map* lists what's new and gone too.
- **The picture guard** (`core/guard.js`; Before & after tool, *Guard every map*; runner `guard [baseline]`): every
  map's art drawn at a fixed moment, noon, a third of its size (fonts loaded first: lettering drawn before its
  font arrives would differ), kept as a baseline (`studio/guard-base/`); later each map drawn again and compared
  block by block (6 px blocks, a block changed when its colours differ by more than 10 on average). Changed maps
  listed with a picture of where (`studio/guard-diff/`); *That was meant* makes the new picture its baseline.
  Dungeon rooms are drawn from a fresh run (levers unpulled).
- **Balance proposals** (Balance tool): every monster off its level's curve comes with a proposed number (health
  rounded, attack and experience to the level's usual, loot by its gold or its top drop's chance), taken with a
  click through the Data tool (undoable; kept only with *Save the monster changes*). Money rows open to show
  where a map's money comes from. Field bosses are left out of money an hour (nobody farms them at that pace).
- **Fight films** (Boss fights tool, *Film it* on a pace; runner `fightfilm <room> [gapK] [durK]`): a fight at a
  pace played out and filmed at three times speed (`studio/fights/`), so the tuning can be watched.
  `core/fightsim.js` `beginFight` is the fight set up once for both the simulator and the film.
- **Capsule machines** (Balance tool: `core/gacha.js`): a thousand players pulling each machine with the game's
  own pull (`ui/gacha.js`), until the set is whole and the album page full: tickets for the middle player and nine
  in ten, the star piece, how many have a shiny by then; in days at a tickets-a-day slider.
- **Quest walking** (Balance tool: `core/routes.js`): every quest walked through the world's doors (a big map's
  homestone too) at walking pace, from its giver to the nearest place each objective can be done (a monster's
  maps, a dungeon's gate for a monster that lives inside it, a field boss's nest, a story trial's room, a drop's
  monsters, a fish's water) and back to whoever takes it in; each giver's chain as a whole, flagged where one
  quest is over four minutes of walking and where quests running each need their own trip to the same far place.
  Only a quest that opens when the last is handed in (within two levels) forces a trip back; a thing to bring
  from a map the quest before went to can be gathered then (collect goals count the bag), so that quest should
  say to keep it.
- **Drawing-time sweep** (Check tool, *Drawing time across the map*: `core/sweep.js`; runner `sweep all
  [draws]`): every view the camera can frame on a map (from every floor, a quarter of a view apart) drawn as the
  game draws it and timed in rounds (each view's middle time: a pause of the browser's own falls on a round, not a
  view), a heat map over the map, the slowest views, and the slowest one taken apart (its dressing, its
  monsters). Slow: 8 ms for the drawing alone, or twice the map's middle view (at least 4 ms). The runner's sweep writes a table
  of every map, the slowest first (`studio/sweep/`).
- **Race balance** (Mochi lab: `core/racesim.js`): races run headless with the game's own race (the real
  courses, each rank's rivals hour by hour, their cheering), a Mochi of a set grade in lane one and its trainer
  cheering on the beat: does the top of a rank's rival range win it, the bottom lose, do the grades come home in
  order; and which stats count on each course (500 more points in one stat at 250, 800 and 1,600 points: each
  crosses a style step, since stamina and a jump's height go by style).
- **Ledge art** (Layout tool, *Ledge art*; Map drafts: `core/ledgeart.js`): a drafted layout's ledges take the
  look of the map's own ledge nearest each (by height first; never a painted one's, since nothing would draw it);
  the check draws the map's art with no ledges at all and reads it along the hand-made ledges' lines: a painted
  ledge with no floor on it now (a ghost: it looks like somewhere to stand), and a painted (`bare`) floor with
  nothing painted under it (nobody can see it). A saved layout keeps the hand-made platforms beside it as `made`
  (the game never reads it), so the check still knows where the painting is after a reload.

## Helpers for checking without screenshots (2026-12-01)

Asked for by the player ("add 1 to 7") so checks cost less and nothing is guessed:

- **Summaries**: every runner job also writes a short plain-text summary (at most ~30 lines:
  `studio/summaries/<job>-<map>-<time>.txt`, the newest also as `studio/summaries/latest.txt`; a failed job
  writes one too).
- **Films**: every MP4 saved through the server (`/api/out`) gets a frame sheet (`<clip>-sheet.png`, about 18
  moments, 6 to a row) and a phone copy (`<clip>-phone.mp4`, 720p) made beside it with ffmpeg
  (`tools/studio/filmkit.mjs`; the runner waits for them before it quits). By hand: `node
  tools/studio/filmkit.mjs <clip.mp4>`.
- **Close-ups and line-ups** (the Animation tool's `closeup` / `lineup`; runner jobs of the same names): a
  monster drawn alone after a settle in a state, optionally holding a face, cropped to a part (`head` is
  centred above the neck pivot; any part name or a bit of one) on the stage's dark ground
  (`studio/closeups/`); several side by side, feet on one line, each column as wide as its name
  (`studio/lineups/`).
- **Boss check** (`node tools/studio/bosscheck.mjs <boss> [--quick] [--refs=a,b,c]`): the boss's own
  held-props and rig-use tests (by name), the layer and armor tests, the jitter probe at 60 fps, and the
  runner's `bosspics` (line-ups at 1x and 3x beside the references, head and hand close-ups) into
  `studio/bosscheck/`, with one report (`studio/bosscheck/<boss>.txt`). "gap" means she isn't listed in that
  test yet.
- **Status** (`node tools/studio/status.mjs [--tests]`): the branch and last commit, unpushed commits,
  uncommitted files by area (the old untracked `tools/zz-*` pages counted apart), stashes, the newest alarms,
  runner summaries and boss checks, the player's open notes; `--tests` runs the whole suite (slow). Also saved
  as `studio/summaries/status.txt`.
- **What's here** (X-ray's section of that name; `core/whatshere.js`; `studio.whatsHere(x, y)` from a script):
  everything at a spot (monsters, people, doors, platforms, spawns, the room's pieces, anything else the map
  lists with a place, and the map itself) nearest first, each with the game files that name it (the server's
  `/api/find?q=<id>`: files in `src/` that have it in quotes or as a key, or a folder of that name, its own
  folder first).

The second round, the same day ("All of them"):

- **Tests that matter** (`node tools/studio/affected.mjs [--run] [--wide] [--since=<ref>] [files]`): the test
  files close to what changed (importing it within two steps, or naming the file or its `src/render/<x>/`
  folder, or the boss as a key), since most tests load most of the game; `--wide` adds those that only load it.
- **Faces, values, drawing cost** (Animation tool `faceSheet`, `values`, `cost`; runner `faces`, `values`,
  `cost`; all three in `bosspics` and the Boss check): every face a monster has on `m.faceTest` (its own list
  when its folder's head.js exports `FACES`); colour, grey and solid shape with its values in three groups
  (k-means on lightness; the closest two under 15 apart is flagged); ms a frame at the game's size.
- **Storyboard** (runner `storyboard <map> <scene>`): the scene played with its lines moved on by themselves,
  a picture at each line, title card and cut-in, with the words under it (`studio/storyboards/`).
- **Sound sheet** (`node tools/studio/soundsheet.mjs <filter> [--max=24]`): matching sounds under
  `assets/audio` as labelled waveforms with length, average and peak dB and the distance from the set's middle
  (over 6 dB flagged, peaks near 0 dB flagged), into `studio/sounds/<filter>.png` and `.txt`.
- **Errors from the player's play**: the desktop app (`electron/main.cjs`) appends errors, crashes and freezes
  to `<app data>/tengu-errors.log` on that computer only (rolled at 512 KB); the status report groups the last
  week's.
- **Old vs new** (Animation tool `oldNew`; runner `oldnew <monster> [commit] [part]`): the server serves the
  game as it was at a commit (`/git/<ref>/<path>`, `git show`), so importing `data/mobs.js`, `render/monsters.js`
  and `render/pixel.js` from there draws the old monster with its own old code, beside today's; the share of
  pixels that changed is reported (`studio/oldnew/`).
- **Style samples** (Animation tool `styleSheet`; runner `styles <boss> [switch] [part]`): a boss folder's
  switches (`export const HAIR = { style }` with `HAIR_STYLES`, any name) found by that pattern; each style
  drawn on the same face, the one in the game marked (`studio/styles/`).

## The easy studio (2026-12-01)

The player: "right now it feels bland and soulless, should be really easy to use ... look how mario maker builder
does it ... just click plug and play", and "do all phases". The studio now opens as the easy studio, in the game's
own pastel look (`studio.css`), over the same tools:

- **Three modes** up top (`core/easy.js`): **Build** (B), **Play** (P or F8: you start on the floor under the
  pointer, "play from here"; again to come back), **Check** (C). **Workshop ▸** (W) shows every expert tool in a
  grouped rail with its full panel; "◂ Back" returns. One **Save** saves the room's dressing, its layout and an
  edited scene together (it nudges when something isn't saved). **View ▾** holds zoom, animate, simulate, HUD,
  dawn/day/dusk/night, a quiet switch and the log.
- **Build** (`plugins/build.js`): groups down the left (Props, Lights, Nature, Front, Kits, Floors, Climb, Doors,
  Monsters, Spots, Scenes, Eraser), a tray of parts with pictures along the bottom (sub-groups, Recent, ★
  Favourites, Find any part). Drag a part into the room, or click it then click the room (Shift keeps placing;
  Esc lets go): a dashed ghost shows where it lands, green where it fits and red where it can't (onto floors and
  shelves by itself; monsters, doors and spots need a floor; ropes and ladders hang from the ledge above). Click
  anything to pick it: a small card (size, sway, colour swatches, 🎲 another look, flip, copy, remove, "More…"
  to its tool; for ledges width, ropes ladder or rope, doors where they lead, monsters who). Several picked can be
  saved as a kit. Delete, Ctrl+D and M work on what's picked. It drives the Room and Layout tools underneath, so
  undo, saving and their checks are theirs. One-click helpers: ✨ Make it cosy and 🌿 Detail the edges (the
  dresser's and detailer's five options as pictures to pick from), 📸 Keep a version and 🕘 Versions (a picture
  and a copy of the room and layout in the outbox, `studio/versions/`, to go back to).
- **The art library in the tray** (Build's Library group): every built theme (a theme picker in the tray's head), its
  props with their own pictures and categories; a prop dragged into a room is first added to the game's pieces by
  the Library tool's own Add to game (`propToGame`: its piece file and colour ramps), once (the piece remembers its
  source, `from`), then placed like any piece.
- **The nature brush** (Build's Nature group, 🖌 Brush: flowers, ferns and saplings, stones, mushrooms): drag along a
  floor and pieces from the set grow where you pass, spaced out, each its own size, way round and look; a stroke
  is one undo.
- **Room starters** (🏠 Starters): five styles (cosy cottage, old library, forest hut, night tower, neat and simple:
  the dresser's woods, cloths, papers and metals and how full) dress the room from scratch five ways. In every
  picker of dressings (starters, Make it cosy, Detail the edges) pointing at one shows it in the room itself, and
  leaving puts the room back; a click keeps it. Make it cosy adds to what's there; a starter starts again.
- **Check** (`plugins/checkup.js`): the room checker as a score with stars, the findings worth fixing first in
  plain words with numbered marks on the room, and a button each (✨ dress the wall, 💡 add a light: Build opens
  holding a light pool, 🧹 eraser, 👀 show me); "Full report…" opens the Check tool.
- **Quick scenes** (`plugins/scenemaker.js`, Build's Scenes group): the room's scenes as cards (its boss scene
  first), a scene written like a comic strip (each line: who, how they feel, the words), staging beats one click
  each (walk in, title card, camera, emote, close-up, wait), ▶ Play here, and 📍 a story spot: the scene plays
  when you walk into it (`src/world/storyspots.js`, `storySpots` in the map's layout, once per character).
- **Tidied (2026-12-01)**: the Workshop lists only the expert tools, in plain groups (Look around, Change the map, Make things, Check, Pictures and films); the easy modes, Play (inside World and play) and Notes (the top bar's 📌 Note) aren't listed twice (`rail: false`); the log is in the View menu.
- **Batch of 2026-12-01 (afternoon)**: *crash-safe saving* (unsaved room, layout and scene work kept every 30 s and
  on closing, in the browser's storage, offered back by the helper on the next opening: "Bring it back"); *notes as a
  to-do* (waiting, being fixed, fixed with a picture of the fix; 📜 Make it a rule); the *review board* (⭐ Review in
  the top bar, R: cards of Claude's changes with before and after, 👍 / 👎 and a comment; made with `node
  tools/studio/review.mjs add`, answers read with `review.mjs answers`); *rules from the player*
  (`docs/studio/new-rules.md`, written into CLAUDE.md by Claude); *notes from real play* (F9 in the desktop game: a
  picture, the map and place, what's near, and the words, kept in the game's app data `tengu-notes/`); *what changed
  today* (`node tools/studio/today.mjs`: a page of the day's changes, reviews and fixed notes); the *drawing-cost
  badge* (bottom left of the room: the view's drawing time at the game's size after each change, against the 4 ms
  budget); the *New map* wizard (＋ by the map chip: name, a place it looks like, a kind and a size, four drafted
  layouts; saved in `src/data/studio/maps.js`, which the game adds to its maps); *🧪 Test it* in Check (24 wanderers
  through the map, and in a dungeon room the autopilot gets through it, timed); the *Dungeons* board (Workshop:
  every dungeon's rooms as floor plans in run order, and its remake so far); *People* in Build (a new townsperson
  with a look and a hello, saved as `$new` in `data/edits/npcs.js`, which `applyEdits` now adds; this map's people
  to find, rename, move or remove); the monster card's *comes back after* and *monsters per spot*; the *room sound*
  picker in the tray (the map's `amb`). Layouts now also keep a map's `npcs`, `amb` and `perSpawn`.
- **Batch of 2026-12-01 (evening)**: *Gadgets and rules* in Build (a lever, a plate, a sign, a bridge; "when this,
  then that" rules on each one's card: show or hide a bridge, bring monsters, say a line, play a sound, play a scene;
  `src/world/gadgets.js`, drawn by `src/render/gadgets.js`; a shown bridge is a real ledge); *Ambience* in Build (the
  art library's ambient effects, fireflies, falling leaves, mist..., looping over the room: added to the game's
  effects on the first drop, drawn in the room's front pass); every place that plays a sound picks from *every game
  sound*, grouped, with ▶ to hear it (`core/soundpick.js`; the full list with where each is used stays in Assets);
  *Test hero* in Play (Brand new, First job, Mid game, End game in one click, or any job, level and gear: swapped in
  where you stand). Workshop, Make things: the **Fight maker** (every mechanic in the library is a card; phases at
  health marks with their callouts, each cast renamed with its own callout and wait; the cards keep the library's
  fair cast times; ⚔ Fight it opens the blank boss room with a group, unsaved changes too; saved as
  `data/fights/made/<id>.js`, given to a boss as `mech: 'made:<id>'` through `data/edits/mobs.js`, given back the
  same way; `src/world/fightmaker.js`), the **Quest maker** (a chain to the chain standard: who gives it, the level,
  each step a card of what to do from lists of the game's own monsters, drops, people and maps; rewards worked out:
  what hunting those minutes pays, matched to the game's own side quests, capped at 80% of a level; warnings for
  anything a player couldn't do; `$new` in `data/edits/quests.js`), the **Item maker** (a new drop or potion, priced
  on the money scale, drawn the game's way or with another item's picture, `looksLike`; who drops it and how often;
  `data/edits/items.js` and `mobs.js`), the **Monster card** (a monster's numbers on bars against its level's usual,
  Fit one or all, its gold and drops; bosses shown without fits), **Dress-up** (the studio's hero big, standing,
  walking and turned round, in any outfit piece and colour, hair, eyes, skin; Play shows the same). Look around:
  the **Content web** (each band of five levels: its quests, people, maps and dungeon, the thin ones marked; and
  this map's web: who stands here and their quests, who lives here and what they drop, which quests send players
  here). The shared prices are in `core/makerkit.js`. Not built, on purpose: a close-up designer and a skill maker
  (each boss's lettering and panel pattern and each job's moves are drawn for them alone; a designer could only
  remix, which the boss and job rules forbid).
- **The three gaps (2026-12-01, late)**: the Fight maker's *✓ Can a person dodge it?* (the human-dodge check on the
  draft, each phase played by a group in Lady Chanterelle's room; findings in plain words, the cast at fault red;
  `core/fightfair.js`, shared with `tests/human-dodge.test.js`; every saved made fight must pass it); the Quest maker's
  *🎬 ending scene* on every step (made on the giver's map, opened in Quick scenes, played when the step is handed in;
  a step without one is flagged); the Content web's *💡 ideas* for the thin bands and the three with the fewest side
  quests (a person near who gives no chain, sending players to a map no quest reaches: *Make this chain* opens the
  Quest maker ready; when everyone near has one, *Add someone there*). Made quests are offered by their giver
  (`core/quests.js ownQuests`); service people (board, ferry, derby, auction...) are never suggested. People in Build
  now get a hair shape nobody wears and the least worn face (the art standard's silhouette and face rules).
- **The helper**: a Mochi who greets you, gives a first-time tour, tips on a click, and reacts (hops on a
  place, spins on undo, smiles on save; says what went wrong on an error). Sounds come from the game's own library
  (`assets/audio/rec`: furniture placed, pops, a chime, Mochi chirps).

## Finding things, and whole checks in one go (2026-12-07)

The player: "improve it in every way and remove the clutter from it, and add stuff that will help Claude only, and
stuff that helps me also."

- **Find** (`core/rail.js installFinder`; Ctrl+K anywhere, the top bar's 🔍, the rail's Find): one box over every
  tool with a panel, every keyboard action (`S.shortcuts()`) and every map. The best match first (a name starting
  with what was typed, then a word starting with it, then anywhere); empty, it lists what was opened last. Enter
  opens it: a tool turns the Workshop on if it lives there, a map loads, an action runs.
- **The rail, tidied** (`core/rail.js buildRail`): groups fold (store `rail:fold`), tools pin (`rail:pins`), opens
  are counted (`rail:use`) for the "Most used" five. An icon is only ever a short string (the Item maker's icon was
  overwritten by a method of the same name and printed as code).
- **From the command line:** `node tools/studio/find.mjs <words>` is the same finder for the runner's jobs and the
  scripts in `tools/` and `tools/studio/`, read from their own header comments.
- **Map check** (`node tools/studio/mapcheck.mjs <map> [--quick] [--nolife]`): the map's own test and the shared
  map tests, the speed check on the map, the studio's check, and the runner's `fieldcheck <map>` (the field
  stage's `fieldCheck()`: every tile at 2x saved for the look-over, the tips check, the crop check, the life
  probe on every screen of every floor from `lifeSpots()`). One report, `studio/<map>/selfcheck/report.txt`, each
  line `ok`, `FAIL`, `look`, `gap` (could not run) or `eyes` (mine to look at), ending with what no machine
  checked. Exit code 1 when anything failed.
  - *Cut-off props* (`cropSeams`): a painting cut into strips (ground, a long ledge, a wall, the roof) paints past
    each strip's box on purpose. A spill is a finding only where no strip of the same painting, the same size
    across the cut, reaches over that edge, and the map doesn't end there. The Crystal Cave: 41 spills, all seams.
  - *Life*: a screen under the bar is measured twice more and passes on its best look; every reading is kept in the
    report (a slow light show has quiet stretches).
  - *Approved as it stands* (`--accept "<the player's words>"`, only after their yes): what the studio's check still
    says goes into `tools/studio/accepted.json` (per check: how many wrong, how many to look at, and for the
    plain-patch rule how much of the wall is plain). From then on the map fails only for what got worse: the plain
    share up by more than 3 points, or more findings in any other check.
- **The score** (`core/checks.js`): 12 off for a thing that's wrong, 5 for one to look at, and no one check takes
  more than `CHECK_CAP` (30). Every remade map had scored 0 from the plain-patch rule alone. A painted map (one in
  `PAINTED_LAYOUTS`) isn't asked to be dressed in the Room tool.
- **Screens** (`runner.cjs screens [map]`; the Screens tool's `shots`): the HUD alone and each game window alone
  over the game's view, saved one by one and four to a sheet (`studio/screens/`). Each is drawn settled: the
  game's pop-in and the last window's fade-out are skipped. Windows that only open in their own place (a shop's
  counter, the garden, a cooking pot) are listed as skipped.
- **Review board**: any picture opens big (`view`): the whole window, Before and After (or a pick card's A, B, C)
  swapped in place with Space, the arrows or 1 to 9; click for full size. Pick cards (`review.mjs pick "<title>"
  "<question>" "<name>=<picture>" ...`) ask "which one?"; the answer is `verdict: 'pick'`, `pick: 'B'`.
  `review.mjs list` shows every card; `review.mjs approved "<words of a title>" ["what they said"]` takes a card
  answered in chat off the waiting list (`where: 'chat'`).
- **Status** (`status.mjs`): what's waiting on me first (new answers and picks, open notes, new rules, play
  errors), then where things stand, and only fresh results (a week-old alarm run or boss check is not news).
- **A page to a picture** (`npx electron tools/studio/shot.cjs <page> <picture in the outbox> [width] [scale]`): any
  page the studio's server serves, rendered whole off screen at its true size and saved as a PNG (or JPEG). Concept
  sheets that are mostly words and mock-ups are written as a plain page (HTML and CSS) and pictured with it; the
  pane's own screenshots are only 800 px wide. Anything that goes wrong ends it with a line of text, never the hidden
  window's error box.
- **Timed speed check** (`npm run speed:timed`, `npx electron tools/studio/speedtime.cjs [--only pc|phone]
  [--places town,field,packed,boss,garden,windows] [--save] [--root <folder>]`): the real game timed frame by frame
  on this PC and on a "phone" (the processor slowed 4 times, an iPhone 14's screen sideways, touch), never shown on
  screen (an offscreen window at up to 240 frames a second). Per place: frames a second, the slowest 1%, the
  drawing's layers, logic, the first second after arriving, and where the time went from a processor profile.
  Compared with the saved baseline (`tools/data/speed-baseline.json`); `--save` makes the run the new baseline.
  Beside the repaint count (`npm run speed`), never instead of it. Times move with what else the PC is doing: run
  before and after back to back, twice. Its sums are tested in `tests/studio-speedtime.test.js`.
- **Controls proof** (`npx electron tools/studio/controls.cjs <scenario>`): the real game played by a simulated game
  controller (the browser's pad reading returns a pad the scenario moves) or by real touch events at a phone's
  (844 x 390) or a tablet's (1180 x 820) size, never shown on screen (offscreen, 60 frames a second, muted, its own
  empty storage). Scenarios are page code in `tools/studio/controls/` (`padtour`: a fight, a rope, a shop, Options and
  chat by pad; `phone-moves`: every Warrior move by touch, filmed; `phone-look`, `tablet-look`: the touch layout in a
  field and a boss fight; `feel-ui`: the feel list's bars and bag, filmed with their switches off then on;
  `phone-windows`: every window opened alone and every word on it measured in points, `--screen=tablet`, `--size=normal|big`,
  `--only=hud,worldmap,...`; `phone-places`: the windows that open only in their own place (stalls, stove, bench, gacha,
  the garden's Mochi windows, invites, admin, auction), reached there and measured the same way (the text meter is
  `textMeter()` in `controls/helpers.js`); `shapes --screen=phone|tablet|hd|ultra`: the view at a screen's shape in a
  town, a field, a tall map, a small room, a dungeon room, a boss fight, a cutscene and the Mochi show and sumo halls,
  each picture's edges checked for anything left undrawn and the HUD's pieces checked against each other for overlap
  (each piece says where it drew with `hudBox`, `src/ui/uisize.js`)). Pictures, a result and MP4 films (with sheet and phone copy) go to
  `<outbox>/studio/controls/`. The hidden window is guarded by `tests/studio-controls.test.js`.
- **Feel film** (`node tools/studio/feelfilm.mjs <take> --compare`, 2026-12-13, for the feel list in
  `tv/feel-check/feel-list.md`): a fixed moment of play (a take in `tools/studio/feeltakes.js`: a fight, a climb, steps
  on snow, a level up, a town at night...) filmed with its feel switches (`src/core/tryouts.js`) off, then on, in the
  field stage through `tools/feelfilm.html`, in a hidden muted window (`pagerun.cjs`); sound takes record the game's
  sound into the film. Before, after and one over the other go to `<outbox>/studio/feelfilm/<take>/`; `--join=<file>`
  puts several takes' films one after another; `--stack=<file> <before> <after>` puts any two films one over the other;
  `--perf` gives frame times only; `--list` lists the takes. A take can stage its moment: monsters (`mobs`, `weak`), a
  job, the hour, townsfolk round her (`folk`), a Mochi out with her (`mochi`), pieces stood on the map for the film only
  (`deco`), how long she stands still (`still`), god mode off (`god: '0'`). Its takes and queries are tested in
  `tests/studio-feelfilm.test.js`.
- **Save screens proof** (`npx electron tools/studio/saveproof.cjs [--save=<keys.json>] [--out=<folder>]`): the real
  game, never shown, with a save put into its own empty storage, clicked through every save screen with real mouse
  clicks: a world taken home as a file (the download caught, no dialog), brought back into an empty file (the file
  picker answered, no dialog), a damaged save loaded from its backup (the UNDERSTUDY stamp), and a full storage in
  play (the "Couldn't save!" note, then "Saved!", then gone). Pictures at game size and a result in
  `<outbox>/studio/saves/`. Checked by `tests/save-screens.test.js`.
- **Door check** (`npx electron tools/studio/doorcheck.cjs [--only pc] [--doors 14] [--from sprout] [--root <folder>]`): the real
  game walked through real doors, hidden, timing every frame from the press to 2.5 s after arriving (worst frame, slow
  frames, monsters without art). For map-change work: run before and after, back to back. Baseline 2026-12-13, PC:
  worst frame after a door, middle 317 ms. Tested in `tests/doorcheck.test.js`.
- **Phase swap check** (`node tools/studio/phaseswap.mjs [file ...] [--ref <commit>]`): proof that a clock-speed
  fix (`time * (speed)` swapped for `phase(owner, 'site', time, speed)`, render/phase.js) or a randomness fix
  (`Math.random()` for `drawRandom()`, render/drawrand.js) changed nothing else in a drawing: it undoes the swaps on
  paper and compares the rest with the commit, line by line. "same" = the same picture at a steady speed. Checked by
  `tests/draw-random.test.js`.
- **Saves carried over** (`npx electron tools/studio/savecarry.cjs write|read --profile=<folder> [--save=<keys.json>]
  [--out=<file.json>]`): for an Electron upgrade. `write` puts a save into a throwaway storage folder with one Electron,
  as players have it on their disk; `read` loads every hero there, saves it, checks the backup is the save from before,
  and exports every world, on a fixed clock, with any Electron. Copy the folder, `read` one copy with the old Electron
  and one with the new: the two results must be the same. Never the player's own storage (refused). Never shown.
  Checked by `tests/studio-savecarry.test.js`.
- **Live speed kit** (`const L = await import('/tools/studio/live.js')` in a page of the game in the live pane, such as
  `tools/field-stage.html?map=starfall`): `await L.slow(() => go('peak', 'start'))` runs an action and names the functions
  and files the time went to, what the worst frame was doing, and how much of it was the browser's own work;
  `{ of: 'getImageData' }` adds who calls a function. `await L.ab('name')` flips `globalThis.__ab.name` off, on, off, on
  and gives the scene's steps both ways: before and after, back to back, in the running game. `await L.sweep()` stands
  the hero at spots all over the map and gives the worst places, the best and the average: one spot never tells a tall
  map's speed. Checked by `tests/studio-live.test.js`.
- **Tidy** (`node tools/studio/tidy.mjs [--go]`): old studio output in the outbox (a map's check reports except its
  newest, runner summaries older than three days except each job's newest) moved to `<outbox>-archive/studio-<day>/`
  with the same paths. Without `--go` it only says what would move. It never deletes.

## The audit (2026-12-13)

The player: "go through all of it ... go ham", then "you are free to change even the look of it and everything".
Every tool was opened in the live pane and every button pressed with saving blocked; the command tools were each
started once. What came of it:

- **Smoke run** (`npx electron tools/studio/runner.cjs smoke [tool] [presses] [--map hollow4] [--secs 150]`): the
  studio in its hidden window, every tool's panel opened in the same room entered afresh, and every button in it
  pressed once (by its words: a list of forty "Open"s is one press; 60 a tool at most), then the studio's own bars
  (the top bar, the time of day, the easy studio's tabs and tray). Every error is listed by tool and button, with
  the slowest buttons; it exits 1 if there is one. A button made with `whole: true` (`core/ui.js button`: a baseline
  of every map, every map wandered, a contact sheet) says so when pointed at and is left alone, since each has its
  own runner job (`guard`, `stuck`, `sheet`); `--whole` presses those too. About 370 presses in 80 s. Nothing can reach the screen, the clipboard or the game's files:
  the server is dry, dialogs answer "no", windows, file pickers, downloads and leaving the page are swallowed, the
  sound is off. Made because the Playtests tool had crashed on its first line since the day it was made (two names
  it used sat unexported in `core/shake.js`) and nothing ever pressed it. `tests/studio-smoke.test.js` runs it.
- **Dry server** (`node tools/studio/server.mjs --dry`, `createStudioServer({ out, dry: true })`): every save into
  the game's data (`/api/save`, `/api/remove`, the Library's two) is answered "saved" and written nowhere;
  `server.dry` lists what would have been, and `/api/ping` says `dry: true`. What may never be saved is still
  refused; the outbox is written as ever, so hand it a throwaway folder. For the smoke run, and for trying a tool
  without fear. The page knows (`S.dry`): the Saved sign reads "Try-out: nothing is saved", in pink. The launch
  config `studio-dry` (port 8791) is such a studio: Claude's own tab for testing, so the player's studio tab and
  its stored view are never touched. (Random pressing in the audit would otherwise have saved rooms, pieces, moves and monster edits: the
  smoke run's dry server turns away about forty saves each time.)
- **Parked tools** (`node tools/studio/find.mjs --parked`): a script parks itself with a header line
  `// Parked (date): why`. It stays in its place and is still found by a word, marked with its reason; the whole
  list leaves it out and counts it. Parked: the five duel tools (the duel is paused), and the five job-number tools
  (`balance.mjs`'s report, `tune.mjs`, `tune-skills.mjs`, `rolecheck.mjs`, `skillcheck.mjs`: still laid out for the
  eight retired paths). `tools/balance.mjs` itself is not to be moved: `balanceChar()` and `measure()` are loaded by
  the stage pages, the Play tool and five tests.
- **The boss room is a saved page** (`tools/boss-room.html?boss=<id>|trainer|made:<id>`): the Fight maker's "Fight
  it" opened `tools/zz-bossroom.html`, a scratch page never saved with the game. `tests/studio-tools.test.js` holds
  that no studio code names a scratch page, and that every page it names is there.
- **Fixed:** Playtests (record, check, shake, film: all four broke on `START_NOW`/`blank`); Before & after (a film
  keeps the before picture it started with; "Forget the before" mid-film crashed it); Screens (leaving it puts the
  HUD switch and the view back); any tool's marks over the view go when another tool opens (the Full check's squares
  stayed under every tool after it); the plain-patch finding speaks of hills and roofs outdoors, not beams and shelves.
- **Not a bug:** the Full check scores Sprout Village 5 of 100. The findings are real under the rules written after
  the town was made (eight painted things with no life, 25 thin points, plain far view): nothing in the check was
  loosened.
- **Moved out** (to `tv-archive/studio-cleanup-2026-12-13/`, with a read-me; nothing deleted): 34 old pages and 3
  scripts in `tools/` that nothing named (the game, tests, docs, rule book, memory notes, other tools: searched twice,
  by full name and by name without its ending), and 49 scratch pages likewise. 76 scratch pages stay: a note, a doc
  or a comment names each of them.

## Four tools after the audit (2026-12-13)

The player, of the list the audit ended with: "1 to 4 do it super fast".

- **Job balance for today's four jobs** (`node tools/jobbalance.mjs [levels]`, `npm run balance`, 16 s for five
  levels; the Balance tool's first section plays them at one level): Warrior, Mage, Thief, Archer in the real game
  against practice dummies, the better of two ways counted: one skill leaned on (the old way), or every attack
  skill pressed as it comes ready (`run()` in `tools/balance.mjs` takes a list for `main`). Each as a share of the
  damage jobs' average; what stands out is said in words (a damage job more than a quarter off, a tank
  out-damaging them, the pack test too soft or too hard to tell them apart). It measures and never changes a
  number. Report: `<outbox>/studio/jobs/jobs.txt`. First reading: the Mage about 134% and the Archer about 72% on
  one target at every level; the pack test tells nothing (everyone lasts it at 10 to 30, everyone falls at once
  from 40).
- **Health check** (`node tools/studio/health.mjs [--quick]`; the Finish board's "Run it now"): the smoke run, the
  nightly checks (whole-game audit, stuck finder, picture guard, each against its last run), the finish board and
  what's unused, one after the other, hidden, one report: `<outbox>/studio/health/latest.md` (+ `latest.json`).
  About 5 minutes; `--quick` (2 minutes) runs the audit alone in place of the nightly. Exits 1 when something is
  broken (a button that errors, a broken map, a step that left no result); "to look at" exits 0. The server starts
  it for the page (`POST /api/health/run`, one at a time, never on a dry server) and hands out the last result
  (`GET /api/health`).
- **What's unused** (`node tools/studio/unused.mjs`, 2 s): the pages and scripts in `tools/` (the studio's own folder
  left out) whose file name, or name without its ending when six letters or more, stands as a whole word in no other
  text: code, tests, docs, rule book, package.json, other tools, launch configs, memory notes. It only lists.
  A name found only inside a longer name is shown as such.
- **Finish board in the studio** (the 🏁 chip in the top bar, with the share finished; also in the Workshop list):
  the board `finish.mjs` reads, as a page: the totals, what is next, every area in game order with what is left and
  why (a map opens with a click), the leftover folders, and under it the health check. The server reads the board
  with a child process each time (`GET /api/finish`, `?fresh=1` to read again; about 2 s), since a server that
  lives for days would hand out a stale copy of the game's data; the page reads it again when it is over an hour old.

The same day, the player: "there is no thunder guard its a warrior". The base job was still named Thunderguard in
`src/data/jobs.js`, with a blurb listing that job's five skills, none of which exist; the job cards in
`JOB_SCENES` still said Thunderguard, Sunfeather, Moon Moth and Tide Mage. Names and blurb fixed. The instructors'
speeches when a job is taken still speak of the old jobs (the storm, the water, the moths, the sunbirds): story
text, left for the player to decide.

## Writing a tool (a plugin)

A tool is one file in `tools/studio/plugins/`, listed in `plugins/index.js`. Everything is optional but `id`
and `name`:

```js
export default {
  id: 'lights',             // unique
  name: 'Lights',           // on the rail and the panel
  icon: '☀',                // one glyph
  group: 'edit',            // view | edit | make | check | output
  order: 50,                // its place in its group
  hint: 'place lights and see their pools',
  init(S) {},               // once, when the studio starts
  onMap(S) {},              // a map was opened
  onOpen(S) {}, onClose(S) {}, // its panel was opened / another was
  panel(S, el) {},          // fill its panel (el is empty; use core/ui.js so every panel matches)
  overlay(S, g) {},         // draw over the world each frame, in world units; g.px is one canvas pixel
  onPointer(S, e) {},       // the pointer in the view while this tool is open: { type: down|move|up, x, y, button, shift, alt, ctrl }; return true if used
  onPointerAlways(S, e) {}, // the same for every tool, open or not (Alt+click to put the hero down)
  keys: [{ key: 'k', label: 'what it does', run(S) {} }],
};
```

`S` (the studio) gives every tool the same services:

- `S.game`: the world (`S.game.world`), `goTo(id)`, `maps()`, `setClock(hour, night)`, `showBosses(on)`,
  `step(dt)`, `drawRegion(ctx, x, y, w, h, k, t)`, `placeHero(x, y)`; `S.map`, `S.mapSize()`.
- The view: `S.view` { x, y, zoom }, `S.viewRect()`, `S.k()`, `S.toWorld(clientX, clientY)`,
  `S.toCanvas(x, y)`, `S.zoomTo(z, about)`, `S.fit()`, `S.centerOn(x, y)`, `S.redraw()`, `S.render()`.
- `S.history.push({ label, do, undo, merge })`: every edit goes through it (undo/redo for free).
- `S.api.save(path, text)` (game data), `S.api.remove(path)` (a saved data file gone), `S.api.out(name, blob)`
  (outbox), `S.api.ls(dir)`.
- `S.goTo(id, { keepView, keepHistory, portal })`: `keepHistory` re-enters the same map without losing undo.
- Panels are built from `core/ui.js` (`section`, `row`, `toggle`, `slider`, `num`, `text`, `picker`, `button`,
  `facts`, `list`, `tabs`); a section stays folded or open as you left it while the studio is open.
- `S.store.get/set`: the viewer's own settings, kept in the browser.
- `S.log(msg, kind)`, `S.status(text)`, `S.on(event, fn)` / `S.emit` (events: map, mode, view, frame, pointer),
  `S.openPanel(id)`, `S.refreshPanel()`, `S.setMode('play'|'edit')`.

## The plan (in this order; each step usable on its own)

1. **Foundation** (done 2026-11-30): the studio, its server, the World / X-ray / Play / Assets / Capture tools.
2. **Rooms** (done 2026-11-30, with the layout editor and saved kits): room data (layers of placed pieces, lights, life) drawn by the game from cached pictures; the room
   editor (select, move, scale, flip, layer, duplicate, delete, kits, composition guides); the finishing kit
   (wood grain and rings, plank floors, wall-floor shadow, contact shadows, light pools and shafts, dust in the
   light, back-wall haze, a foreground frame, nails/brackets/hooks); the light and life editors; the quality
   checker (bare walls, flat light, missing depth, busy fight floor, floor clutter, props hung on nothing,
   stamped copies, glow with no source, indoor rules, and every rule the player has given); the Watch Loft's
   detail pass made with it (before/after and scores).
3. **Art editor** (done 2026-11-30): paint pieces the way Fawnelle and Marigold are painted (the shared Painter: soft shading
   bands, one light, rim light, soft outlines, the area's palette), variants, symmetry, tracing a concept.
4. **Animation editor** (done 2026-11-30): every bone of any rig with handles, keyframes and easing, onion skin, frame-exact
   scrubbing, fingers, faces, sprung parts and chains, walk and idle cycles, named moves and scene poses, a live
   jitter check. (Retires `tools/boss-rig.html`, `tools/mob-stage.html`, the pose and frame-strip pages.)
5. **Effects editor** (done 2026-11-30): hits, shots, telegraphs, casts, buffs, bursts, glows, shakes, flashes on a timeline,
   in the soft style, on a monster in a real room, with their cost per frame.
6. **Scenes and boss fights** (done 2026-11-30): the cutscene timeline (camera, acting, lines and faces, cut-ins, titles,
   close-up themes and lettering) and the boss fight timeline (rotations, casts, telegraph timing, phases).
7. **The rest** (done 2026-11-30, but a monster template, which writes code, and the window/data editors): sound timing on frames, the player's feedback saved as checks, templates (rooms, monsters
   from a blank base copy, bosses, effects), the whole-game audit, a background runner (checks and films with
   no browser pane), then a window/screen layout editor and data editors if wanted.

Old tools are retired as the studio replaces each (the player: never patch a weak tool, replace it). The
background runner now does the stage pages' scripted jobs (filming a scene: `scene`; a rig's jitter: `jitter`;
a room's clip: `film`), so `tools/record-scene.cjs`, `tools/record-rig.cjs` and `tools/jitter-probe.mjs` (and the
stage pages they drive) can go once nothing else uses them; `tools/record-dungeons.cjs`'s full dungeon runs are
next for the runner.
