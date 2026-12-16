# Crystal Cave, remade 2026-12-16: he's plumbed in the sun

Prismaris is scared of the dark, so he has had the sun put in, like water. Daylight falls through the crack in the roof
into a brass funnel, an organ splits it into colours, and it runs along glass pipes to every lamp in the cave. Three
chains with a plug on the end are the quick ways up. DO NOT PULL, says the sign.

Drawn in `src/render/sunpipes/` (layout, paint, rock, things, back, index), from scratch: nothing of the last cave is left.

## The one big thing: pull a plug
- Climb any of the three chains (PLUG, SPARE, SPARE SPARE) and all the light runs out, top to bottom, like a bath.
- In the dark it's another cave: the crystals' edges, the fossils in the floor and every sign shine by themselves, your
  steps leave rings, the bats wake, and far behind it all a sleeper made of glow-worms breathes in and out.
- After about twenty seconds the sun is back, from the top down. Holding on doesn't pull twice.
- `litAfter(u, y, h)` says how light it is, `u` seconds after, at height `y`. Everything that shines asks it.

## From top to bottom
- **Skylight Ledge**: the crack with the Sky Garden's grass over its edge, the funnel, his bath (with a duck), his deck chair
  in the one warm spot, three bottled skies (DAWN, NOON, DUSK) and six bats on a rail that says SHH.
- **The Light Works**: his candles (IOU: they're Elowen's), the organ you can play by walking past, a tank with the spare sun
  in it and its dial, a mirror ball, and The Thing: a huge shadow on the wall, thrown by a small wooden duck. The belt
  where the days of the week are bottled, SUN the only one that's full of sun. His cabinet of night lights. His bed.
- **Turtle Lake**: a lake of light with a fountain, sunflowers that have never seen outside, the pile of borrowed lanterns,
  the glow-worms' own jars (OURS), and both his doors. The old throne says MOVED, with an arrow.

## Getting about
Ladders are slow and always there. The plugs are quick. A chandelier goes up and down on its chain, two glass pipes are
bridges you walk on, and the warm draught by the springs' door carries you all the way up to the bottled skies.

## The story
- Chapter 10: the pipes are empty and the cave is dark, with no light to let out. Afterwards a star of his own hangs by his door.
- Tora's draught still goes out up at the Skylight Ledge.

## Found while checking
- Party members went round and round on 24 routes: 17 here by the chandelier, the rest off the Tea Terraces' steps, by
  Clover Hills' trolley, the Carnival's ponies and Coinbridge. Fixed in `world/nav.js`; `tests/terrain.test.js` now walks
  every way between any two floors on every map.
- The rock showed a line where two stretches met (each shaded from its own top), and the crust a step (each on its own tens).
- Two great crystals ended flat in mid-air once the shelf in front of them had moved. They hang from the roof now.

Tests: `tests/sunpipes.test.js`.
