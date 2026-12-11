# Sky Garden remake (2026-12-11)

The second-to-last field map in game order, Lv 38-48, between Frozen Peak and Starfall Heights. Remade from scratch
by "The map remake recipe" (CLAUDE.md). The only things kept are its level band, its neighbours and doors, its
monsters, its fishing and gathering, and every quest and story line that names the place. The painter is new
(render/bottlegarden/), and so is its test, tests/sky-garden.test.js.

## What the game needs from it (keep all of it working)

- **Level band:** 38-48. Monsters: the Snowpuff Hare (`cloudsheep`) in the Cloud Meadows, windbirds (the
  albatrosses) in the Windsock Roost from 700 up, star spirits on the Starlit Terrace from 450 up. They are spread
  by the field rule.
- **Doors (four):** `west` to Crystal Cave (the cloud floor's west end), `theatre` to Theatre Row and `peak` to
  Frozen Peak (on its cloud step) in the east, and `starfall` to Starfall Heights at the top right of the terrace.
  All four go both ways.
- **Quests and story:**
  - The windbird hunt: visit above 500, "the high ledges of the Windsock Roost".
  - Rowan: visit above 360, "the Starlit Terrace at the top of the Sky Garden, with Rowan" (Rowan's watch box).
  - The stardust quest and the chapter story's windbird hunt: visit above 570, "the top of the Sky Garden".
- **Fishing:** one spot (`SPOTS.sky`) at the gap in the east cloud, with a little dock. No monster walks there.
- **Gathering:** two cloudberry bushes (on the round hill and on the bank), wood at the soil tree, cloud cotton on
  the cloud floor, star anise and a night starbloom on the terrace.

## The design (three ideas; the player picked C, "Bottle Garden")

Concept page: tools/zz-skystar-concepts.html (`sky3`). Sheet: tv/studio/concept/sky-garden-3-concepts.png, bottom
left.

The giant glass bottle lies on its side in the clouds, resting on a cloud cushion, with open sky below it down to the
cloud floor. A garden grows inside: soil, a round hill, round trees, a pond, mossy ledges, its own little rain cloud,
a note "WATER ME - the garden", and hares. The cork is half out of the mouth, and its string hangs to the cloud floor
as the way in. The label reads "SKY GARDEN keep UPRIGHT". Albatrosses walk the glass top. Cloud steps lead up to the
Starlit Terrace, where Rowan's watch box stands and goldfish swim in the sky.

## What was built

- **The bottle:** glass walls you can't walk, fall or dash through. The cushion it rests on has a puffy lavender
  underside. A cloud is caught on its shoulder, and the cork's string is the climb into the neck. Inside, the
  garden's rain is beaded on the glass under its top, and the glass's sheen is drawn over whoever walks inside.
- **The garden:** layered soil over pebbles and charcoal, with roots under the trees. The round hill is walked up
  and over (its floor follows the painted soil). The pond is sunk in the soil. The big tree's mossy bough is a
  ledge, and a driftwood limb reaches over the bank. Vines run down the high moss ledge and the bank's face.
  - The soil is solid: nothing drops through it and out of the glass.
- **Outside:** a skyward gust beside the base takes you up to the glass top. A second gust by the neck takes you to
  the cloud step, then on to the drifting step and the terrace. The cloud floor has the three doors, the "GARDEN"
  sign by the string, and the fishing gap with its dock.
- **Far view (four layers, all alive):**
  - Sky by height, with stars and a moon at night.
  - Wisps, floating isles and three tiny far bottle gardens.
  - The far cloud range, with Frozen Peak's tip and a sea of billow rows below it.
  - Scattered cloud clumps with far albatross flocks over them.
  - Little cloudlets drifting past near the floor.
- **Life:** the gusts' streaks, the drift step, petals, fluff and glints on the wind (outside the glass only), pollen
  inside it, the rain cloud, the windsock, and the goldfish.

## Changes outside the map (shared code)

- **physics.js:**
  - Glass walls (`map.walls`) and `solid` ledges.
  - A ledge can follow a line (`pts`, kept walking on like the ground's slopes).
  - A ledge with `walk: false` is only the painter's place for something drawn.
- **nav.js:** no drop edges off solid ledges, and no moves across the glass.
- **maps.js:** the spawn rule takes a `pts` ledge's flat stretches and skips `walk: false` ledges.
- **movers.js:** the `skyward` updraft is painted by the map, not by the stock updraft art.
- **tools/studio/core/crowding.js:** the tree-crowding check only compares trees on the same floor (a crown on the
  floor above was "blocking" a booth below).
- **audio/listen.js** (added after the audit, 2026-12-11): footsteps follow the map's `underfoot` by ledge. Its theme is
  still `sky` (cloud steps), so the garden's soil, moss and bank now sound like earth, the bottle's top like glass
  (cloud where the cloud lies on it), the dock like wood.

## Checks

- **tests/sky-garden.test.js** (16 tests; the 16th, the footsteps, added after the audit):
  - The bottle and its walls, and the garden inside.
  - The soil walked as painted.
  - Every floor reachable.
  - Quest heights and door rules, with every door joined both ways.
  - What the game needs, the spawn rule, crowding, the lock and life.
  - No positions in the art, the street hook, and everything planted.
- **Map check:** everything passes except the studio score's "bare walls". One patch is still flagged: the far
  clouds seen through the glass just under the bottle's top. They have structure (billow rows and rain beads), but
  the glass's aqua tint makes them too pale for the checker. Lowering the tint further would lose the glass.
- **A real walk with real keys:**
  - Through all four doors and back.
  - Both gusts, the cloud step and the drift step.
  - Up the string into the neck.
  - Both vines, up and down.
  - Over the hill, onto the bough, and across the pond.
- Day and night looked at. No story state changes this map's art.

## The checklist (every line ticked before showing)

Added after the build (2026-12-11, late, after the audit): a line is ticked only where it was checked then, by the
check named on it. One line is still open.

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; drafts to pick from (three drafts, `sky3` on
      tools/zz-skystar-concepts.html; the player picked C)
- [x] Concept pictures with play-zoom close-ups, the hero at her true size (that page: each idea the whole map and two
      close-ups at play zoom, everyone at true size)
- [x] Roomy: groups have air; zones by purpose and height (three zones by height; the crowding test passes)

Building (after the pick)
- [x] render/bottlegarden/layout.js reads every position from the map; a sync test (the shared layouts test; the
      soil's walk line against the painted soil)
- [x] Painted once, all new HD props; every end a blunt round nose; everything planted (the planted test; the tips
      check finds nothing)
- [x] Every sign in a lettering style (every word on the map is `letterWords`; no raw canvas text in the painter)
- [x] Solid where you stand; strips overlap with the same pixels (the cut-off check: 4 strip edges meet as meant)
- [x] Alive: the life probe at Sprout's level or better on every screen (17 screens, the quietest 0.284, over the
      0.28 bar)
- [x] Far view: four painted layers, life in all four, the neighbours showing (Frozen Peak's tip in the far range)
- [x] Field rule spawns; every gathering spot on its own kind of place (`spawnRule`; the gathering-fit test)
- [x] A front layer in front of the walkers (the glass's sheen inside the bottle, the pond round whoever wades)
- [x] Footsteps match what's underfoot (tests/sky-garden.test.js: earth in the garden, glass on the top, cloud
      outside, wood on the dock)
- [x] Every state: day and night (looked at at night in play: the bottle, the terrace, the cloud floor); no story
      state changes its art (its street hook takes none, and none of its doors is story-locked)
- [x] Lock, merge, plant, tips check (the shared lock and planted tests; tips: nothing found)
- [ ] The whole map looked at tile by tile at 2x. OPEN: not done in this pass (the map check's own 2x tiles aren't
      being saved: see Follow-ups).

Self-check
- [x] The runner's check (tools/studio/mapcheck.mjs: everything ok but the studio score, 70 C, its "bare walls" the
      pale far clouds through the glass), the speed check (characters 4/200, canvases 0/30)
- [x] Before & after (tv/sky-garden-before-after.jpg), the review card (put up after the audit, waiting for the
      player under Review; they OK'd the film in chat)
- [x] A play check with real keys: every floor (the tour reached all 11), every door both ways with Up (the Crystal
      Cave, Theatre Row, Frozen Peak, Starfall Heights; a hero far below Starfall's level is asked to press Up again,
      as every such door does)

## Follow-ups (not done here)

- The map check's 2x tiles (`studio/<map>/selfcheck/t-NN.png`) are refused by the studio server, whose outbox names
  take at most two folders, so its "look at every tile" list points at files that don't exist.

- The old painter render/skyart.js still gives landmarks.js its SKY_KINDS. Clear it out with the other old
  painters.
