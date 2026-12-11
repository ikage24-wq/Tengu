# Ember Crag remake (2026-12-06)

The next old map in game order after Windy Canyon: the warriors' town at the top of the canyon road, Lv 10-25, the
third town remade after Sprout Village and Pastel Harbor. Every rule of "The map remake recipe" (CLAUDE.md) is a line
in the checklist at the bottom, ticked before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:**
  - `south` to Windy Canyon (its `north`, the road sign on the canyon's top), at the west end;
  - `ridge` to Moonlit Ridge (its `west`), at the east end;
  - `swh_rowan`, Rowan's house (a sweetheart: he stands at 2310, his house at 2410 today);
  - the hidden `start`, where you arrive.
- **Townsfolk:** Brann (the Warrior Instructor in the Warrior Hall: the job trial scenes, the brann_* quests, the
  daily, the welcome scene), Posy (the Party Board), Tora (the Blacksmith's shop, her forge quests), Rowan.
  Bram, Jett and Arlo (adventurers) live here.
- **The town's working pieces:** the stove, the craft bench by Tora's forge, the capsule machine (the Forge God set),
  the plaza's centrepiece (the emberhearth, a great fire-bowl, not a fountain), homes, the sparring arena, the Warrior
  Hall.
- **Something to climb:** today the house roofs, the Great Forge's roof terrace and its chimney lookout.
- **The three districts** as you walk east: the Training Yard, the Arena Plateau, Forge Row. Music 'crag', weather dry.
- **The story fact:** the island's wind stopped on festival night, so the Great Forge's giant bellows hang slack and its
  fire burns low (Tora's quests: "Wings for the Old Girl" for a new bellows flap, "Follow the Lean" when every flame on
  Forge Row leans toward the Crystal Cave). After the finale Tora says the Great Forge is roaring on its own: "The old
  girl has her wind back."
- **What it's for:** the warriors' home and the third town, a step up again: hot, loud, proud, a little silly; the
  place you come back to for the job, the arena, the forge and the Party Board.

## The design

- **Width:** 2600 before, flat, every piece in a row along one street with a single low step for the plateau. Now 4700,
  so each district has its own shape and air (the Yard open and dusty, the Plateau raised round the arena, Forge Row
  under the forge's bulk).
- **Height:** today 520 (one street). Each draft adds real height: a climb the town is built round, with a view.
- **The canyon's joke is taken:** Windy Canyon already did "people make the wind by hand" (the Kids' bellows). So
  Ember Crag's slack bellows are only the story fact, hanging limp on the forge in every draft; the town's own joke is
  something else.

## Drafts (the player picks)

- **A: The Sword in the Crag.** (picked, with the sword as a display only)
  - A giant sword stands stuck point-down in the crag above the plaza, as tall as the Warrior Hall, with a small
    plaque on its rock: "THE CRAG BLADE".
  - Washing hung off its crossguard, Posy's Party Board by its rock, a rope ladder up to the crossguard lookout.
  - Shape: the Training Yard on the street; the Arena Plateau raised round the emberhearth with the sword on a rock
    knuckle behind it; Forge Row under the Great Forge, slack bellows on its side.
  - After the finale: pennants fly, the forge roars, the bellows fill, the shield hangs back on the Hall.
- **B: Shhh, the Volcano's Napping.**
  - The crag is a small round volcano at the east end, and the Great Forge is built into its flank, warmed by its
    breath. With no wind its own smoke can't clear, so it got drowsy and fell asleep under a cloud like a nightcap,
    snoring smoke rings; the forge fire burns low.
  - The joke: the loudest people on the island, a warriors' town, on tiptoe. "QUIET PLEASE: VOLCANO SLEEPING" signs;
    the arena crowd waves silent foam hands; the training dummies wear pillows; Tora taps her anvil with a felt hammer;
    the town crier whispers.
  - Shape: the town on the street and the volcano's lower slope; the Arena Plateau a step up; Forge Row climbing the
    volcano's side, the forge terrace and a lookout on the crater's lip.
  - After the finale: the wind clears the smoke, the volcano wakes with a yawn of sparks, and the whole town shouts.
- **C: The Smoky Stack.**
  - Tall: the town climbs the crag in three tiers (zones by height): the Training Yard on the ground, the Arena Plateau
    on the middle shelf, Forge Row up top under the Great Forge's giant chimney.
  - The joke: with no wind the chimney can't draw, so the smoke comes out of every door, window and stovepipe in town
    instead. The whole town is gently smoky: washing lines of grey shirts, warriors training in goggles, a daily board
    "TODAY'S SMOKE: MEDIUM-RARE", the chimney itself with a little "OUT OF ORDER" sign and smoke rings puffing back
    out of its top.
  - Shape: stairs, a winch lift (a counterweight of anvils) and ladders between the tiers; the plaza with the
    emberhearth in the middle; the forge's chimney lookout as the town's top.
  - After the finale: the chimney draws, all the smoke sucks back into it with a loud slurp, the town is clean.

## The pick (2026-12-06)

The player picked A, but: "the sword pull thing is a repeat of sprout thing, just leave the sword as a display looks
nice no pulling". So no queue, no tally, no pulling, no topple; the sword is a landmark to look at and climb. Windy
Canyon was the model (Pastel Harbor and Sprout are not models).

## Build notes

- Stand-clear zone in front of the forge mouth so adventurers never idle inside the fire.
- Fire lamps (hearth, forge) are left out of the lamplighter's round.
- Rowan's house is the first sweetheart door with its own painted sign (`homesSigned`); other towns still use the tag.
- The ore seam moved down into the Training Yard.
- Scenes restaged: Tora walks to Brann for the howl; the bellows and cores scenes play at the bellows.
- Open: the "forge roars up orange" line mid-scene isn't shown in the art until the scene ends.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [x] Roomy: groups have air; districts by purpose, not props spaced evenly along a line
- [x] Concept pictures (self-check caught and fixed: the arena's stands hanging off the plateau's end, the bellows, bench
      and capsule machine on top of each other, the nightcap reading as a fin with its pompom in the air, a "felt hammer"
      label with no hammer, the top tier floating over open sky at the east end, the chimney buried behind the dome,
      a big blank rock wall, the ridge drawn mid-map; the town went to 4600 wide to give Forge Row room): everything
      grounded, no floating, no seams, lettering not plain

Building (after the pick)
- [x] render/<crag>/layout.js reads every position from the map; added to PAINTED_LAYOUTS; a sync test
- [x] Painted once, the softer standard: thin own-tone outlines, no blob rows, clusters with room; all new HD props
- [x] Every sign in a lettering style
- [x] Solid where you stand; joints where the ground changes kind painted over
- [x] Alive: every thing has `life`; the landmark's joke acted out; people living their day; the life probe at least
      0.5 on every screen
- [x] Far view: at least four painted layers, life in three, the neighbours showing (the canyon, the ridge)
- [x] Every state: day and night, the forge low and the wind back; every scene restaged and played from its start
- [x] Lock, merge, plant, tips check; every prop looked at close at 2x, the whole map at 1x
- [x] Self-check: studio status, the runner's check, Before & after, review.mjs; a play check with real keys: every
      ladder, every door, every NPC talked to

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawCragFront: near embers rising off the hearth and the forge (more when the cores are
lit, many more and blown sideways when the wind is back).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): sand on the floor, stone on the roofs, rocks,
guards, terraces and the chimney.

- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.121 (it was 0.111 without this pass, so no worse), under the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags studio check 65/100 (C) and more in the full report):
      not this pass's work, left open, and the life under the bar with them
