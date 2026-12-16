# Petal Meadow, from scratch again (2026-12-16)

The first map of the standing order ("heavily polish them make them feel alive, unique fun, fitting their own theme").
Everything older in this file is history; the map and its art were thrown away and drawn anew.

**The idea.** You are as small as a bee in a forest of giant flowers, and since the wind stopped nothing rocks them, so
they are all asleep. Everything here is one of three things: a flower sleeping, petals that fell straight down and
piled up, or light through the mist. Bring the wind back at the story's end and the whole meadow wakes and sways.

**The landmark: the Sleeper.** One great pink flower with a forked twig under her heavy chin. She has no
face: she sleeps with her inner petals folded over her golden heart like a blanket. She snores pollen, lifts two petals to
peek as you come close, and if you ride the thread past her she squeezes them shut and sneezes them all open.

**The way round** (gentle ground all along): three poppy cups -> her leaves -> the warm air off the beehive lifts you
through a gap in the leaf -> the high leaf -> foxglove bells -> the twig deck and the Windy Canyon gate -> the thread
back down to the first poppies. Two bounce blossoms and two tendrils are the short cuts.

**What answers you.** Cups and leaves give under your feet, bells swing, tulips open a crack as you pass, dandelion clocks
let seeds go, the petals on the floor kick up, the clover bush rustles. The shy Mochi (chapter 1) hides behind the real
bush and peeks over it.

**The words** are petals pressed onto a pale leaf, every stroke of a letter one long petal. **Animals:** none of its own besides three bees at the hive.

**Where things are:** `src/data/maps/meadow1.js` holds every position (`scenery`, platforms by `art`: cup, leaf, bell,
lookout, pad). `src/render/petalmeadow/layout.js` reads it; `flowers.js`, `ground.js`, `back.js` draw; `index.js` moves.
`tests/petalmeadow.test.js` holds it together. Built in the studio's Build tab under Scenery.


## The art pass (2026-12-16, after Pastel Harbor was approved as the model)

Same places, same ideas, everything drawn again.
- **The far view is a close-up photo.** You are bee-sized, so what is near is clear and what is behind it melts: pools of
  colour, then soft flowers, then nearer ones, then grass (`farkit.js hazy`: a whole layer softened with one blur). The
  flowers stand in loose groups with light between them. The old one was a row of stickers on a hard sunburst.
- **No dark lines.** Every outline is the thing's own deeper colour; folds and pleats are broad and soft, not ink strokes.
- **The floor** is big petals lying like tiles, colours in broad patches, fading into a soft bank. It was thousands of small
  outlined ones going nearly black.
- **No faces.** The Sleeper's is gone (see the landmark above), and the smiling bounce flowers are fat double daisies.
- Each folded petal turns over on its own root, so peeking, sneezing and waking are one movement, not swapped pictures.


# Older: the 2026-12-02 remake

The fifth and last of the "first 30 minutes" remakes from scratch, after Sprout Village. It follows "The map remake
recipe" in CLAUDE.md (why Sprout came out good): design and drafts first, one layout.js read by the art and the checks,
painted once in its own style, alive, every state looked at, and the self-check before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to Sprout Village (its `east`, the meadow gate), `east` to Clover Hills (meadow2), `north` up to
  Windy Canyon (from the top of the map).
- **Its monsters, levels 1-3, one a spot** (the player, 2026-11-10: crowded at two): Bud Snails on the ground,
  Puffbees round their hive, Honeypaws (honey bear cubs) playing in the boughs, Dandelion Puffs drifting near the top. Their habits:
  the snails doze and creep to the giant flower, the bees bob about the hive, the kits play chase, the puffs nap at
  night. Spot count kept (about 22) so the levelling pace holds; checked with tools/playthrough.mjs after.
- **The Queen Bee** (level 6 area boss) bursts out of the giant hive after 150 kills; her fight needs room on the
  hive's floor.
- **Story:** chapter 1's escort: the shy Mochi hides here (world/escort.js, x 1290) and you walk it home to Mira.
- **Fishing** off a little jetty into the lily pond (data/fishing.js, tier 1); **gathering** spots (data/gathering.js);
  the meadow's spirit; two bounce blossoms; a drifting cloud; lamps; the rabbits (on the creature rig).
- **Co-op:** one of Sprout's three hunting maps for parties.

## The design

- **What it's for:** your first real hunting field, right out of town: easy to read, cosy, a little climb to the top,
  the first area boss as a surprise.
- **The world's joke here:** the wind stopped, so nothing in the meadow drifts any more. Dandelion clocks stay full,
  petals pile up where they fall, the bees have nothing carrying the pollen.
- **Width:** 1700 now, cramped; about 2600 so each zone's group has air round it (the recipe's step 1), kept tall
  with its three zones by height (Petal Fields at the bottom, Beehive Banks in the middle, Blossom Boughs on top).

## Drafts (the player picks)

- **A: Hive Hill.** The meadow climbs one gentle hill to an old hollow oak at the top with the giant hive in it. The
  joke: with no wind the Puffbees fan the flowers by hand, a little crew beating their wings in a row, and the
  pollen puffs up where they work. Petal Fields round the foot of the hill, Beehive Banks on its shoulders, Blossom
  Boughs in the oak's branches. Clear and climbable; the hive is the landmark you see from the gate.
- **B: The Giant Flower.** One enormous flower in the middle of the map, its leaves and petals the platforms you
  climb; the hive hangs under a big leaf. The joke: with no wind to sway it the flower has drooped, and the
  villagers have propped it up with a stake, string and a bandage. Fields round its roots, banks on its leaves, the
  boughs of a cherry grove behind. A strong single picture, the most "storybook".
- **C: Petal Pond.** Sprout's river comes out into a wide meadow pond. The joke: with no wind the petals pile up on
  the still water so thick there's a walkable petal raft and a snail ferry. Fields round the pond, the hive on the far
  bank's willow, Blossom Boughs in a cherry grove above. Softest and most peaceful; fishing in the middle of it.

## Picked (2026-12-02): draft B, the Giant Flower

Concept: tools/zz-meadow-concepts.html (`?only=1` for B alone), saved to the outbox as
studio/concept/petal-meadow-draft-B.png. The player picked B, with one change: "the windy canyon portal is placed in a
bad spot" (it stood on the top leaf, under the flower's head). The canyon gate now stands on a lookout deck that the
east cherry's trunk carries up out of its crown, in open sky, reached by a ladder from its upper bough.

- West to east: the Sprout gate, the west cherry (two boughs), the giant flower in the middle (leaves at 560 and 400
  to the west, 480 and 350 to the east; the head asleep, drooping east above them; the stake, string ties and plaster
  on its west side), the hive hanging from the big east leaf (the Queen Bee's floor under it), the east cherry (two
  boughs and the lookout with the canyon gate), the lily pond and its jetty, the Clover Hills hedge arch.
- Monsters: snails in the fields, Puffbees round the hive, Honeypaws on the cherry boughs and leaves, Dandelion
  Puffs near the top; about 22 spots, one monster each.
- The joke, alive: the head breathes in its sleep and nods against the stake; full dandelion clocks never blow; the
  chimes hang still until the wind comes back (then the head lifts and the chimes ring).

## Built (2026-12-02)

- **The map** (data/maps.js meadow1): 2600 wide (was 1700), painted (`painted: 'petalmeadow'`, `floor: 'painted'`,
  `ropes: 'painted'`, `drift: false`: nothing drifts, there's no wind). Every ledge is `bare` and grows out of
  something: the cherries' boughs, the flower's four leaves, the east cherry's lookout. Doors are painted doorways
  (`way`, `signed`, `wipe`). 22 monster spots, one monster each; the Queen Bee's nest under the hive (1560, on the
  field); gathering and the jetty's fishing spot moved; the shy Mochi hides behind the painted bush (2250).
- **The art** (render/petalmeadow/): layout.js is the one list of where things stand (read by the art, the crowding
  check and tests/petalmeadow.test.js); index.js paints it with the bosses' kit. Alive: the sleeping head breathes
  and nods against its stake, the crowns breathe, the hive glows and drips honey, pollen hangs in the still air, the
  pond's lily pads rest, doors wake as you come (the stile's lantern, the hedge's clover, the chimes glint). Wind
  back: the head lifts and wakes, the chimes swing, vines sway, the petals fly.
- **Removed on the way:** homestones everywhere (the player: "just remove this portal mechanic"); tests/routes.test.js
  keeps them out. The title screen keeps the old meadow look (ui/title-show.js).
- **Checks:** the crowding check now covers painted meadows (and no longer reports each tree finding twice; a tree's
  own trunk is marked `tree`); tests/petalmeadow.test.js (ground, ledges, climbs, doors, what survived, crowding).
  Walked with real keys: the twig ladder, the vines, the lookout's ladder, all three doors both ways, the jetty.

## In progress (2026-12-02): everything controlled by the studio

The player: "the props and legit everything needs to be controlled by the studio." Done so far: every map carries
its own gathering spots (data/maps.js writes edited ones back to data/gathering.js), so the Layout tool shows and
moves them. Next, in order:
1. Map data: a `scenery` list on the map (cherries, the giant flower, its stake, the hive, the bush, floor bits),
   `art` tags on platforms (bough, leaf, lookout, jetty), flower lamps tagged on `lamps`, each door's look on its
   portal (stile, hedge, chimes, its peek and light).
2. render/petalmeadow/ draws everything from the map's data (pieces keyed by their numbers, so an edit repaints);
   each gathering spot draws its own place by kind (boulders, fallen bough, clover patch, honey drip, laden bough).
3. Layout tool: a `scenery` kind (pick, drag, nudge, copy, delete, its fields in the panel, saved with the layout).
4. layout.js keeps rules, not positions: thingsOf(map) for the crowding and life checks; spots fit by kind (honey
   under a hive, fruit on a cherry bough, wood within a cherry's reach, fish at a jetty's end).
5. Then Sprout the same way, and the rule in CLAUDE.md: a painted map's every thing lives in its map data.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawPetalFront: near dandelion seeds and gold pollen hanging in the still air, streaming
east when the wind is back; the pond's front water is the shared one (render/water.js).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the meadow and the leaves, wood on
the boughs, the lookout and the jetty.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-meadow1.jpg
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.304, over the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags tips 30, cut-off 6 and more in the full report): not
      this pass's work, left open
- [x] render/petalmeadow/layout.js reads every position from the map; its own test passes (tests/petalmeadow.test.js)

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
