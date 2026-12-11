# Starfall Heights remake (2026-12-11)

The last field map in game order, Lv 43-50, above the Sky Garden. Remade from scratch by "The map remake recipe"
(CLAUDE.md). The only things kept are its level band, its neighbours and doors, its monsters, its fishing and
gathering, Twinkle, and every quest and story line that names the place. The painter is new (render/starfall/), and so
is its test, tests/starfall.test.js. Built and committed 764d6ba7 (the map) and later the same night its front layer,
its footsteps and this page (written after the build, from the code, the commit and the checks run then).

## What the game needs from it (keep all of it working)

- **Level band:** 43-50. Monsters by height (`spawnRule`, the field rule, 28 of them): Airbloom Lambs
  (`shepherdess`), Stormsong Frogs (`harpist`) and Windsock Albatrosses (`windbird`) on the workshop floor; lambs, Sky
  Seahorses (`kiterider`) and albatrosses up the scaffold; Bell-Cap Monks (`monk`), seahorses and frogs on the moon's
  face; Comet Goldfish (`starspirit`) and monks by the crown. None on the crown, the loading deck or by the hatch.
- **Doors (three):** `west` to the Sky Garden (its `starfall` door on the Starlit Terrace), `whale` to Cloudcatch Pier
  in the east, `terrace` up to the Moon Terrace from the loading deck, barred by moonlight until `story_6_3`
  (`STORY_LOCKS['starfall.terrace']`, "Moonlight bars the terrace.").
- **People:** Twinkle, the fallen star (levels 45-48), stands in the moon's open hatch as its temporary bulb.
- **Quests and story:**
  - Celeste's dream net: a star caught in a Sky Seahorse's tail (visit, calm 12 seahorses), Sky Silk off the Airbloom
    Lambs, then hang the net at the top (`above: 400`, "the top of Starfall Heights").
  - Nimbus, the Sky Whale: her sail, the Stormsong Frogs singing thunder, then the star lantern held up at the top
    (`above: 400`). She swims over the map, asleep and drifting until her story wakes her, her lantern on her brow
    after it.
  - The stardust story quest (visit, 10 stardust) and the Comet Goldfish quest ("catch a falling star").
- **Fishing:** one spot (`SPOTS.starfall`), the pool of night sky in the basin by the pier's gangway. You step down
  into it to fish; no monster walks there.
- **Gathering:** cloud cotton by the garden stair, star anise where the phase paint spilled, moon rock under the moon
  (one a glowing night chip), wood by the timber stack.

## The design (three ideas; the player picked C, "The Moon, In for Repairs")

Concept page: tools/zz-skystar-concepts.html (`starfall3`). Sheet: tv/studio/concept/starfall-heights-3-concepts.png.
A "The Sky's Attic" (where the sky keeps what it isn't using), B "Dream Plumbing" (the Queen's dreams come up the
pipes and out the top as stars), C "The Moon, In for Repairs" (picked).

The real moon is in for repairs, up on two red bottle jacks in a workshop on the clouds under the night sky. Its
phases are painted on by hand: half of it is wet dark paint behind a dashed wet-paint line, a monk up a ladder with
the brush. Scaffold decks stand all round it and boards cross its face as floors; its flattened crown is the top.

## What was built

- **The landmark:** the moon (cream, cratered, its east half wet violet paint, glints gliding down the gloss, blue
  chalk repair marks, a riveted patch), on two red 20,000-TON jacks whose handles rock and whose rams hiss. The board on
  the floor says it: "MOON: IN FOR REPAIRS. back by full. sorry about the dark nights".
- **The heart:** the open hatch on its face with Twinkle in it as the TEMPORARY BULB, her light breathing out over the
  board; the lambs polishing the bright side from their cradle; the painter up his ladder.
- **Floors:** the cloud floor (with the sunk basin by the pier), scaffold decks on posts up both sides, two boards
  across the face on brackets, the crown, and the loading deck high in the east; ladders deck to deck.
- **Props:** the phase paint pots FULL, HALF, CRESCENT and NEW, a puddle of spilt moon paint, the timber stack, the
  net hook and the star lantern on the crown, the work lamps hung under the decks, the three ways out (the garden's
  cloud stair under a vine arch, the pier's rope gangway with its swinging lamp, the moonlight stair up to the terrace).
- **Far view (four layers, all alive):** the night sky with the Moon Terrace floating high in the east; the far cloud
  sea with the Sky Garden's isles and the star yard; the middle banks with Cloudcatch Pier's lighthouse; the near
  drifts with spare parts stacked on them.
- **Front layer** (drawStarFront, in front of the walkers, added after the audit):
  - The pool of night sky let into the basin's floor (the fishing spot): night blue deepening down, its own stars, a
    milky band. Its water lies over whoever wades in it only down to the floor they stand on, so the name under their
    feet stays clear; its stars twinkle, its surface ripples, rings spread round whoever is in it, and the cloud's lip
    curls over its two ends. The old little pixel pool the fishing code drew there is no longer drawn on a painted map
    (render/fishing.js).
  - Wet moon paint round the soles of whoever stands in the spilt paint, a ring spreading off them.
  - A few soft near stars drifting down past the view, sliding faster than the floor (nearer the eye).
  - Tried and dropped: the work lamps' and Twinkle's light falling over passers-by. Strong enough to see, it washed
    the hero out; soft enough not to, it couldn't be seen.
  - Nothing in it covers more than a walker's shins; no door, ladder or fighting floor has anything over it.
- **Footsteps** (audio/listen.js `groundOf`, the map's `underfoot`): cloud on the workshop floor, wood on the decks and
  boards, stone on the moon's crown. The map's `theme` stays `sky`, so everything else keyed on it (music falls back
  on it, the weather) is unchanged.

## Build notes

- **Shared code from the build (764d6ba7):** `npcFoot` in physics.js (a person with their own `y` stands on a raised
  floor: Twinkle in the hatch), Starfall's lettering styles, its PAINTED_LAYOUTS entry, the draw hooks.
- **The basin:** its sides are 6 px stairs (the most a walker steps up), so you walk in and out and monsters keep to
  their floor. A slope would merge the surfaces and break the lifespots test.
- **Studio score 65 C, left as is:** the findings are "bare walls" in the far view, and the moon's plain face is on
  purpose. Level with Serpent Springs.
- **Front layer, 2026-12-11:** first shots showed the pool's water over the hero's name tag (now clipped at the floor),
  the paint lip sitting under the feet over the tag (now round the soles) and the lamp light washing the hero out
  (dropped). tests/starfall.test.js now also holds the pool under the fishing spot, the clip, the hook, and the
  footsteps on every ledge.
- **Pictures:** tv/starfall-before-after.jpg (the whole map, old and new), tv/starfall-front-before-after.jpg (the
  front layer), the build's film tv/starfall-heights-walk-1080p.mp4 and sheet tv/starfall-heights-map-sheet.png.

## The checklist (every line ticked before showing)

Written after the build (2026-12-11, late): a line is ticked only where it was checked then, by the check named on
it. Two lines are still open.

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; drafts to pick from (three drafts, `starfall3`
      on tools/zz-skystar-concepts.html; the player picked C)
- [x] Concept pictures with play-zoom close-ups, the hero at her true size (that page: each idea the whole map and two
      close-ups at play zoom, everyone at true size)
- [x] Roomy: groups have air; zones by purpose and height (four zones by height; the crowding test passes)

Building (after the pick)
- [x] render/starfall/layout.js reads every position from the map; a sync test (the shared layouts test; "the art keeps
      no positions of its own")
- [x] Painted once, all new HD props; every end a blunt round nose; everything planted (the planted test; the tips
      check finds nothing)
- [x] Every sign in a lettering style (every word on the map is `letterWords`; no raw canvas text in the painter)
- [x] Solid where you stand; strips overlap with the same pixels (the cut-off check: 13 strip edges meet as meant)
- [x] Alive: the life probe at Sprout's level or better on every screen (21 screens, the quietest 0.444)
- [x] Far view: four painted layers, life in all four, the neighbours showing (the Sky Garden's isles, Cloudcatch
      Pier's lighthouse, the Moon Terrace)
- [x] Field rule spawns; every gathering spot on its own kind of place (`spawnRule`; the gathering-fit test)
- [x] A front layer in front of the walkers, hiding no fight, door or hero (the pool's water stops at the floor, the
      paint covers only soles; looked at in play, day and night, with the hero in both)
- [x] Footsteps match what's underfoot (tests/starfall.test.js: cloud floor, wooden decks and boards, the stone crown)
- [ ] Every state: day and night, the terrace barred and open, the whale asleep and awake, her lantern, the dream net
      hung. OPEN: day and night looked at only round the pool and the puddle; the story states not looked at in this
      pass (the street hook test covers that the game hands them over).
- [x] Lock, merge, plant, tips check (the shared lock and planted tests; tips: nothing found)
- [ ] The whole map looked at tile by tile at 2x. OPEN: only the pool and the puddle looked at at 2x in this pass.
      (The map check's own 2x tiles aren't being saved at all: see Follow-ups.)

Self-check
- [x] The runner's check (tools/studio/mapcheck.mjs: everything ok but the studio score, 65 C, its "bare walls" the
      plain moon face meant as it is), the speed check (characters 4/200, canvases 2/30)
- [x] Before & after (tv/starfall-before-after.jpg, the whole map old and new; tv/starfall-front-before-after.jpg), the
      review card (the front layer's; the remake's own card marked approved in chat)
- [x] A play check with real keys: every floor (the tour reached 16 of 17 in 25 s each; the loading deck on its own
      try, 51 s of climbing), every door both ways with Up (Sky Garden, Cloudcatch Pier, the Moon Terrace with
      `story_6_3` done)

## Follow-ups (not done here)

- The map check's 2x tiles (`studio/<map>/selfcheck/t-NN.png`) are refused by the studio server, whose outbox names
  take at most two folders, so its "look at every tile" list points at files that don't exist.
- The fishing spot's little sign still has the stock pixel reeds at its foot, on a cloud floor.
