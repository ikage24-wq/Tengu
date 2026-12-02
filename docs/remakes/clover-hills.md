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
