# Pastel Harbor remake (2026-12-02)

The next map in game order after Clover Hills, and the second town remade after Sprout Village. It follows "The map
remake recipe" in CLAUDE.md:

- design and drafts first;
- one layout.js read by the art and the checks;
- painted once in its own style, at the softer standard (thin outlines in each thing's own tone, no blob rows);
- alive and measured, with a far view that has depth and life;
- every spot where it belongs;
- people living their day, like Sprout's;
- the self-check before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:**
  - `west` to Clover Hills, `east` to Mossy Woods;
  - `pier` to Tidepool Pier (the Aquarium's gate);
  - `swh_marlowe` (Marlowe's house, a sweetheart);
  - the hidden `ferry`, where Captain Bobbin's steamer sails to Lantern Lagoon and your island (world/voyage.js);
  - `start`, where you arrive.
- **Townsfolk:** Marlo (merchant, shop), Posy (the Party Board), Captain Rook (harbour captain, the story's "the whole
  harbor shakes at night"), Vex (the Thief instructor: the Moon Moth job), Captain Bobbin (the Sea Biscuit), Marlowe.
- **The town's working pieces:** the stove, the craft bench in its workshop, the capsule machine, a herb spot, and fishing
  off a pier's end.
- **The four districts** as you walk east: the Fish Market, Harbor Square, Dancers' Alley, the Docks.
- **The galleon** you can climb (stern deck, main deck, crow's nest), and the warehouse gallery.
- **What it's for:** the thieves' home port and the second town, a step up from Sprout: busier, salt air, dusk light,
  shops and the ferry out to sea.

## Drafts (the player picks)

- **A: The Moth Lighthouse.**
  - The harbour curls round a bay to a tall lighthouse at its east end (the landmark you see from the west gate).
  - Its lamp is a giant moth lantern: Vex's Moon Moth guild meets at the top.
  - The joke: the moths love the light so much they cluster on the lamp and dim it, so the ships keep bumping into
    the pier ("BUMPER" signs, a dented galleon).
  - The square sits in the middle of the curve.
- **B: Thieves' Honest Harbour.**
  - The great galleon moored in the middle of the bay, the town round a crescent quay either side.
  - The joke: it's a thieves' port that tries very hard to look honest. Everything is chained or labelled: the
    clock tower has a padlock, the benches are chained down, the galleon's old name is painted over with "THE
    HONEST MAIDEN", and "NOT STOLEN" tags hang on the market goods.
- **C: The Stacked Harbour.**
  - A tall harbour climbing a cliff in tiers (MapleStory style, zones by height).
  - The quay and fish market at the water, the square and the workshop on the middle tier, Dancers' Alley and the
    Moth Hall up top under the lighthouse; stairs, a pulley lift and washing lines between the houses.
  - The joke: the harbour shakes at night (the story), so every house has its teacups tied down and a "MIND THE
    WOBBLE" sign; the stacked houses lean on each other.

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: new, drawHarborFront: the harbour water in front of the quay wall, with the lamps' reflections
wobbling in it, a near swell with broken foam, and four bits of flotsam (crates with a tag, bottles with a note)
bobbing past.

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): stone on the quay, wood on the pier (x
1820-2500), the decks, the nest and the gallery.

## The checklist (written afterwards, 2026-12-12)

This map was remade before the recipe had its checklist. Ticked: only what was checked in the 2026-12-12 gaps pass.
Open: the recipe's other lines, not rechecked here (they may well hold; nobody has gone through them for this map).

Checked in the gaps pass
- [x] A front layer in front of the hero: looked at in the field stage at 2x, day and night; Before & after in
      tv/front-layers-before-after.jpg
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
- [x] Before & after: tv/before-after-harbor.jpg
- [x] tools/studio/mapcheck.mjs after this pass: its own test, the shared map tests and the speed check pass; life's
      quietest screen 0.316, over the 0.28 bar
- [ ] The map check's art findings on the painted pieces (flags cut-off 10 and more in the full report): not this
      pass's work, left open
- [x] render/harbor/layout.js reads every position from the map; its own test passes (tests/harbor.test.js)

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
