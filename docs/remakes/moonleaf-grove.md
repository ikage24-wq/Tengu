# Moonleaf Grove remake (2026-12-16)

The second remake (the first, 2026-12-06, is in the git history). Art in `src/render/loosespell/`, the map in
`src/data/maps/grove.js`, its test `tests/loosespell.test.js`.

**The idea: a mage town where no spell ever quite switches off.** Somebody's broom has been sweeping the same leaves since
spring, Elowen's teapot goes from cup to cup, a house went up with its hill and stayed up, a firework opens, thinks better of
it and folds itself up again. A board by the west door counts them: SPELLS STILL RUNNING. The motif is the crescent: letters
are cut in crescents and glow, on the dark side of a moonleaf.

## Where things are, west to east

- The door to Mossy Woods, the counting board, two open books to climb (the start of the high road).
- The library tree: a birch with its shelves grown in. Books fly out, round, and home.
- Yuzu's house (ears, tail, orange tiles), then the house that went up: STILL UP, tied down by four people who worried.
- The broom stop and the broom: the ride, 13 seconds there and back, says BEEP.
- Nim's shop, NIM'S SPELLS (SORRY): a candle as big as a house. Posy's party board. The broom that sweeps.
- The moon dial, then **the Moon Tree**: its round crown is the moon. Every leaf is silver on one side and dark on the other,
  and they turn over from one edge to the other: new to full and back in 96 seconds. The eight moons carved up the trunk light
  in turn. The town knitted it a scarf. On top, YOU ARE ON THE MOON, with everything that ever floated off going round it.
- The stove, the bench (the tools work by themselves), a cushion that throws you up to the tea.
- Saucers, with the teapot. The Mage Tower, its roof a wizard's hat that nods off.
- The Rune Garden: the can that waters by itself, Celeste's house under a quilt, the dreams from her chimney to stand on.
- The Starchime: step on a landing and its stars ring, then the next one's. The Observatory's door is at the top.
- The capsule machine, BROOMS ASLEEP SHH, the door to Twilight Ruins.

## What reacts

Nim's candles come to look at you if you stand still and scatter if you run (they keep off words); ledges ring, dip and
flutter when stood on; the hung things swing as you pass; wind rocks the crown; at night the candles light the road.

## Checked

Every ledge walked with real keys, both roads both ways, all climbs, the broom, the cushion; ch6_sky and ch6_stars played;
day, night; every close-up looked at. Not played: the two sweethearts' scenes, Fawnelle's quests start to end (her tests pass).

## The art pass (2026-12-16)

The player approved Pastel Harbor's look and asked for it on every finished map ("i want all to feel from the same game").
Layout, ideas, words and ledges are as they were; everything in `render/loosespell/` was drawn again:

- **Edges** in each thing's own deeper colour (`OWN`), no navy ink anywhere. The dusk is luminous now: lilac going to
  seafoam, with the candles still the warmest thing in it.
- **The Moon Tree** was hundreds of round leaves side by side, which read as scales. Now it's one soft heap of foliage with
  real leaves standing out round its rim and a few lying in the light; half as many turn over along the edge, each bigger.
  Every other tree follows it (`leaves` in paint.js). The vine has a leaf every 33 px, not a string of beads.
- **The ground**: soft plum earth shaded along the ground line (so no seams), no dark ovals, a pair of silver roots here and
  there, and one lit cellar every 620 px: jam, lost spells, a book gone to bed.
- **The moons up the trunk** are moonlight in the wood, not rings cut in it (and the trunk drawn over Fawnelle shows them too).
- **The letters** are the same crescent hand with a point at either end of each stroke; the leaf signs have soft folds.
- **Roofs** are broad soft tiles; **the capsule machine** holds six big pastel capsules instead of a crowd of small balls.
- **The far view** is new: pale trunks, small houses round them, a bridge between. Nobody made up: the student is gone and
  the broom practises by itself, in a scarf. One window to a house, never two side by side over a curved gallery (a face);
  a window with nobody in is pale, never dark. Its own night side, with the moon behind the leaves; light look `moonrise`.
- `steam` in `render/livekit.js` (every painted map's smoke): one soft thread, the way Pastel Harbor's goes up. It used to be
  round puffs with a dark rim that broke up into holes.
