# Sprout Village, remade from scratch (2026-12-16)

The first maps get the dungeon rooms' brief: heavily polished, alive, words made of the place's own material, layout
free to change. The sentence the map is built from: **the wind stopped, so the whole village takes turns heaving one
long rope by hand, and everything in town is hitched to it.**

- **The rope** (`sproutvillage/machine.js`, `turnOf`): Bram, Dot and Lump heave it by the windmill. One heave moves the
  sails, the flour sacks on the line over Market Lane, the bakery's kneading bowl, the capsule machine, the fountain's
  pump, the bunting, and Kestrel's loop of moving targets. **Yellow means it turns with the rope**, and nothing else is
  that yellow.
- **When the wind is back** (the finale, `map.sproutWind`): it all runs by itself, the last of the bunting lifts, the
  pennants fly, the smoke leans, and a plaque over the mill's door thanks the player by name.
- **The ground is a hill** now, not a flat street: up from the boat to Market Lane and Windmill Square, down to the
  range and the meadow. Vegetables grow on its banks; no bank is steeper than a run (tests measure it).
- **Cut open:** seven cellars under the houses (festival lanterns, a turnip too big to pull, the bakery, capsules, the
  mill's gears, the fountain's cistern, Malvina's lab with its spyglass), roots, lost things, the bones of a whale-fish.
- **A second way through:** the bakery's hoist to the roofs, the mill's ladder, and a ride back down the flour line.
- **Words:** clipped out of hedge, in the village's own round hand, standing on boards; they flower as you come near (`words.js`). Doors keep the game's own labels.
- **Far view** (`back.js`, `layout.js BACK`): Sunny Dock where you came from, the Queen's palace where the story goes,
  the meadows ahead, and the rest of the village over the hill.
- **No animals added.**

## The art pass (2026-12-16, the player: "i want all to feel from the same game")

Layout, story and jokes as they were; everything painted again in the harbor's way: thin outlines in each thing's own
deeper colour, broad soft earth, crowns and roofs with light lying over them, fewer buried things.

- **The far view** is new: morning cloud, Sunny Dock's island, the palace on its hill (petals drift from it), the
  mountains and flower fields, and the rest of the village on a near hill.
- **No faces on things:** the Mochi gates are stacked rice cakes under icing with paper lanterns (they light as you come
  near), the fountain's top is a stone bud, the chalk drawing is a flower.
- **The views through the doorways** fill their doorways. A cloud in one must not be thinned with `thin` (farkit.js): it
  rubs a hole in the sky painted behind it, and the village shows through.
- **The cellars** are lighter and warmer, their pipes, stones and boats painted, with no dark line round them.
- **At night** the near hill's strips are laid first and all their night sides after, or each join shows as a pale line.

Checks: `tests/sproutvillage.test.js` (ground, decks, slopes, the roof route, the cellars), the far view and "every
thing has life" lists have no old gaps left. Found on the way: scenes used to stand people at fixed heights; they now
stand on the ground wherever it is (`world/cast.js`).

---

The notes below are the first remake's (2026-12-02); its layout and art are gone.

# Sprout Village remake (2026-12-02)

The fourth of the "first 30 minutes" remakes from scratch, and the biggest: the first town. Built to the Manor's
quality in its own style (CLAUDE.md, "The Manor is the quality bar"); a clean town (one clear heart, groups with room
round them, not a long line of evenly spread props).

## What the game needs from it (keep all of it working)

- **People:** Mira (the guide, near where you arrive), Lulu (stylist), Pip (shop), Posy (party board), Clover
  (stable), Kestrel (the archer instructor, at the range), Malvina (her cursed wares). The data tests want shops and
  instructors within 700 of the plaza.
- **Their 37 quests and 39 scenes**; 10 of those scenes stand people at fixed spots, and chapter 1's opening scenes
  (prologue, ch1_open, ch1_hello, ch1_wind, ch1_baby_done, ch1_queen_done, ch1_sour, ch1_end) play here: every one is
  restaged and played after the remake.
- **Doors:** `start` (off the boat from Sunny Dock), `east` to Petal Meadow, `coin` to Coinbridge, `palace` (the
  Queen's palace, a Mochi door), `dawnpalace` (Palace Lawn), `garden` to the Mochi Market.
- **Town things:** `plaza` and `fountain`, the town `stove`, the craft `bench` in its `workshed`, the `gacha` capsule
  machine, the windmill (its balcony up a ladder) and the watchtower deck, the archery range (bow rack, targets), the
  street lamps, Poppy's House (a sweetheart's door).
- **The story here:** the Mochi blew away on festival night (an empty cushion on every doorstep); the wind hasn't
  blown since.
- Adventurers live and work here (they use the stove and the bench); escort quests and the Mochi doors start here.

## The design

- **What it's for:** your first town: meet Mira, learn where things are, feel at home. Everything a new player needs
  is easy to find.
- **Its landmark:** the windmill, standing still. The joke: with no wind, the villagers turn its sails by hand (a
  rope and a team of helpers), or the miller pedals it.
- **Its heart:** Windmill Square: the fountain, the stove, the capsule machine; the lanes lead to it.
- **Its story:** the empty Mochi cushions on the doorsteps stay, quiet and sweet.

## Drafts

A: up the hill to the windmill (the village climbs in gentle tiers; the square and windmill on top, the range past
it). B: round one big square (a compact village, everything gathered round one square in the middle). C: the river
village (a little river through the middle with a bridge; a water wheel mill, since the windmill can't turn). The
player picks.

## Built (2026-12-02): draft C

The river at x 1490-1670 under a footbridge, the east bank's square a step up (y 456) from 1740 to 2320. West bank:
the doors, Mira, the farmhouse and Poppy's bakery as before, then the capsule machine (1170), Lulu (1290) and Pip
(1430) by the river. East bank: the windmill (1800) with a new spinning `water_wheel_1` in the river beside it
(placed props can `spin` now, render/roomsheet.js), the stove, the fountain, the workshed (2170) and Malvina (2275);
then the Mochi Market door (2400), Posy, Clover and Kestrel, the watchtower (2780) and the range; the east door at
3250 (the map is 100 wider). The plaza (1990) keeps every shop, teacher and the bench within 700. Restaged: Pip's
lunch, Lulu's winter, Clover's parade, Malvina's four scenes (the villagers now come from the square, west of her),
the festival finale round the windmill. The duck pond's fishing spot moved onto the footbridge.
Along the way: the fight tests reroll their dice as the fight starts (so moving a town can't change a boss test),
and The Sulk's Mood Swings gives the second mood 0.55 of the time left (0.45 was a step too short for a person).

## Redrawn to the Manor's quality (2026-12-02)

The player: "I want a redraw for sprout village to match the manor, needs to be perfect, since its the starter area".
A concept first (tools/zz-sprout-concept.html, saved to the outbox as studio/concept/sprout-village-concept.png), then
"a lot of stuff are close to each other, u can make the map much wider": the town went from 3300 to 4900 wide.

- **Layout:** Gate Lane 0-1950 (the Mochi gate to the palace 120, the welcome arch / Palace Lawn 380, Mira's kiosk 620,
  the Coinbridge road 900, the farmhouse 1180, Poppy's bakery 1505), Market Lane (the capsule machine 2060, Lulu 2260,
  Pip 2380), the river 2480-2680 under its footbridge with the mill's wheel, Windmill Square a step up 2750-3650 (the
  windmill 2810, the stove 2980, the plaza 3100, the fountain 3120, Posy's party board 3260, the workshop 3420,
  Malvina's tower 3560), the Mochi Market gate 3780, the Archers' Range (Kestrel 3860, her lodge 3990, Clover 4110, the
  watchtower 4220, the bow rack and targets 4300-4590), the meadow gate 4840.
- **The art:** render/sproutvillage/ (ground.js, buildings.js, index.js), every piece painted once with the bosses'
  kit, like render/manorgate/. The map's floor is `painted`; it keeps no cottages, town pieces, deco or room dressing.
  Live: the windmill's sails (still until the wind comes back, with the plaque), the water wheel and the river, the
  stove's fire, lid and steam, the fountain's water, chimney smoke, lamplight at dusk, drifting petals.
- **Rules touched:** the town closeness rule (shops, stove, bench, board and teacher near the plaza) went from 700 to
  850 px, so a wider town keeps its square roomy (CLAUDE.md and the data tests).
- **Restaged:** Pip's lunch, Lulu's winter, Clover's parade (now by Clover at the range), Malvina's four scenes, the
  finale, Mira's baby-Mochi cushion, the townsfolk (kids on the square, chickens by the farmhouse, the cat on the
  balcony, the apprentices at the targets).
- **Fair-fight fixes found on the way:** the fight checks now reroll the adventurers' dice as the fight starts too; Twin
  Twirl takes a second longer when the two sisters coil side by side (their joined ring could pen someone at a wall).

## Polish round (2026-12-02): the finished-town standard

The player asked for every polish idea and for it to be the standard (CLAUDE.md, "The finished-town standard").

- **The landmark's joke:** with no wind, three villagers (Bram, Dot, Lump) heave on a rope over a pulley on the
  windmill's side; the sails jerk round a notch with each pull (townsfolk act `heave`, the shared beat `HEAVE` in
  layout.js). Once the wind is back they go home and the sails turn by themselves. The opening line now says the
  villagers have been turning it by hand.
- **Painted working pieces:** the capsule machine (a flowerpot pedestal, brass collar, sprout cap; its capsules
  still tumble, gacha.js `drawGlobe`) and the craft bench (vise, plank, shavings, anvil sparks).
- **The lane:** doormats (Malvina's says GO AWAY), cart ruts from the Coinbridge road to the farm, puddles, a chalk
  hopscotch by the arch, worn stones at the stalls, flowers between the cobbles (layout.js `LANE_BITS`).
- **Life:** lily pads and cattails on the river, Lulu's hair dryer puffing, Pip's NOT 4 SALE compass, the far palace
  on its own hill passing with Gate Lane. The hand-drawn roof birds, butterflies and bees came out again (animals
  are built on the creature rig; the town's own critters fly here).
- **Doors:** every exit a painted doorway with a peek of where it leads (doors.js), waking as you come, a wipe in
  the destination's colours, name tags only up close.
- **Checks:** night looked at; the wind-back state looked at; the chapter 1 Mochi now goes home to its cushion by
  Mira (it still went to the old spot, 372); a real walk end to end; the doors used with Up; scenes replayed.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawSproutFront: a few near blossom petals drifting past the view (fewer and dimmer at
night); the river's front water is the shared one (render/water.js).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): stone on the street, wood on every ledge and
the planks.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-sprout.jpg
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.309, over the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags cut-off 15 and more in the full report): not this
      pass's work, left open
- [x] render/sproutvillage/layout.js reads every position from the map; its own test passes
      (tests/sproutvillage.test.js)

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
