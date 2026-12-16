# Moonlit Ridge (map `ridge`): the Wolves' Night Market

Painted in `src/render/moonlitridge/`, laid out in `src/data/maps/ridge.js`, remade 2026-12-16. The earlier version (frosty
purple shelves and bamboo ladders, 2026-12-06) is in git before this commit.

## The idea

A star fell on the ridge. The pack made it their campfire, and then a street grew up to it. Warm gold light against a
deep blue night.

- **The player's road here:** a giant stone wolf was rejected ("I don't like how the concept looks"), then "More ideas",
  then idea 8 (the night market), then draft A of three (the Long Street).
- **Shape:** one street, folded five times up one rock. You can run from the meadow to the star without a jump, and every
  turn of the street has something for sale. East of it a rope bridge goes to the one tent that wants no part of it.
- **The joke:** it is a proper market run by wolves: FAST FOOD is a bucket of stew on a rope, NO TOASTING ON THE STAR has
  a marshmallow stick on each side of it, DO NOT LIFT THE LID is the way up.

## What it holds

- **Doors:** `west` to Ember Crag, `observatory` to Observatory Steps, both on the ground.
- **Three ways up or down besides the stairs:** the big pot's lid throws you up to the fourth terrace and rings the dinner bell up the
  street, lamp by lamp; the stew line carries you from the fifth terrace back to the meadow; the bridge.
- **Monsters:** Lupina and the Meteor Maidens, as before, spawned by the field rule. The map paints no wolf of its own: Lupina
  will be reworked, and the market has to fit whichever she is.
- **Gathering:** wood by the gate, moon thyme twice, ore, gem ore, a night spot.
- **After "Send It Home"** (`hero.starHome`): a plain wood fire in the ring, the star back in its outline in the sky,
  the sign turned to STAR GONE, STEW STAYS, and the gold dust that fell turned to plain snow.

## Lessons

- **Companions and folded stairs.** A stair and its terrace are one ledge with points (`run()` in the map). Where the stair met
  the next floor at exactly that floor's height, companions could not tell the two apart and went round and round. The head of
  a stair ends **two pixels above** the floor it climbs to. `tests/terrain.test.js` walks every pair of floors on every map.
- **A closed smooth curve bulges under its corners.** Posts and door stones drawn with `cr(..., true)` hung below their floor like
  pencil points. Things that stand are drawn as an open curve from foot to foot (`standing()` in camp.js, `wood()` in
  stalls.js); then the floor cuts them cleanly. Their foot goes 1 to 3 units under the floor line: deeper than 5 and the game no longer
  sees that they stand there, and leaves them uncut.
- **Mountains need feet that spread.** Sides that drop straight down below the snow line show as a wall when the camera looks lower.
- **A night map needs its own light setting** (`nightmarket` in render/post.js): the daylight wash hazed it grey.
- **A still night reads as dead.** Lanterns alone measured 0.03. Grass that parts, low mist, falling star dust and light that
  sways with its lamp took every screen past 0.33.
- **A shape that turns is not a shape that gets thinner.** The star in the sky tilts and glints; squashed, it looked broken.
- **Look at every tile at full size.** The tool found the grass; only looking found the mountain wall and the dark shard by the pie stall.

## Looked over (2026-12-16)

All 34 walk spots, 24 close-ups, the far view alone, the lid and its bell, and the street after the star has gone home.

- The Ember Crag sign was cream wool on pale wood and could not be read. It is now gold on plum, like the other two signs, and bigger.
- Crowded small round things are fewer: one big paw on each stall's cloth, not seven; three carved moons, not seven; a plain
  gold band on the rug; no nail heads on the crates; stars and moons on every other stone of the Observatory's ring and no dots.
- The place where the star is missing from the sky is a fine thin line, not a ring of dots.
