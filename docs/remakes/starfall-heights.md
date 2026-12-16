# Starfall Heights remake (2026-12-16; from scratch, the 2026-12-11 version is in git history)

The map above Sky Garden, Lv 43-50, under the Moon Terrace. Remade whole: a new layout and all new art. Kept are the
player's own picked idea, its level band, neighbours and doors, monsters, gathering, quests and story lines, and the names
other files use (`painted: 'starfall'`, the folder and its exports). The red jacks and the scaffold are gone.

## The idea

**The moon's in for repairs, and every old moon they ever used is still hanging in the rack.** The real one sits in a great
brass globe stand, half painted dark (the wet edge has gone right over the chalk PAINT TO HERE), with Twinkle standing in
as the TEMPORARY BULB.

- **The big event:** the pedal under it (TURNS MOON, ONCE A MONTH). Hop on and it throws you up to the ring, and the moon
  rolls through every phase: dark all over, then full for six seconds, then back to where it was stuck. Jars, drawers,
  dust, flowers and far moons all answer, the near ones first.
- **The second one:** step off the end of the terrace's deck (STARS ONLY, MIND THE NET) and fall the whole map into the net.

## What the game needs from it

- **Doors (three):** `west` to Sky Garden and `whale` to Cloudcatch Pier on the dust; `terrace` on the top deck, barred
  till story_6_3.
- **Quests:** two visits above 400. Only the arc's top (390) and the deck (346) may stand that high.
- **Monsters:** the same six; Selene's field spot moved to 1640,1960 with the new floor (its place only).
- **Gathering and fishing:** fibre, wood, ore, night ore, herb; one fishing spot off the board over the pool of night sky.
- **Twinkle's scenes:** flat floor both sides of her at 1500,1060 (tests/director.test.js).

## Bottom to top

- **The Landing Field:** moondust. Stars that land here bury themselves and go on glowing. The dent where one is expected,
  an old moon that came down, the pedal, the stand's foot and its wheel, the spilt paint, the cabinet, the pool.
- **West, the old moons:** halves, crescents, fat ones and slivers on threads from star pins. Two chains to climb.
- **The Moon's Face:** the ring round its middle, the tonight board, the lamp house, the buckets, the painter at work and
  two lambs polishing. A cradle goes up and down the wet side from the ring to the arc.
- **East, the sorting office:** a chest of drawers the height of the map, shelves and pulled-out drawers, a scale, jars.
- **The Crown:** the arc over the top, the hook (Celeste's dream net hangs on it) and the lantern; the deck beside it. The
  Sky Whale goes by here.

## Getting about

Two ways up, west and east, joined by the ring and by the arc. The pedal, the cradle and the net are shortcuts. Every floor
reaches every other both ways on steps a companion can take. Every hop, chain and drop was done with real keys.

## Found while checking

- **The pedal took over the floor.** Flat in the dust, it threw up everybody who walked past. It stands a hop high now: run
  by and nothing happens, hop on and it goes. The test runs the floor both ways and checks nothing fired.
- Rounding the dust off had made the dent steeper than you can run (0.8); it is shallower now.
- The shared water painter drew its own pool over the painted one (render/water.js, the same line as Sky Garden's fix).
- The chest's own drawer fronts peeped out, knobs and all, from behind the pulled-out ones.
- The lit edge along the crescents broke where the flat meets the curve: a ribbon round unevenly spaced points. Sample the
  line evenly first.
- Door signs stood with their feet on top of the arches' carving: drawn behind the arch now.
- tests/companions.test.js failed once as a whole file with all 28 of its checks passing, and passed the next five times.

## Left red on purpose, for the player to judge

`mapcheck` still gives three red marks: the far view has "bare" patches (it is a night sky, meant to be calm); props over
other props (drawers out of the chest, the whale's tail, feet behind an arch); and the ground's strips, which it could not
judge. Nothing was accepted on the player's behalf.

## Lessons

- A spring on a path you run along is a trap. Put it a hop off the floor, and test that running by does nothing.
- A real-key walk in a hidden pane lets go of keys late after a while: start the page afresh for each long walk before
  believing a miss.
- A crater with a smaller one in the middle reads as an eye. Put the little ones on the rim.
- Letters made of stars need plain strokes first and the stars on the corners only, or nobody can read them.
- Big calm shapes measure as dead (`lifeProbe` 0.11 at first). Light that travels (bulbs along a rope, stars coming out in
  wet paint, dust falling off an edge) fixes it without adding one prop.

## Shared files changed

`data/fishing.js` (the spot), `data/maps.js` (Selene's place), `render/water.js` (above), `render/lettering.js` (this map's
old fonts removed; it has its own letters), `tests/footsteps.test.js` (its list of floors).
- Holes: few and far apart (the player, about another map: crowded holes trigger a phobia). The moon had 21 craters with
  smaller ones touching them and 190 hard little grains of dust that read as pits; now nine craters, well apart, and soft
  drifts of light. The same goes for dots: many small hard dots on a pale wall look like holes.

## Looked over after joining the main game (2026-12-16, evening)

Letters drawn again: one clean line, curves where a letter has curves, a four-pointed star only where every fourth one
starts (they were all corners and glow, and hard to read). The chest has a few big drawers with brass crescents for
handles instead of rows of round knobs. Twisted gold cords instead of chains with holes. The net is wide threads. Three
moons on the terrace's arch, not seven. The old moons' lit edge thins away at the tips. Fewer crumbs in the dent.
Looked at: the whole walk by day, fourteen places by night, every close-up, the far view alone, the moon's whole turn, the
painter, the two polishers, the net and the whale.
