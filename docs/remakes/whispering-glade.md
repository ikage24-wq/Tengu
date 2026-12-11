# Whispering Glade remake (2026-12-06)

The next field map in game order after Mossy Woods: the last old map of the Harbor area, Lv 18-21. Every rule of
"The map remake recipe" (CLAUDE.md) is a line in the checklist at the bottom, ticked before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:**
  - `west` to Mossy Woods (its east canopy door `glade` comes out here, so the west door sits up high on a branch
    level, not on the floor);
  - `bower` to Sylvana's Bower (its `west`), story-locked until story_3_2 ("Thorny vines close the way to the
    bower"): it must read as the far end of the glade, past the falls, with the thorns painted shut before.
- **Its monsters, Lv 18-21:**
  - Puddle Kids in the meadow and round the pool (habitat: naps, a home);
  - Blossom Fairies up through the grove (habitat: naps).
  - Spawned by the field rule (`spawnRule`), no hand-placed lists, at least today's monsters per screen.
- **Gathering spots:** whisperberry ×2, fibre, ore, honey, night herb, each on its own painted place.
- **Fishing:** the pool under the falls (tier 2).
- **Quests:**
  - story_3_1: visit the glade, calm 15 Blossom Fairies;
  - kestrel_glade: reach the fairies' hoard at the top (stolen wind chimes, three spoons, a lunchbox, Kestrel's
    arrow); "visit above y 500" becomes "visit the hoard's ledge";
  - the Sylvana rematch (TRIALS bower) fights on the glade floor: it needs a wide flat stretch.
- **The rest:** the spirit's spot, a blossom spring, the mist updraft by the falls, lamps.
- **Story states:** before Chapter 3 Sylvana weeps and writes sad poems ("Sad is catching"); after it "the glade sings
  on its own". So two looks: weeping (blues, drooping heads, tears) and singing (colour back, flowers open, a hum).

## The design

- **What it's for:** the quiet dead end of the woods, the doorstep of the Dryad Queen's bower. A field for Lv 18-21
  that ends at a boss door, so it should build toward that door: you climb, the place gets stranger and sadder,
  and the door is the top.
- **Width:** 1000 now (one screen and a bit); about 2400, so the meadow, the pool and the grove each have room.
- **Height:** kept tall (meadow floor, the cliff terraces, the grove up top), the woods' canopy door joining
  at the middle level.
- **Carries on from the Woods' "Sad Is Catching":** the leaves are at their palest and bluest here; this is
  where the sadness comes from.

## Drafts (the player picks)

- **A: The Weeping Falls.**
  - The waterfall is Sylvana's crying. A great old tree on the top cliff weeps, and its tears pour down the rocks
    as the falls into the pool (the fishing pool, the landmark and the heart in one).
  - The joke: the Puddle Kids hold a "TEAR COLLECTION" bucket line under the falls, passing buckets along to fill
    a sign-posted "RESERVOIR (FULL)"; a soggy notice board: "PLEASE DO NOT FEED THE SADNESS".
  - The bower door hides behind the curtain of the falls at the top, thorns across it.
  - After Chapter 3: the falls turn to a sparkling, singing cascade; the buckets become a bucket band.
- **B: The Poetry Stage.**
  - Sylvana's poetry readings happen here. The glade is an open-air theatre: the terraces are flower-step seats
    rising up both sides, facing a stage of roots under a giant drooping tree, its curtain made of vines (the bower
    door is behind the curtain, thorned shut).
  - The joke: a huge billboard of tonight's reading ("ODE TO A DAMP LEAF, PART 47") and Blossom Fairies sitting in
    the seats holding up tiny hankies; a box office with a "SOLD OUT (OF TISSUES)" sign.
  - The pool is the flooded orchestra pit (fishing).
  - After Chapter 3: the stage is a choir; the billboard reads "TONIGHT: A HAPPY SONG (FINALLY)".
- **C: The Fairies' Hoard.**
  - The Blossom Fairies are magpies: everything stolen from the harbour is piled into a giant nest at the top of
    the glade's tallest tree (Kestrel's quest). The whispering is hundreds of stolen wind chimes hung through the
    branches.
  - The joke: a "LOST PROPERTY? NO." sign at the foot of the tree; teaspoons as wind chimes; a lunchbox as a
    fairy's front door.
  - The pool and falls stay below, and the bower door is up beside the hoard, through the thorns.
  - After Chapter 3: the chimes ring in tune, the stolen things are given back in a pile with a sorry note.

## The pick (2026-12-06): B, The Poetry Stage

The player: "B looks unique lets go with that, never reuse props and drawings for now, always create new hd ones".
- Every prop and drawing is new for the Glade (render/glade/pieces.js); only shared code helpers are reused.
- 3200 wide (the draft's 2400 left too few floors for the monsters once the doors, climbs and spots took their
  room). From the woods' arch the seat rows step down east, 80 px a row; the dress circle hangs over them (its
  bell-pull the climb up); the box office stands in the stalls; the pit is flooded (the fishing spot); the root
  stage under the stage tree, its catwalk (curtain cords up), the royal box up in the crown (the sandbag rope, or
  the fog machine's mist), the backstage door in the roots; the billboard on the lawn, its ledge up a ladder.
- Weeping before Chapter 3 (blue-pale leaves, drooping flowers, "Ode to a Damp Leaf (part 47)", the door thorned
  shut); after it the glade sings (green leaves and blossom, lifted flowers, "A Happy Song (finally)").
- Story line changed to fit: the bower is "behind the glade's stage, through the little door in the stage tree's
  roots" (it said "past the waterfall").
- The old glade backdrop, its valley cliffs and their landmark are deleted.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [x] Roomy: groups have air; districts by purpose, not props spaced evenly along a line
- [x] Concept pictures (self-check caught and fixed: willow crowns that read as umbrellas and then had zig-zag
      hems, pools that looked like boats, buckets floating beside the Puddle Kids, two fairies off their branch ends,
      a rock lid over the bower door with nothing under it, a curtain rod with no posts, words hanging in the air
      above the reservoir and the box office, the billboard cut off at the edge): everything grounded (trees on the floor, ledges growing from cliffs and branches, doors on
      floors), no floating, no seams, lettering not plain, at the softer standard

Building (after the pick)
- [x] render/glade/layout.js reads every position from the map; added to PAINTED_LAYOUTS; a sync test
- [x] Painted once, the softer standard: thin own-tone outlines, no blob rows, grass as blades, clusters with room
- [x] Every sign in a lettering style; the ore spot is the mining rock with nothing painted under it
- [x] Solid where you stand; joints where the ground changes kind painted over; water where things float
- [x] Alive: every thing has `life`; the landmark's joke acted out; the life probe at least 0.5 on every screen (0.70-0.78)
- [x] Far view: at least four painted layers, life in three, the neighbours showing (the woods west, the bower's tree)
- [x] Spawns by the field rule (tests/habits.test.js); each gathering spot on its own place (tests/gathering-fit)
- [x] Every state: day and night, weeping and singing
- [x] Player round 1 ("sharp edges, cropped pixels, bad outlines, a bit ugly"): every closed shape rounded with
      soft() (the Catmull-Rom cr() overshoots: boxes bulge, thin shapes loop); outlines clipped with their fills
      (lineClip); every piece's box holds all its ink (field-stage cropProbe('gl:'), only the earth strips' shared
      seams); stage roots, crown, pit bank, willows redrawn
- [x] Player round 2 ("needs to feel alive, polished and cute"): the stage tree's face (weeping: shut teary eyes,
      worried brows, tears rolling, a sigh opens an "oh"; singing: ^ ^ eyes, a humming mouth, notes floating up); the
      flower chairs sway (dance once it sings) and lean aside for whoever passes, the lawn's flowers too; soft shadows
      under every prop; a spotlight from the royal box sweeping the stage and following you on it; drips and ripples
      on the pit; the SOLD OUT small print on its own slip; long playbill titles fitted to their paper
- [x] Player round 3 (close-ups of the royal box's boughs crossing in an X on the trunk's top and the stage's foot as a
  thin point over the pit's bank stone; "make a check for this", "props that looks unmerged and out of place", "build a
  merge and auto lock"): the boughs are now a fork grown out of the trunk (one outline); the stage's toes are blunt and
  stop short of the pit's bank stones (kept to their own strip); the tree's roots end in blunt feet; every prop is
  placed by the auto lock (fog machine off the roots, footlights out of the doorway, flowers off the ore spot, chairs
  clear of each other and the tissues); the royal box widened east so the fog still lifts you into it; curtains hang
  straight behind their posts, cords down the posts' middles, the post collars under the valance; the arch's feet
  planted in moss; ladder feet, lantern knob, chair moss mounds, booth eave. The tips check comes back empty across
  runs in both moods; the lock test, glade tests and crop/life probes pass.
- [ ] Self-check: studio status, the runner's check, Before & after, review.mjs add

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawGladeFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass on the floor, wood on the balconies,
rails, boxes and the billboard.

- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-glade.jpg
