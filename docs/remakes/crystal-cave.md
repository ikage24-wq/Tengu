# Crystal Cave remake (2026-12-07)

The next old map in game order after the Tanuki Tea Terraces: Prismaris's cave, on the way up to the Sky Garden.
Windy Canyon is the model. Every rule of "The map remake recipe" (CLAUDE.md) is a line in the checklist at the
bottom, ticked before anything is shown. Remade from scratch: kept are its level band, its neighbours, its monsters,
Prismaris and his story, and his two thrones.

## What the game needs from it (keep all of it working)

- **Doors:** `west` to the Tea Terraces (their `east`); `east` up the rope ladder through the crack to the Sky
  Garden; `springs` to Serpent Springs; `boss`, the old Crystal Throne (the boss room); `nightthrone`, the Dark Throne
  (Chapter 10's trial). Both thrones stay shut until `story_7_2` (story.js gates, with their notes).
- **Monsters:** Gem Mimics (`crystalslime`, sunbathing up on the Skylight Ledge) and Geode Turtles (`rockgolem`, round
  their lake), by the field rule (`spawnRule`), none in the draught.
- **Prismaris's story:** scared of the dark; in Chapter 10 he drinks every light (the beam goes out, `caveDark`);
  after his fight he has a nightlight of his own (`nightLit`).
- **Gathering:** three mining rocks (a gem in the one by the old throne), three crystal truffles, a duskcap at night
  on the lake shore; fishing off the jetty.

## The design: A, Lights, Please (the player's pick, 2026-12-07)

Concept pictures: tools/zz-cave-concepts.html (tv/studio/concept/crystal-cave-concepts.png).

- **What it's for:** a tall cave to hunt down through, and its one joke: Prismaris is scared of the dark, so he
  catches the one sunbeam that falls through the crack in the roof (a big prism wedged in it, its plaque:
  DAYLIGHT: IN) and bounces it all the way down to his door with three giant crystal mirrors (No.1, No.2, No.3).
  His signs: PLEASE DO NOT BLOCK THE LIGHT, MIND THE BEAM; his door: LIGHT DELIVERIES ONLY; his old throne, shut,
  a note pinned on it: MOVED ← P.
- **The heart:** the beam, zigzagging down the whole cavern, seen from everywhere; it only passes through the clear
  crystal bridges, never the rock (tested).
- **Shape (2600 wide, 1980 tall, the ground at 1900), zones by height:**
  - *Skylight Ledge* (the top, 320): the crack with the Sky Garden seen through it and its rope ladder up, the
    prism, sun shafts, the Gem Mimics' sun loungers and umbrella; a crystal bridge across from the west ledge.
  - *Mirror Galleries* (580 to 1620): Mirror One on the west wall, the Tea road coming in at the west mouth, a crystal
    bridge across to Mirror Two on the east wall, Serpent Springs' warm tunnel past it, the draught rising up the
    east wall to the crack (Up to ride it), the low walk across to Mirror Three.
  - *Turtle Lake* (the bottom, 1900): the turtles' lake with a jetty and a drifting crystal floe, the Dark Throne's
    door where the beam ends, and next to it the old Crystal Throne.
- **Colours its own:** lavender rock, ice-clear crystal, the beam's warm gold, the lake's teal; the far cavern a deep
  violet with crystal beds glittering like a night sky underground.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; drafts to pick from
- [x] Concept pictures with play-zoom close-ups, the hero at her true size
- [x] Roomy: groups have air; zones by purpose and height

Building (after the pick)
- [x] render/crystalcave/layout.js reads every position from the map; the beam worked out from the prism and mirrors
      (whatever the studio moves, the beam follows); a sync test
- [x] Painted once, all new HD props; every end a blunt round nose; everything planted
- [x] Every sign in a lettering style
- [x] Solid where you stand; strips overlap with the same pixels (no seams)
- [x] Alive: the life probe at Sprout's level or better on every screen
- [x] Far view: four painted layers (the deep, the far grotto, the back wall, the near rock), life in all four
- [x] Field rule spawns; every gathering spot on its own kind of place
- [x] Every state: day and night, Chapter 10 (the beam out), after it (his nightlight)
- [x] Lock, merge, plant, tips check; the whole map looked at tile by tile at 2x
- [x] Self-check: the runner's check, Before & after, review.mjs; a play check with real keys: every floor, every
      door

## Build notes (2026-12-07)

- Life probe (cells moving in a second, 24 px cells), all 20 screens at or over Sprout's 0.28. Top row (320):
  0.31 / 0.38 / 0.40 / 0.38 / 0.30-0.34 (the east corner, three runs). Upper galleries (840): 0.31 / 0.39 / 0.44 /
  0.39 / 0.38. Lower galleries: 0.34 / 0.39 / 0.33 / 0.31 / 0.33. Bottom (1900): 0.33 / 0.37 / 0.38 / 0.34 / 0.32.
  What lives: the beam's glow breathing and motes riding it, the sun shafts, petals blowing off the Sky Garden down
  the crack, the lip's flowers nodding, rainbow flecks thrown by the prism onto every rock face and the roof, the gems
  in the ledges' seams and the floor's crystals glinting, glints along the bridges, drips off every stalactite
  (ringing out where they land), crystal flakes drifting down, the draught's warm ribbons and crystal dust, the
  lake's light ripples and sun glints, rings round the floe and jetty, the clusters breathing, glowcaps bobbing, and
  the far cavern's crystal beds, curtains, waterfall, veins and glowcaps.
- Speed check (the maps' one, on this map alone): ok, characters 4/s, other 0/s, canvases 1/s. Frames in the live
  pane about 7 ms at the busiest spots. The motes are drawn from a picture painted once per colour.
- The walk (real keys, the field stage's tour): all 15 floors reached, none failed. Doors: Tea Terraces, Serpent
  Springs and the Sky Garden all go through; the two thrones are shut with their notes until `story_7_2`, then both
  go through (the Dark Throne's intro scene starts). Coming back from all five neighbours lands on the floor by its
  door.
- Fixed in the self-check:
  - the rope ladder's rungs ended a sliver past its ropes (tips "thin point"); now they pass through, a round end
    showing past each;
  - a hard straight line across the crack's bottom edge (where its throat was clipped), faint at play size but real;
    now a soft band of the throat's shade along the whole edge, full at the edge and fading both ways;
  - where the middle bridge's crystals grow up into the ledge tip above, the ledge's own hanging crystals met them
    tip to tip; now a ledge drops its tip crystals where a bridge is held;
  - the draught's air streaks read as stray hairs, and the crystal dust, the beam's motes and the daylight's dust
    were hard dots (specks); now soft warm ribbons and soft round motes, fewer of them;
  - the lake: its far bank stuck up out of the water as a flat strip with a hard top edge (now from the surface
    down), pale blobs on it read as bubbles (gone), the bed's pebbles ran in an even row like beads (now little loose
    heaps with gaps), and painted zigzag ripples doubled the moving ones (gone; the moving light ripples are smooth
    curves);
  - the deep ledge faces had three rainbow flecks a column and looked spotty; back to two.
- Added in the self-check: in Chapter 10 the prism's plaque says DAYLIGHT: OUT.
- The studio runner's check found two more, both fixed:
  - a seam: the Tea road's tunnel hood was drawn over the rock ledge above it, its outline crossing the ledge; the
    wall tunnels (the Tea road, the Serpent Springs) now draw behind the ledges, so the ledge juts out over the
    tunnel's mouth;
  - a thin point: the prism plaque's little rings made a thin neck where they met the arm; now two stout round posts
    sunk into the arm and the plaque.
  After them the check finds no thin points, crossings, seams, half-buried, set-down or sunk props, nothing pressed
  together or floating, 19 of 19 painted things alive, a far view with 4 layers all alive, 72 monsters spread, 3.8 ms
  a frame. Its only remaining marks are the plain-wall room rule (36% of the wall plain: the open dark between the
  columns is the cave's starry deep, alive by the life probe) and "not dressed in the studio", the same as every
  remade map.
- Tips check judged: the crystal floe "half buried" (on some runs, not others) is the see-through lake water drawn
  over it, the same as the Tea Terraces' ice cubes; up close it floats. The spot the check names is far from the floe
  (its colour labels blend at soft edges into a third label): a fix for the check is a follow-up. The last runner
  check did not flag it.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawCaveFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): crystal on the ledges and floes, wood on the
bridges and jetties.

- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
