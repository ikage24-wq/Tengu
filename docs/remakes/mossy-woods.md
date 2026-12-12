# Mossy Woods remake (2026-12-02)

The next map in game order after Pastel Harbor. The player, asking for it: "please dont fuck it up check it and
rules". So every rule of "The map remake recipe" (CLAUDE.md) is a line in the checklist at the bottom, ticked before
anything is shown, the concept pictures included.

## What the game needs from it (keep all of it working)

- **Doors:**
  - `west` to Pastel Harbor (its east gate), `east` to Moonleaf Grove (its `west`);
  - `manor` up in the west canopy to Manor Hill (its `south` comes out here);
  - `glade` up in the east canopy to the Whispering Glade (its `west` comes out here).
- **Its monsters, Lv 11-18, two a spot:**
  - Moss Piglets on the forest floor and the low branches;
  - Moss Owlets through the branches (a rain-cloud grey owlet chick with a sprout on its head since 2026-12-12);
  - Weeping Lorises in the canopy (the Blossom Red Panda's place since 2026-12-12).
  - Habitats: the piglets play and nap with a home on the floor, the owlets and lorises nap.
  - Spawned by the field rule from its own floors (`spawnRule`), keeping at least today's monsters per screen.
- **Gathering spots:** ore, wood ×2, chanterelle, fibre, honey and a night herb, each on its own painted place.
- **The secret:** the Ivy Gecko mount suns itself on a twig half hidden in the east crown (`finds`, data/mounts.js:
  "Suns itself somewhere high in the Mossy Woods treetops"). It must stay hidden and high.
- **The rest:**
  - the meadow spirit's spot;
  - a bouncy mushroom springing you up;
  - lamps;
  - the quest that has Moss Piglets parked in the middle of the woods road where the carts go (quests.js).
- **Story:** Chapter 5 opens with "someone in the woods is weeping... very theatrical", coming from the Whispering
  Glade just past these woods (Sylvana, the Dryad Queen: "the trees have wept ever since. Sad is catching.").

## The design

- **What it's for:** the long road through the trees between the harbour and the grove. It's a field for Lv 11-18,
  with a climb up into the canopy to the two side ways (the manor, the glade). A step deeper than Clover Hills:
  taller trees, more vertical.
- **Width:** 1800 now, three trees in a row; about 2800 so each zone has air.
- **Height:** kept tall (floor, branchways, canopy).

## Drafts (the player picks)

- **A: The Cart Road.**
  - The woods road runs along the floor, through a giant hollow tree you walk right through (the landmark).
  - The joke, from the quest: Moss Piglets have parked in the middle of the road, and a line of carts waits
    behind them, carters dozing on their seats, a hand-painted "PIGLET CROSSING" sign, a piglet asleep on the sign.
  - The canopy is a little treetop hamlet on rope bridges (the stump house, lanterns).
- **B: Sad Is Catching.**
  - The woods nearest the Glade have caught its sadness.
  - The landmark is a huge weeping willow in the middle. It sobs, theatrically, now and then (a big sniff, a
    shudder, a tear rolling down its bark into a little stream), and its long hanging branches are the climbs.
  - Its tears run into a pond at its foot (a quiet fishing bank).
  - The mossy trees either side sniffle along. A carved sign reads "SAD POETRY READINGS NIGHTLY" (Sylvana's poems
    have reached this far), and the Owlets sit in a row with tiny hankies.
  - The canopy walk leads east toward the Glade, the leaves turning paler and bluer the closer you get.
- **C: The Lost-and-Found Woods.**
  - Everything lost on the island ends up in these trees: umbrellas, kites, socks on washing lines between
    branches, and Captain Rook's lost hat (the harbour's gossip!) on the highest bough.
  - The landmark is a giant old oak with a "LOST & FOUND" counter carved into its trunk, and a bell to ring for
    service that nobody answers.
  - The canopy is a tangle of strung-up finds you climb through.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [x] Roomy: groups have air; districts by purpose, not props spaced evenly along a line
- [x] Concept pictures (self-check caught and fixed: canopy doors with no branch under them, rope bridges ending
      in the air, the manor's roof floating in the far view, two owlets hovering): everything grounded (trees on the floor, ledges growing from trunks and branches, doors on
      floors), no floating, no seams, lettering not plain, at the softer standard

Building (after the pick)
- [x] render/woods/layout.js reads every position from the map (scenery, platforms by `art`, ropes, lamps, doors,
      spots); added to PAINTED_LAYOUTS; a sync test; no position left as a number in the art
- [x] Painted once, the softer standard: thin outlines in each thing's own tone, no blob rows, grass as blades,
      small detail without outlines, clusters with room
- [x] Every sign in a lettering style (never Nunito); every ore spot is the mining rock with nothing painted under it
- [x] Solid where you stand (every branch, bridge and deck backed by its painting); every joint where the ground
      changes kind painted over; whatever floats has water or air it belongs in
- [x] Alive: every thing has `life` and the art does it; the landmark's joke acted out; the life probe at least 0.5
      on every screen (floor, branches, canopy)
- [x] Far view: at least four painted layers at their own depths, life in three, the neighbours showing (the
      harbour's rooftops west, the grove's moonlit trees east, the manor on its hill)
- [x] Every gathering and fishing spot on a painted place of its kind (gathering-fit)
- [x] Monsters by the field rule, no heaps (habits), at least today's count per screen
- [x] Nothing overlaps, floats, hangs past an edge or blocks (crowding); no townsperson or creature in the air
- [x] Every animal a live puppet on the rig (no painted animals); every door's doorway on its floor
- [x] Every state: day and night; the gecko's find still there and still hidden

Self-check before showing
- [x] Every district looked at close in the pane, day and night; every animated piece watched moving
- [x] A real walk end to end with the tour: every floor, every door used
- [x] The studio: status.mjs, the runner's check, a whole-map picture
- [x] The full test suite and the speed check clean

## Built (2026-12-02)

- Draft B. 2800 wide; floor, branchways and canopy; four root-arch doors (the door rules in tests/woods.test.js).
- Caught while self-checking: the doors had a second sign of their own (the game already labels them), crown shapes
  cut flat by their paint box, trunk tops poking through the canopy decks, the gecko in plain view (now it peeks out from
  behind leaves), two leftover door pushes that would have added two more doors, the pond's front water drawn behind
  waders (moved to the front layer), the fishing spot on a monster floor (now a little dock, a quiet nook).
- The studio's check: E 45 at first (plain far view, too light behind the fighting), B 85 after the overhead leaf roof
  and deeper far greens.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawWoodsFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the floor and the willow tops, wood
on the branches, canopy, limbs, bridges, twigs and dock.

- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
