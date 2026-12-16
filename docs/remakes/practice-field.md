# Practice Field, second remake (2026-12-16)

The player: "we need to do this to the first maps" (heavy polish, alive, fitting the place, words made of the place's own material), "you can freely change the layout to make it better", "need to chill on the added monsters/animals/critters". Painted by `src/render/practicefield/`; its old dressing sheet (`src/data/rooms/trainfield.js`) is gone.

The story: Kuro hung the dojo's honey jar high in the great blossom tree, out of the cubs' reach, and the cubs use everything in the dojo to get at it. **Gold here always means honey**, and the drops lead the way east.

West to east: the bamboo gate from the beach; Kuro's raked yard (dojo gate, the target nobody has hit, the crash mat, the pot-helmet dummy, all kept from the first remake's pick); the blossom tree on its rise with the swing; the cubs' tower under the jar; their meadow and their den in a hollow log; the crate the next jar came in, already emptied; the bamboo gate to Sunny Dock. Up the tree: two boughs (or the rope) to Kuro's roost, one more to the top, where the one target Kuro did hit stands. Down: Kuro's line from the roost to the mat.

- Words (BEACH, DOJO, NO HITS, DOCK) are the field's own letters, split out of golden bamboo: `paint.js stickWord`.
- Art pass 2026-12-16 (one soft look, no dark outlines): the whole far view redone (hanging bamboo, orchards on the downs, the lighthouse on its cape, a sunflower field going back over the bank), honey and smooth wax hanging in hollows under the cubs' meadow, tone-on-tone roots, fringed turf. The far view's ways of painting are shared: `render/farkit.js`.
- Six cubs (they were eight), kept to their own side (`x1`, `x2` on their spawns): Kuro's yard and both gates stay calm. The other animals are two butterflies.
- 2560 wide, so six cubs fit with the safe distance from the dock gate; shorter, the map rules quietly drop some (data/climb.js clearArrivals).
- The big pictures are painted one a frame as the map opens (`index.js paintAhead`).
- Tests: `tests/practicefield.test.js`.

---

# Practice Field remake (2026-12-01)

The second of the "first 30 minutes" remakes from scratch (after Dawnlight Beach), built to the Manor's quality in
its own style (CLAUDE.md, "The Manor is the quality bar").

## What the game needs from it (keep all of it working)

- **Doors:** `west` (from Dawnlight Beach's clifftop door, `east`) and `east` to Sunny Dock (`dock`'s `west`).
- **Kuro** waits by the west door: you tell him what you saw from the lookout (A Better View), take Practice Makes
  Perfect, hand it in.
- **The tutorial lessons here** (`world/tutorial.js`): defeat 3 Honeypaws with Z, pick up 3 Cub Fluff with X,
  drink a red potion, hand in, learn Quick Step (K), put it on a hotkey; then east to the dock.
- **Four Honeypaws** (`puffle`, honey bear cubs since 2026-12-12), harmless, "they just love a game of chase": the first fight. The floor stays clear
  for fighting (2 floor props a screen of area).
- **Gathering:** clover, cotton and a tree (`data/gathering.js`); no fishing or mining on the tutorial isle.
- No hunters; tropical critters; off the world map.
- `tests/tutorial.test.js` plays it (it moves next to each kit, so it needs no fixed spots).

## The design

- **What it's for:** the first fight, made safe and friendly: hit something, pick up what it drops, drink a potion,
  learn a skill.
- **Its landmark:** Kuro's homemade dojo: a little driftwood gate (he's a tengu) with a hand-painted sign, and his
  practice dummies stuffed with your Mochi fluff.
- **Its joke:** Kuro's improvised training gear (a dummy with a pot for a helmet, a target with every arrow nowhere
  near the middle); the Honeypaws treat it all as a playground; the windless isle again (a training flag hanging
  straight down).
- **The route:** in from the clifftop on the west, Kuro at his gate, the kits' open meadow, the path east to the dock.

## Drafts

A: the training yard (flat, a rope ring for the kits). B: down from the clifftop (you arrive high where the beach's
cliff left you, gentle slopes down to the kits' meadow). C: the big blossom tree (a rolling meadow round one huge tree
with a swing). The player picks.

## Built (2026-12-01): draft C

A gentle rise (ground only, walked over) with the flat top at y 463 where the tree stands; Kuro on the flat top
under it (people stand on level ground). Dressing (`data/rooms/trainfield.js`): the library's wide cherry tree at
2.6x as the blossom tree, `rope_swing_1` in the back layer hanging into its canopy, `kuro_gate_1`, `dummy_pot_1`,
`target_board_1` west of it, two smaller blossom trees in the back layer. Kits on the open meadow from x 990;
gathering: clover by the door, cotton beside the dojo, a tree where the meadow starts (120 px clear of kits and
doors).

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: the meadow theme's front drift (petals drifting past, in front of the hero).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): grass all over (one ground, the theme's own).

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: found in the code; not looked at again in this pass
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-trainfield.jpg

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
