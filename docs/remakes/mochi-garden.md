# Mochi Garden remake: "Mind the Edge" (2026-12-07)

Your own garden, where your Mochi live, remade from scratch after three concept rounds. The player's notes on the way:
"B, is not bad, but you can just remake it from scratch unique", "read mochi skills, they need to run fly swim play",
"B is the most unique could expand on it", then "Yup, looks unique go ahead." Kept: the garden's place in the game (the
Cloud Lift to the Mochi Market, the nursery and its room, the egg nest), the Mochi's lives, festivals, weather, the
movable garden pieces and every save.

## The idea

The garden floats. A cloud dock with the balloon lift down to the Market; a rope bridge over to the island, and under
it a net (JUST IN CASE) that is really a trampoline and bounces you back up; the home island with the nursery, the
chores, a long open meadow for laps and the playground at the beanstalk's foot; a crater lake at the east end spilling
off the edge as a waterfall into the rain-cloud pool below; the spray's updraft back up out of the pool; the cloud bank
with its pinwheels; cloud steps (every other one drifting) up to the Perch with its TOP pennant and bunting; and up the
beanstalk, the Lookout: kites, the telescope, the glide board off its west end and the rainbow slide off its east end
into the lake.

Each Mochi skill has a place: run (the meadow), swim (the lake, the pool), fly (the updraft, the glide board), climb
(the beanstalk), bounce (the net, the mushroom), power and stamina (the steps up to the Perch).

## Where things live

- `src/world/garden-shape.js`: one list of where everything stands, read by the map, the Mochi's lives, the festivals,
  the weather and the painting, so nothing drifts.
- `src/world/garden.js`: the map built from it (floors, the net's wide spring, the spray's updraft, the doors).
- `src/render/skygarden/`: the painting. `layout.js` reads everything from the map; `pieces.js` the art; `back.js` the
  far view (sky, a distant cloud range with tiny islets, far islets with the stadium and the Market, the cloud sea,
  near clouds); `index.js` the passes and the life.
- `src/world/garden-layout.js` `seedGarden`: an old valley garden's pieces move up onto the island (the garden's own
  pieces to where a new garden has them, bought ones the same share of the way along the grass), once (`g.sky`).
- `src/world/physics.js`: springs may be wide (`w`, `sag`), so the whole net bounces you wherever you land in it.

## Checks

- `tests/skygarden.test.js`: painted floors are walked floors, doors on floors, the net bounces you back over the
  bridge from anywhere in it, the spray carries you out of the pool from its bed, the steps climb to the Perch, the
  fishing spot and the lantern boats' shore, the old-save move.
- The garden is in the painted maps' checks (`tools/studio/core/crowding.js` PAINTED_LAYOUTS, `paintedMap`), so the
  crowding, life, far view and gathering checks all cover it.
- The layout checker's reach graph now counts dropping through a ledge (Down + Jump) and a sagging wide spring.
- Live with real keys: the bridge, a drop into the net and the bounce back, the beanstalk, the Lookout drop into the
  lake, the spray from the pool bed, every cloud step to the Perch, the nursery, the lift to the Market and back.
- Map check: its own tests and the shared map tests pass, speed ok, life ok on every screen (quietest 0.405).
  Left on the studio check, looked at and judged fine: the open sky reads as "plain far view" on a map that is all sky
  (a distant cloud range was added to every screen's low sky); seams between the cloud bank's painted strips (clean in
  the game); the beanstalk drawn behind the Lookout's rock (a clip the checker can't see); a near cloud drifting behind
  the dock (depth).

## Known, for later

- The old Moonmortar Cliff landmark is gone (it was scenery only; Moon Viewing still uses its mortar).
- The game's walk paths (`src/world/nav.js`) never plan a drop through a ledge: the drop rule finds the ledge itself as
  the floor "below". Party members and monsters never take that route on any map.

## The movable pieces, redrawn (2026-12-08)

The player: "Ya redo the moveable props from scratch to match current map". All 17 pieces you can move in Decorate are
drawn new in `src/render/skygarden/props.js` (kit pieces, planted with `stand()`), and moved live by
`render/garden.js` `skyPiece` (only in the garden itself: the Market and the race courses keep their own lantern and
trees). Every ride keeps its spot: the swing's ropes tie at 80, -126 off the big tree; the slide's ladder, deck and
chute follow `ridePath`; the mushroom's cap top stays 36 over the ground; the see-saw's pin and board are `SEESAW`'s.
The leaf masses of the trees sit where the festival's blossom expects them. Snow lies on them through
`scenery.js capCanvas`. The fence and the lantern string's poles are back-row pieces (keys with `:back`): they run
behind the beds by design, so the tips check leaves them be.

The reach test (`tests/data.test.js`) now counts the drop through a ledge, a net's bounce and an updraft, as the
studio's reach check does: the net under the bridge is only reached by dropping through it, and the cloud bank is left
up its updraft.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: the garden's weather and festival fronts (render/garden-weather.js, render/garden-festival.js).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the island, the ledges and the
lookout, wood on the bridges, jetties and the glide, cloud on the cloud steps and perches (world/garden.js); snow when
the garden's snow lies.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)

Open (not rechecked in this pass)
- [ ] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [ ] Roomy: groups have air; districts by purpose, not props spaced evenly along a line
- [ ] Painted once, the softer standard: thin own-tone outlines, no blob rows, clusters with room; all new HD props
- [ ] Every sign in a lettering style
- [ ] Solid where you stand; joints where the ground changes kind painted over
- [ ] Alive: every thing has `life`; the landmark's joke acted out; the life probe at least 0.5 on every screen
- [ ] Far view: at least four painted layers, life in three, the neighbours showing
- [ ] Every state: day and night and every story state
- [ ] Lock, merge, plant, tips check; every prop looked at close at 2x, the whole map at 1x
- [ ] A play check with real keys: every ladder, every door, every NPC talked to; the review card
