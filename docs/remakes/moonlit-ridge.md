# Moonlit Ridge remake (2026-12-06)

The next old map in game order after Ember Crag: the night hillside past the warriors' town, Lv 29-33, on the way to
the Observatory. Windy Canyon is the model (the best remake so far). Every rule of "The map remake recipe" (CLAUDE.md)
is a line in the checklist at the bottom, ticked before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to Ember Crag (its `ridge`), at the west end on the ground; `observatory` to Observatory Steps
  (its `west`, labelled "Star Observatory"), at the east end on the summit.
- **Monsters:** Lupina (Lv 29, the wolf pack) in the meadow and round the den; Meteor Maidens (Lv 33) on Howling Rock.
  A field map: the field spawn rule from its own floors, at least today's monsters per screen.
- **The quests that climb it:** Howling Rock's top must be a real summit you climb to (Lumen's "Where It Landed" and
  "Send It Home" visit it above 520 today, Brann's "Howl at the Moon" above 510); the numbers move with the new layout.
- **Gathering:** wood, moon thyme (two patches), ore, a gem ore, a night spot; each on a painted place of its kind.
- **A moving part per zone:** today the moonbeam updraft through the moon gate, the cloud ferry over the dip, a gust at
  Howling Rock's foot.
- **The story facts:** always night. The night the sky stood still, every star stopped; the wolves howl louder every
  night to start them again (it cracked Lumen's lens). One star fell anyway, onto Howling Rock: a crater on its top,
  and the Meteor Maidens climbing out of it, "warm as bread", are the star's pieces trying to punch their way home.
  After "Send It Home" a new star winks on over the ridge. Brann's shield is carried up Howling Rock to calm the pack.
  Kestrel watches arcs from the top of the ridge.
- **What it's for:** a mid-level hunting field and the climb to the Observatory: quiet, silvery, a little lonely, and
  funny about it.
- **Today:** 2000 wide, 900 tall, three steps (meadow, knoll, summit); a stone moon gate, a den in a boulder, a
  wolf-head rock. Flat-looking, the far view one band of mountains and a moon.

## The design

- **Width:** about 3600, so each zone has room: the Moonlit Meadow open and soft, the Wolf Den tucked in a hollow,
  Howling Rock big enough to climb round.
- **Height:** tall, zones by height (about 1300): the meadow on the ground, the den on a middle shelf, Howling Rock's
  summit at the top, where the Observatory road leaves.
- **Taken jokes:** the canyon's "wind made by hand" and its "closed" signs, the crag's sword. The ridge's joke is its own.

## Drafts (the player picks)

- **A: The Pack Choir.**
  - The wolves really believe that if they sing well enough the stars will start moving again, so they rehearse:
    Howling Rock is their stage, a rock shell with three tiers of risers, the crater on its crown.
  - The joke: a proper choir. A conductor's stump with a bone for a baton, a music stand of paw-print notes, a
    painted "PACK CHOIR · PRACTICE NIGHTLY · ALL NIGHT" board, and by the road in from the Crag a post of earmuffs,
    "FREE · TAKE ONE", for anyone walking through. One wolf always a beat late.
  - Shape: the meadow and the moon gate on the ground; the den in its hollow on the middle shelf, the pack's sleeping
    nest; Howling Rock's risers up to the crater and the Observatory road.
  - After the star goes home: a new star over the stage, and the board gets a paw-stamped "ENCORE!".
- **B: Still Warm.**
  - A frosty blue night ridge, silver grass stiff with rime, except one ring on top: the fallen star's crater still
    glows like an oven, and inside its warm circle the grass is green and flowers bloom out of season.
  - The joke: the whole pack has moved out of the den to sleep curled round the crater like dogs round a stove, and
    someone put up "PLEASE DON'T TOAST MARSHMALLOWS ON THE STAR" next to a bucket of toasting sticks. The Meteor
    Maidens step out steaming, warm as bread.
  - Shape: the frosty meadow and the moon gate on the ground; the den on the middle shelf, empty but for one sulky
    wolf with a hot-water bottle; Howling Rock's warm crown at the top.
  - After the star goes home: the crater cools into a small star-shaped pool that holds the new star's reflection,
    and the pack trudges back to the den.
- **C: Lost: One Star.**
  - Across the sky, a dotted outline marks where the star is missing, like a gap in a join-the-dots picture.
  - The joke: the wolves treat it as a lost pet. Posters on every tree and rock, "LOST: ONE STAR · ANSWERS TO
    TWINKLE · REWARD: ONE HOWL", and next to Howling Rock the pack's wobbly tower of crates, a cart wheel, a
    wardrobe and a ladder, built to put it back, a long way short of the sky.
  - Shape: the meadow and the moon gate on the ground; the den on the middle shelf with the poster workshop (a paint
    pot, a stack of posters); the wobbly tower as the climb up Howling Rock to the crater and the Observatory road.
  - After the star goes home: every poster gets a paw-print "FOUND!" stamp, and a little flag on top of the tower.

## The pick (2026-12-06)

The player: "B" (Still Warm).

## Build notes

- Howling Rock is the summit (crown y 480, under every quest's summit line), a wolf's head of bedded rock howling off its
  east end, an icefall down its face. The crater sits on the crown with the pack curled round it on a warm ring of
  green turf; the tor beside it holds the marshmallow sign and the bucket of toasting sticks.
- The moon gate's lintel is a ledge: the moonbeam (updraft) lifts you onto it, and a rope tied round it lets companions
  climb (the route finder knows ropes, not updrafts).
- The den is dug into the den hill's foot; the sulky wolf hugs a hot-water bottle until the star goes home, then the pack
  sleeps heaped in the den with it and the crater is a cool star-shaped pool (scene.js hands `starHome` from Lumen's
  "Send It Home").
- Night always (the art), the shared day clock tints over it, never ownLight (stargazing dates need the real night).
- Life: night clouds and mist drifting, frost twinkles on the faces, slope and snowcaps, rime flakes, grass swaying, the
  pack breathing and peeking, the crater's heat; the life probe 0.50-0.76 on every ground screen.
- tests/moonlitridge.test.js holds it together (11 tests). The studio check grades it E for "plain far view" patches,
  as it grades Windy Canyon and Ember Crag.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [x] Roomy: groups have air; zones by purpose and height, not props spaced evenly along a line
- [x] Concept pictures (self-check caught and fixed: Howling Rock as a blank cliff filling the lower half, then
      a bare slab; the Observatory dome behind the rock's muzzle; labels over the den and the moon gate): everything grounded, no floating, no seams, lettering not plain

Building (after the pick)
- [x] render/<ridge>/layout.js reads every position from the map; added to PAINTED_LAYOUTS; a sync test
- [x] Painted once, the softer standard: thin own-tone outlines, no blob rows, clusters with room; all new HD props
- [x] Every sign in a lettering style
- [x] Solid where you stand; joints where the ground changes kind painted over
- [x] Alive: every thing has `life`; the landmark's joke acted out; the life probe at least 0.5 on every screen
- [x] Far view: at least four painted layers, life in three, the neighbours showing (the crag, the Observatory)
- [x] Field rule spawns, no heaps, monsters per screen kept; every gathering spot on its own kind of place
- [x] Every state: night always, before and after the star goes home; every scene restaged and played from its start
- [x] Lock, merge, plant, tips check; every prop looked at close at 2x, the whole map at 1x
- [x] Self-check: studio status, the runner's check, Before & after, review.mjs; a play check with real keys: every
      rope, every door, every quest summit reached

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawRidgeFront: near soft rime flakes, melting into drops near the fallen star (unless it
has gone home), warm motes rising off its ring.

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the floor and the hills, stone on the
lintels, tors and peaks.

- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.321, over the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags studio check 53/100 (D), tips 6, cut-off 3 and more in
      the full report): not this pass's work, left open
