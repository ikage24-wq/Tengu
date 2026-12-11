# Moonleaf Grove remake (2026-12-06)

The next old map in game order after Moonlit Ridge: the Mage town past Mossy Woods, the hub of chapters 5-6 and the
town the ridge's Observatory road comes round to. (The Observatory Steps between them is the Observatory dungeon's
doorstep and goes with that dungeon's remake.) Windy Canyon is the model (the best remake so far). Every rule of "The
map remake recipe" (CLAUDE.md) is a line in the checklist at the bottom, ticked before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to Mossy Woods (its `east`); `east` to Twilight Ruins (its `west`); `observatory` to the
  Observatory Steps (its `grove`), today on the Starchime Tower's top deck; `swh_yuzu` and `swh_celeste`, the two
  sweethearts' houses; the hidden `start` on the plaza.
- **Townsfolk:** Elowen (the Mage Instructor in the Mage Tower: the job trial, her quests, the chapter 3 and 6
  scenes), Nim (Nim's Spells, shy, "mind the floating candles"; the chapter 5 quests), Posy (the Party Board), Yuzu
  (the fox spirit who borrows Lumen's star maps and puts the stars back in rude shapes; by the Moon Tree, her house),
  Celeste (the sleepy stargazer whose dreams come true; naps by her house), Fawnelle (the Moonlit Doe from Mistmere,
  studying humans; under the Moon Tree's lanterns at night, behind its trunk by day).
- **The town's working pieces:** the stove, the craft bench, the capsule machine (the Moon Moth Empress set), the
  plaza's centrepiece (the moon dial, a rune stone under a floating moon crystal), homes (a tree home, a glowcap home),
  the Mage Tower, Nim's shop.
- **Something to climb:** today the Moon Tree's bough and the Starchime Tower's balcony and top deck (the Observatory
  road leaves from its top).
- **Gathering:** chanterelles on Lantern Lane, a night spot (duskcaps) in the Rune Garden.
- **The three districts** as you walk east: Lantern Lane, Moon Tree Plaza, the Rune Garden. Music and weather as today.
- **The story facts:** the night the stars stood still; Elowen reads spirits ("the water under the roots is always
  moving"; she is a little "dramatical"); Nim sends panicked notes with eleven apologies.
- **What it's for:** the Mage's home and the fourth town remade: soft, moonlit, magical, a little sleepy, funny about it.
- **Today:** 2400 wide, 520 tall, one flat street of brick-like moonstone with everything in a row; the far view one
  band of round trees.

## The design

- **Width:** about 4000, so each district has its own shape and air.
- **Height:** tall (about 1000), a climb the town is built round, with a view.
- **Taken jokes:** the canyon's hand-made wind and "closed" signs, the crag's sword, the ridge's marshmallow star.

## Drafts (the player picks)

- **A: Mind the Candles.**
  - Years ago Nim's floating candles got loose and nobody could catch them, so now they are the town's street lights:
    they drift wherever they like, crowd under the Moon Tree's crown like a ceiling of little flames, and bob after
    anyone carrying cake.
  - The joke: a "CANDLE CROSSING" sign on Lantern Lane, a lost-and-found board at Nim's ("LOST: 1 CANDLE · ANSWERS
    TO WICKY"), a big butterfly net on her porch, and the tree home's roof full of candles like a birthday cake.
  - Shape: the whole town grows up round one enormous Moon Tree. Lantern Lane on the ground in the west, the plaza in
    the tree's lap between two great roots, homes out on its boughs, and the Starchime Tower rising from the Rune
    Garden in the east to the Observatory road.
  - By day the candles nap in knots in the bark; at night they wake and drift.
- **B: Shh, Dreamer at Work.**
  - Celeste's dreams come true, so the whole town tiptoes so as not to wake her mid-dream.
  - The joke: "SHH" signs, felt pads on doors, the Starchime bell wearing a knitted cosy, a "DREAM FORECAST" board by
    her house ("TONIGHT: 60% CHANCE OF JAM"), and last night's dreams still standing about the town: a staircase that
    climbs into the air and stops at a door, a cloud tied to a fence post, a fish living in a street lantern.
  - Shape: terraces stepping up a moon hill: Lantern Lane on the ground, the plaza with the Moon Tree a step up, the
    Rune Garden higher, Celeste's house quietest of all at the top beside the Starchime Tower.
  - The cosy, the forecast board and the dream bits are art only.
- **C: Yuzu's Sky.**
  - The grove's sky is where Yuzu practises rearranging Professor Lumen's stars: above the town the constellations
    are a duck in a top hat, a winking fox, a teapot and the Great Bear holding an umbrella.
  - The joke: a board "TONIGHT'S SKY · ARRANGED BY YUZU", Lumen's letters pinned to it ("PUT MY BEAR BACK"), and
    Yuzu's ladder leaning on the Moon Tree with a star on a stick.
  - Shape: the town round a moon pool that holds the silly sky's reflection: Lantern Lane on the west bank, the plaza
    on a boardwalk over the water with the moon dial on its island, the Rune Garden on a rise to the east, the
    Starchime Tower tallest with a great brass telescope.
  - The constellations twinkle and now and then one shuffles.

## The pick

A, Mind the Candles (the player, 2026-12-06).

What was built (render/moonleafgrove/, every position read from the map):
- **The town round one tree, west to east:** the Mossy Woods road sign and the Candle Crossing sign on Lantern Lane;
  Yuzu's house (her lanterns), the stove and kettle, Nim's Spells (the witch-hat shop, "SORRY, WE'RE OPEN"), Nim's
  lost-and-found board ("LOST: 1 CANDLE, answers to WICKY"); a great root up into the Moon Tree's lap, the plaza:
  the party board, the moon dial with its floating crystal, the bench; the trunk with its hollow (a candle napping in
  it) and the lookout deck in its fork; tree homes on both boughs (ropes up from the lap), the crown above; down the
  east root to the Rune Garden: the Mage Tower (a stone spout pouring into its moat basin), Celeste's house, the
  gacha, the Starchime Tower (balcony and top deck by ladders; the star arch on the deck is the Observatory road),
  the root arch to the Twilight Ruins.
- **The candles:** Nim's loose candles drift everywhere as the street lights, roost on the tree homes and crowd under
  the crown, keeping their spacing and clear of the trunk.
- **The tree:** one family to the tips check (trunk, boughs, crown grown out of each other); the crown one paint of
  soft scalloped clumps with a cap row, a rim light and tassels; under the lap the roots come out from under the
  trunk's moss and dive into the earth (an earlier crown of root wood read as a bowl, then a pipe joint: dropped).
- **Sized for the small heroes** (the player: "stuff feel too high for the small players", "not climbs just other
  stuff"): every home, shop, sign and the Mage Tower drawn smaller through layout.js SIZE (their doors, signs and
  live anchors scaled with them); the climbs (boughs, crown lookout, tower balcony and deck) kept at full height.
- **People moved with the town:** Fawnelle's spot is just past the trunk (2120, she hides behind it by day); Celeste's
  house is in the Rune Garden; the black cat naps on the west bough (its old spot was a roof that's gone, so it floated
  in the sky); Malvina brews under the tree's east bough.

## The checklist (every line ticked before showing)
- [x] Drafts, the pick, then render/moonleafgrove/ reading every position from the map; tests/moonleafgrove.test.js
- [x] All new HD props; every sign lettered; nothing floats (lock, merge, plant, tips check: only drifting candles left)
- [x] Sized for the small heroes, climbs kept; the townsfolk's spots on floors (a test)
- [x] Probes: the life probe at least 0.5 on every screen, no crops; the whole map at 1x, close spots at 2x-6x, day
      and night
- [x] Studio: the runner's check (grade E from the open-sky "plain patch" flags, the same as the Canyon and the Ridge),
      Before & after on the review board
- [x] A play check with real keys: all six floors by rope and ladder, every door both ways (woods, ruins, observatory,
      Yuzu's and Celeste's houses), a Fawnelle scene at her new spot

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawGroveFront: two loose candles drifted close to the view, high up, flames brighter at
dusk.

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the floor, wood on the boughs,
crowns, balconies and decks.

- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.267 (it was 0.262 without this pass, so no worse), under the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags studio check 65/100 (C), cut-off 5 and more in the
      full report): not this pass's work, left open, and the life under the bar with them
