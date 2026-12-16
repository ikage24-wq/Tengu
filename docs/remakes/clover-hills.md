# Clover Hills, remade from scratch (2026-12-16)

The 2026-12-02 remake below was good craft on flat green stripes. This one starts from the farm's own story.

- **The idea:** the barn was stuffed so full of hay that it burst, and now sits on top of everything that came out of it.
  The hill you climb is all hay. The wind is gone, so the windmill is tied down and used as a washing line, and a water
  wheel does its work: it hauls a trolley over the valley, and you can ride it. Under the field, the little leaf tops are
  the tops of enormous vegetables that hang in the Root Cellar.
- **The loop:** west door, down the hatch, crates, the carrot that grew sideways, up the far ladder; the springy bale or
  the shelves up the hay; barn and loft; the washing rope home, or the trolley over to the mill, its sail and the basket
  at the top; the pond, its giant carp and the jetty; the east door.
- **The socks:** the Pumpkin Goblins steal only left socks (the story). Every sock on a line has a bare peg beside it, the
  scarecrow wears two, and the hoard is in the cellar.
- **Letters:** little sheaves of straw tied with red twine, on soft green boards.
- **It moves because of something:** stamps inside the barn jump its doors, shake crumbs off the cellar roof and set the
  turnip lamps swinging; water turns the wheel, the wheel drives the ropes; washing swings when you run past; two boots
  in the hay kick when you come close. When the story's wind is back, the washing and the wheat blow.
- **Files:** `src/render/cloverhills/` (index, ground, hill, mill, farm, back, paint, layout), `src/data/maps/meadow2.js`,
  `tests/cloverhills.test.js`.
- **Fixed on the way, for every map:** a map's layout check no longer counts a rope's live ride (a ride repainted the whole
  hill each frame); friends judge their jump onto a gliding ledge by the time left in the air (`world/nav.js`); a sky's
  own moon shines through the night shade (`map.skyLights`); `look.settle: false` stops the theme's falling petals.

## The art pass (2026-12-16, after Pastel Harbor was approved as the model)

Same places, same ideas, everything drawn again.
- **The hay is hay.** The hill is many thin soft strands in broad light and shade, and each shelf ends in a thatched fringe
  hanging over the edge. It was one texture of straight lines.
- **The far view is a patchwork quilt:** puffed hills sewn together with pale thread, a small farm with trees, then one soft
  mass of wheat. At night its colours stay under the blue and the farm's windows are lit.
- **Its own light** (`look.light: 'harvest'`): the sun is painted in the sky, so no white veil lies over the screen.
- **No made-up face:** the scarecrow's head is a sunflower in a straw hat. It still turns to follow you.
- **The cellar** has soft earth and vegetables with no black lines round them.
- **The spring** is a heap of round mossy stones with the water running down between them.
- **For every map:** the fishing spots' sign (a wooden fish on a string), the grass at its foot and the lily pad are painted
  (`render/fishingart.js`) in place of the pixel ones.

---

# Clover Hills remake (2026-12-02)

The next map in game order after Petal Meadow, following "The map remake recipe" in CLAUDE.md: design and drafts
first, one layout.js read by the art and the checks, painted once in its own style, alive and measured, a far view
with depth and life, every spot where it belongs, monsters spread right, every state looked at, then the self-check
before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to Petal Meadow (its `east`), `east` to Pastel Harbor (the harbour road).
- **Its monsters, levels 4-9, two a spot** (perSpawn 2, the hunting pace of 2026-11-20), 16 spots today:
  - Root Cellar (underground): Turnip Tots (4) and Chicklings (7).
  - Farm Fields (the surface): Strawhogs (5) and a Pumpkin Goblin (6) by the barn.
  - Hayloft Ridge (up top): Hayloft Tortoises (8) and Harvest Mice (9).
  - A wider map gets more spots, so the count per screen holds (the recipe's 4b).
- **Old MacGoblin** (level 10 area boss) storms out of the big barn after 150 kills ("WHO'S TROMPING ON MY CLOVER?!"):
  his fight needs room on the barn's floor.
- **Fishing** at the cellar's spring (data/fishing.js, tier 1).
- **Gathering spots** (data/gathering.js), each on a painted place of its kind:
  - ore ×2 in the cellar's rock;
  - wild strawberries, clover and fibre in the fields;
  - honey, wood and a night herb up on the ridge.
- **The rest:** a hay bale that bounces you up; the rabbits (on the creature rig); co-op (one of the harbour's hunting
  maps).

## The design

- **What it's for:** the second field, the farm on the way to the harbour. It's a step up in levels and the first
  map with an underground, so it should read as a cutaway at once: fields on top, the cellar under them, the
  ridge above.
- **The place's own flavour:** a storybook farm run by its monsters (goblins farm, the animals help), with Old
  MacGoblin, grumpy, as the farmer.
- **Width:** 1700 now, cramped for three zones; about 2600 so each zone has air.
- **Height:** kept, with the cellar under the fields and the ridge above.

## Drafts (the player picks)

- **A: Barn Hill, the farm that overslept.**
  - The fields climb terraces to the big red barn on the hilltop; the Hayloft Ridge is the barn's loft and roof.
  - The joke (the story's "five more minutes"): the rooster overslept on the weathervane, nightcap on, so the
    whole farm is still asleep at noon. Cows snore in the field, the scarecrow dozes on its pole, the hens nap in
    a heap.
  - The cellar is under the hill, reached by two trapdoors.
- **B: The Enormous Turnip.**
  - One giant turnip stuck half out of the middle field. Its leaves arch up as the ridge's platforms.
  - The joke: a tug chain is pulling on it with a rope and getting nowhere. A goblin, a hog, a hen and a mouse
    lean back in a line, and the rope is tied round the barn.
  - In the cellar the turnip's huge root hangs down, Turnip Tots nibbling at it, and the spring pools under it.
  - The barn stands by the east road, where MacGoblin waits.
- **C: Lucky Clover Terraces.**
  - Round clover-leaf mounds stacked up the hill, with a giant four-leaf clover at the top.
  - The joke: the farm has gone clover-mad. The Harvest Mice search every patch with magnifying glasses, and a
    sign counts "four-leaf clovers found: 0".
  - The barn sits on the middle terrace, and the cellar is under the mounds.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawCloverFront: the cellar's near earth lip with fat round-tipped roots (a drop on a few),
dust turning round the lanterns; the spring's front water is the shared one (render/water.js).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the fields, terraces and shelves,
wood in the loft, stone on the lip.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-meadow2.jpg
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.277 (it was 0.274 without this pass, so no worse), under the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags tips 38, cut-off 5 and more in the full report): not
      this pass's work, left open, and the life under the bar with them
- [x] render/cloverhills/layout.js reads every position from the map; its own test passes (tests/cloverhills.test.js)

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
