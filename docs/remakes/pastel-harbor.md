# Pastel Harbor, remade from scratch (2026-12-16)

The older remake below was a pretty street in front of the sea. This one starts from what the town is hiding.

- **The idea:** a black pirate fleet painted itself baby colours to look innocent, and then the wind died. Nobody could
  sail away, so the town lives on the moored ships. The paint stops raggedly where the ladder was too short, and the old
  names show through the new ones (the WAREHOUSE was called PLUNDER).
- **Every district is a ship:** The Fair Trade (the fish market), The Good Deed (Rook's harbor office, the fountain, the
  party board, the workshop), Light Fingers (Vex's Moth Hall, never painted at all), The Honest Maiden (the galleon with
  a sea eel in a wig on her bow), The Clean Hands (Marlowe's house, the warehouse), and the stone dock with the Sea
  Biscuit, the pier and the lighthouse. Houses are rowing boats stood on end.
- **The high road:** the fish stall's roof, two balconies, the net of "lost property" that throws you back up, the chained
  clock's mast, the office roof, the bridge of signal flags, the Moth Hall's yard, the galleon's yards; then either the
  rope ladder or the flower pot (it is a cannon) up to the crow's nest, and the hook all the way down to the warehouse.
- **Everybody is nearly caught:** curtains snap shut when you pass, ROCK rows along until you look at it, a crate walks,
  a boat hook comes out of the warehouse after its gold coin, a tea cup jumps with every BOOM, NOT STOLEN hangs on the fish.
- **Letters:** brushed in dripping house paint.
- **The wind:** while it is gone the flags hang limp and smoke goes straight up. When the story brings it back, the flags
  fly, the bunting streams, the smoke leans and the ships on the horizon sail.
- **Files:** `src/render/harbor/` (index, ships, houses, fleet, docks, back, paint, layout), `src/data/maps/harbor.js`,
  `tests/harbor.test.js`.
- **Fixed on the way, for every map:** the map check's close-up tiles were refused by the studio's server (their folder is
  three deep, it allowed two) and nothing said so, so there was nothing to look at. They save now, and a refused picture
  stops the job. The test that keeps ledges off the old shared shop buildings now uses the crowding check on painted towns.

---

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

One game look, 2026-12-16 (layout and ideas kept; pictures tv/harbor-art-before-after.png, film tv/harbor-art-3.mp4)
- [x] Outlines in each thing's own colour, thin, none far away; signs on plain planks, the harbor's own letters
- [x] Fewer windows, guns, plants, drips, masts; no barnacles, no curled posts; lamps, rails, gates and dock ends redrawn
- [x] A swell goes under the town and everything hanging answers it; the fountain's water redrawn
- [x] Looked at by day, by night and with the wind back; its own test and the shared short ones pass
- [ ] Not run in this pass: the full map check, the speed check, the life probe
- [x] Every small and moving prop redrawn (the serpent figurehead, the moth sails, lamps and moths, the loot, the ports, the
      flags, the crown, the rolled sails); no made-up people left: nobody in the windows (the player), and the portrait in the
      net (Madame Ledger) are the game's own characters (render/harbor/loot.js, moths.js, serpent.js)
- [x] Background looked at ALONE and redrawn (far.js): clouds, hills, wood, the far fleet, the moored ships; steam is one
      soft thread, not round puffs. Pictures tv/harbor-background-before-after.png
