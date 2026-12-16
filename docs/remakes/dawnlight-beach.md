# Dawnlight Beach, second remake (2026-12-15)

The player: "we need to do this to the first maps. same prompt as the one I sent. for the dungeon remake" (heavy polish, alive, fitting the place, words made of the place's own material) and "you can freely change the layout to make it better". Painted by `src/render/dawnbeach/`; its old dressing sheet (`src/data/rooms/dawnbeach.js`) is gone.

West to east: the broken jetty; your boat, burst open with pink fluff (its deck heap throws you up to the crow's nest); the dune; the crabs' castle, roofed with your fluff; the tide pool; Kuro's camp; the headland with a glowing grotto through its foot. Two ways up: the rope and two shelves, or the net out of the grotto's skylight. On top the lookout, the limp windsock, the signpost and the whale-rib arch.

- Words (OURS, NO WIND, LOOK, FIELD) are the beach's own letters, mother-of-pearl let into driftwood: `paint.js shellWord`.
- No wind: sail, windsock and flags hang straight down. The life is sea, light, fire, steam and things that stir as you pass.
- Few animals, on purpose ("need to chill on the added monsters/animals/critters"): two crabs carrying fluff, their king, one gull, the old turtle, three fish.
- The big pictures are painted one a frame as the map opens (`index.js paintAhead`), so walking to the headland never stalls.
- Tests: `tests/dawnbeach.test.js`.

## Art pass (2026-12-16)

The player: "there is to much ugly dark outlines, i want all to feel from the same game not a cheap asset flip" and "did you also check background?". Layout, jokes and story kept; the painting redone:

- Every outline is the thing's own deeper colour (`OWN`), thin.
- Far view: cloud towers in place of ball clouds, soft light in place of sun wedges, a real village with its mill and lighthouse, feathered palms, a turfed arch.
- Anything heaped (fluff, blossom) is one soft body: `paint.js heaped`. Palms are long feathers with a shaded back row.
- Buried things lie in a few small drifts; the cave has families of dripstone, vines and one soft shaft of light (`shaftPiece`), which falls past the window and not across it (`windowOf`).

---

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

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: the shared front water (render/water.js drawWaterFront): the sea's skin and rings drawn over a
wading hero.

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): sand on the beach, grass on the cliff-top
meadow (x 1120-1500), stone on the ledges, wood on the planks.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: found in the code; not looked at again in this pass
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-dawnbeach.jpg (the map before the remake, 2026-12-01, and now)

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
