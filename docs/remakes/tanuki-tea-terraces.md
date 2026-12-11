# Tanuki Tea Terraces remake (2026-12-07)

The next old map in game order after the Fox Shrine Path: east of the Twilight Ruins, Lv 24-28, on the way to the
Crystal Cave. Windy Canyon is the model. Every rule of "The map remake recipe" (CLAUDE.md) is a line in the checklist
at the bottom, ticked before anything is shown. Remade from scratch (the player, 2026-12-07: "it doesnt have to follow
the old map, it can be a unique new map from scratch"): kept are only its level band, its neighbours, its monsters,
Master Sencha and his quest story, and the Grand Kettle.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to the Twilight Ruins (their `east`, the tunnel); `east` to the Crystal Cave (its `west`).
- **Monsters:** Tanuki Pickers (Lv 24, the tea pickers, "on strike"), Kettle Tanuki (Lv 26, half in a copper kettle,
  steaming), Lantern Tanuki (Lv 28, lanterns, out in the mist and at night). The area boss, the Grand Kettle (nest).
- **Master Sencha** (shop; quests tea_leaves, tea_kettles, tea_lanterns, tea_grandkettle, daily_tea) and his scenes
  (data/scenes.js tea_*_done: you walk up to him, the camera looks at the teapot hut once).
- **Places the quests name:** "the Kettle Steps" (kettles sulk there), "the Mist Hollow" (its lanterns, a visit),
  "the Upper Rows" (pickers on break). The visit only checks the map, the names are the zones'.
- **The Grand Kettle's fight** (world/grandkettle.js): its floor mechanics (Pour the Water, Tea Wave: "jump, or get up
  on a ledge") hit on the map's ground line only, so the fight must be on the bottom floor, with ledges over it.
- **Gathering today:** a shrine plum, fiber x2, wood x2, ore, steam ginger, duskcap (night), a night spot, a cherry.
- **The world's facts:** no wind on the island since festival night (steam rises straight up, nothing sways by
  itself; `spWind` once the finale brings it back).

## The design: B, Hot at the Top (the player's pick, 2026-12-07)

Concept pictures: tools/zz-tea-concepts2.html (`?save=1` writes tv/studio/concept/tea-terraces-concepts-2.png).

- **What it's for:** a tall tea mountain to hunt up and down, and its one joke: the Grand Kettle's teapot hut on the
  summit pours tea down a chain of pools, and the tea cools as it falls: HOT at the top, warm, cool, and ICED at the
  bottom, where Sencha sells it as "iced tea, ancient recipe (new)".
- **The heart:** the cascade down the middle (the pour, three pools, three falls, the iced pond), seen from everywhere.
- **Shape (2600 wide, 2040 tall, the ground at 2000):**
  - *Mist Hollow* (the bottom): the Ruins road in at the west; Sencha's iced-tea stall; the iced pond sunk in the
    floor (cold mist off it, ice cubes to hop on, a lemon slice drifting, a giant bendy straw); the open east bank,
    where the Grand Kettle comes down to fight (he lives up top: the racket brings him down the falls).
  - *Kettle Steps* (the middle): the cool pool's terrace (1520) and the warm pool's (1040), the tea rows either side
    (1760, 1280), bamboo ladders between every tier, a kettle lid that bounces you up a tier.
  - *Upper Rows* (high): the hot pool's terrace (560), steaming, the high tea rows either side (800), the cave road
    leaving east off the high rows into the Crystal Cave's mountain.
  - *Teapot Top* (the summit, 340): the hut, its spout pouring off the summit's east edge; the hot pool's steam is
    the lift up (Up to ride it).
- **Floors in a checkerboard:** the pools down the middle at 1520 / 1040 / 560 and the tea rows on the flanks at
  1760 / 1280 / 800, every tier 240 apart, each joined to the next by a bamboo ladder at the pool's dry rim (the
  hero jumps about 100 px). A loop: up one side, across, down the cascade (drop through) or the other side.
- **Colours its own:** tea greens (sencha green, matcha, the rows' dark leaf), amber tea, cream stone, the hut's
  glazed indigo, and a sky that warms as you climb (cool mint mist at the bottom, warm peach, golden, hot rose at
  the top), so it's not the Shrine's dusk maples or the Ruins' lilac.
- **Taken jokes (don't reuse):** the canyon's "closed for wind", the crag's sword, the ridge's warm star, the Grove's
  runaway candles, the Glade's poetry stage, the Ruins' pangolins, the Shrine's leaf money.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from (two rounds; the
      second from scratch)
- [x] Concept pictures with two play-zoom close-ups each, the hero at her true size
- [x] Roomy: groups have air; zones by purpose and height

Building (after the pick)
- [x] render/teaterraces/layout.js reads every position from the map; added to PAINTED_LAYOUTS; a sync test
- [x] Painted once, the softer standard: thin own-tone outlines, no blob rows, clusters with room; all new HD props
- [x] Every sign in a lettering style
- [x] Solid where you stand; joints where the ground changes kind painted over
- [x] Alive: every thing has `life`; the joke acted out (the pour, the cooling); the life probe at Sprout's level or
      better on every screen
- [x] Far view: at least four painted layers, life in three, the neighbours showing (the Ruins, the Crystal Cave)
- [x] Field rule spawns, no heaps, monsters per screen kept; every gathering spot on its own kind of place
- [x] Every state: day and night, before and after the Grand Kettle; Sencha's scenes played from their start
- [x] Lock, merge, plant, tips check; every prop looked at close at 2x, the whole map at 1x
- [x] Self-check: studio status, the runner's check, Before & after, review.mjs; a play check with real keys: every
      ladder, the bounce, the steam, both doors

## Build notes (2026-12-07)

- Life probe (cells moving in a second, 24 px cells), all 16 screens at or over Sprout's 0.28: bottom floor 0.31 /
  0.40 / 0.34, the 1760 rows 0.36 / 0.39, the cool pool 0.41 / 0.42, the 1280 rows 0.34 / 0.33, the warm pool 0.46 /
  0.41, the high rows 0.36 (west) / 0.28 (the cave road), the hot pool 0.45 / 0.35, the summit 0.37. What lives: the
  pour and three spills (foam, spray, rings), the lift's steam and the pools' wisps, the soaker dozing in the hot
  pool, the hut's snores, the straw's slurp, tea flowers dropping off the face and off every hedge into the grass, dew
  glints, morning mist lifting, the cave's breath, lights and crystal glints, the stall's jar (bubbles, cold sweat),
  the signs' thermometers, far pickers' hats on every far hill, the teahouse steam, the lake, cranes, clouds.
- Moved in the map while checking: the cave door 2555 -> 2515 (its arch ran off the map's edge, where the camera
  stops) with its lamp; the cave row's lamp 2330 -> 2130 (clear of the moved sign); the stall 300 -> 286 and its
  lamp (the lock had pushed it off Sencha's spot); the west stone lantern 800 -> 742 with its light (the lock had
  pushed it off the duskcap spot, leaving its night glow on the flowers).
- Fixed in the far view: the tea hills were cut at their tiles' edges (a hill sliced straight down) and showed
  their round bottoms over the land like pillows; now each tile holds its hills whole and the land is laid over
  their feet.
- Fixed in the ground: the pond's pebbles were drawn with each ground strip's own dice, so where two strips met by
  the pond a pebble was cut in half; now the pond's things are the same in every strip.
- Sencha's lantern scene: the shot up to the hut showed it behind the dialogue box with the spout cut off, while
  the line is about the pour wobbling; reframed so the hut, spout and pour sit above the box.
- Tips check judged: the ice cubes "buried" and the straw "stuck" are in the pond's water (they float / stand in
  it); the hut's lid sits on the hut; nothing else.
- The studio check (runner, 2026-12-07) judged the same way, each looked at in 4x close-ups: ice cubes and straw in
  the pond's water as above; the kettle-lid spring "stuck on" the face is planted on its floor, standing in front of
  the tea rows, not on them; the floor's front lip by the stall ("seam") reads as one edge; a tea flower "set down"
  was caught a frame before it lands (it's cut into the grass once down); the ladder's "thin point" is a rung end.
  Its score (0/100) is the room scoring's bare-walls rule on an outdoor far view, the same as every remade map.
- Speed check (the maps' one, run on this map alone: the whole set ran out of time): ok, characters 27/s, other 0/s.
- The Grand Kettle's fight spot (`nest`) moved to the bottom of the falls: his fight's moves keep to the ground.

- The player's look (2026-12-07): "Looks beyond perfect, just need to fix this, not merged". The straw stood whole on
  the iced pond's bed, its flat end drawn over the bed's pebbles below the water; the tips check had flagged it ("stuck
  on") and I had judged it fine because it "stands in the water". Now it's pushed into the bed: cut at the bed's line,
  the bed heaped round its foot with two pebbles half sunk (`strawFootPiece`), and the map's test lists it as planted.
- The check that catches it: the tips check's new 'sunk' (a prop's end below the ground's line, drawn whole over the
  earth where it still shows; see-through water hides nothing). Swept over 13 field maps: Ember Crag's stone steps had
  their bottoms lying on the sand (now planted at the lower floor's line); then, on the player's "Fix them now", the older
  maps' finds: Sprout Village's two lilac ramps and the welcome arch's feet, Mossy Woods' dock posts, poetry board
  stakes, root arches, floor bits and gathering beds, Clover Hills' trapdoor frame (now a plank rim flush with the
  floor) are all planted. The rule skips the ground's own strips (a lane is the floor), flat marks lying on the floor's
  lip (mats, puddles) and anything hidden behind what's drawn after it.
- The full test run before the commit (2026-12-07) found two more: the fishing spot stood on the east bank, the floor
  the Lantern Tanuki walk; and the ice cubes and lemon sat lower than a ledge may over the ground. Now the cubes and
  the lemon are `afloat` (a thing riding the pond only has to sit on the water's skin), you fish off the east ice
  cube into the open water with the fish sign on the bank (`sign`), and the iced pond is `noWade`: walkers turn at
  its banks. (They waded right under the cube, tall enough to bump you; the fishing test now checks every walker's
  real range for that, which found the same at Mossy Woods' and Sky's docks, now `noWade` too.)

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawTeaFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the tea rows and the floor, stone on
the summit and round the pools, crystal on the ice.

- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
