# Dawnlight Beach remake (2026-12-01)

The very first map a new player sees: the first of the "first 30 minutes" remakes from scratch (the player's call,
2026-12-01), built to the Manor's quality in the beach's own style (CLAUDE.md, "The Manor is the quality bar").

## What the game needs from it (keep all of it working)

- **Where you wake:** the hidden `start` portal; the opening scene (`data/story.js`, the prologue's last steps,
  `onMap: 'dawnbeach'`) puffs clouds round you, places Kuro at x 640 and has him run to you.
- **The tutorial lessons, in order** (`world/tutorial.js`): walk 90 px; jump up onto anything 20 px above the floor;
  hold Up on a rope; talk to Kuro (Washed Ashore); bag and stats (anywhere); Kuro again (A Better View); stand up
  high (the quest's `above: 400`: feet at y 400 or higher, change it with the map); the east door to the Practice
  Field (`east`, to `trainfield`'s `west`).
- **Kuro** stands for both his quests; his lines say your boat washed up "full of... fluff?" and the wind hasn't
  blown in weeks.
- **A Better View** says: climb to the high ledge over the beach and look out to sea, where you spot the dock.
- **Gathering**: kelp on the dune and a tree on the clifftop (`data/gathering.js`). No fishing and no mining on the
  tutorial beach (the player, 2026-12-01); the Sand Flounder, only caught here before, moved to Pastel Harbor.
- No monsters, no hunters; tropical critters; the beach sound; off the world map (an island off the coast).

## The design

- **What it's for:** the first minute of the game: learn to walk, jump, climb and talk, on a calm, inviting morning
  beach.
- **Its landmark:** your boat, washed up on its side and spilling pink Mochi fluff all over the sand (Kuro's line,
  made true). Second: the lookout, the one tall thing, where you see the dock across the water.
- **Its joke:** the windless isle. A limp windsock, a kite lying in the sand, a pinwheel that won't turn, a beach
  umbrella's flag hanging straight down; and your fluff everywhere.
- **The route, west to east:** wake by the boat, walk, a low step to hop, Kuro's little camp, the lookout climb,
  the way on east. Every lesson meets you in the order the tutorial asks for it.

## Drafts

A: the boat and the lookout rock (flat beach, one big rock). B: tide pools and a driftwood lookout tower. C: a cove
with a cliff to climb, the lookout and the way out on top (taller, the climbing lesson built in). The player picks.

## Built (2026-12-01): draft C

A sandy cove (`grounds`: sand, then the canyon's sandstone from the cliff at x 1120). The hop is a dune in the
ground itself, not a ledge in the air. A rope at the cliff's foot, two rock shelves rooted into the cliff, the top at
y 380 (the lookout quest's `above: 400`). Dressing (`data/rooms/dawnbeach.js`): the beach library's outrigger (your
boat, 2.2x) brimming with `mochi_fluff_1`, a kite in the sand (`kite_sand_1`), the pinwheel on the dune, the parasol,
Kuro's palms and hammock, palms in the back layer; on the cliff `sea_vine_1` over the edge, `cliff_tuft_1` in its
cracks, `gull_nest_1` on the top shelf; on top the lifeguard tower as the lookout, `windsock_limp_1`, the signpost.
