# Serpent Springs, remade 2026-12-16: the bill in the tiles

Grandma tiled the whole cliff in a glaze that only shows its colours when it's warm, and wrote the Lamias' bill on it.
They're cold-blooded. Nobody has ever read it. You're warm: the tiles wake up round your feet wherever you stand.

Drawn in `src/render/serpentsprings/` (layout, paint, letters, tiles, heat, land, things, back, index), from scratch: nothing of
the last springs is left. The map's data is laid out from the same `layout.js`.

## The one big thing: turn a tap
- Three brass taps, HOT (the yard), HOTTER (the milk stand) and TOO HOT (the bathhouse roof). Hop on one: it throws you a
  floor or two up, and hot water runs through every wall of the map for about 17 seconds.
- The whole bill lights up, bottom to top: DEAR LAMIAS, / BATHS 9000 / MILK: 412 / TOWELS. / SINGING "LA"! / TOTAL DUE:
- So does a tile serpent. His tail is in the yard, he winds up through every pier and terrace, and his head is on the big
  mural over the Grand Bath. He opens an eye and follows you. Beside him: KEEP IT WARM. That's the whole bill.
- `heat.js` says how hot the walls are and where the water has got to; `tiles.js` draws the cold glaze and the warm one.

## From bottom to top
- **Hot Spring Pools** (the yard): WASH FIRST, the shoe lockers, the yuzu barrel, the HOT tap, the rinse under its spill, THE
  waterfall with Lilith's roses behind it, and the plug of the whole place.
- **The Wash and the Scrub Hall**: two steamed-up mirrors, the long rinse, the sauna hut, two tall brush rollers. West of them
  the towel poles, the milk stand, and Grandma's own bath, with fish in it: the quiet one, for fishing. No Lamia goes there.
- **The Bubble Bath**, three soaps on chains (ROSE, MINT, YUZU), and the **Grand Bath** under the mural.
- **Grandma's bathhouse** with three rent notes on the door, BEST SEAT on the roof, and a line of sheets you run along to the
  snow, where the road to Frozen Peak is. Down the east side the ledges she never got to: OUT OF TILES.

## Getting about
Ladders always. The taps are the quick ways up. A pail goes up and down by the yard, and a stream of bubbles by the
waterfall carries you to the Candy Volcano's ledge. Every high road goes both ways.

## The story
- `story_5_1` done, `story_5_3` not: cold. The taps cough (a small patch, four seconds), there's hardly any steam, and a
  rose-pink ribbon of stolen warmth runs along the yard into the grotto.
- `story_5_3` done: warm again, and the roses have let go of the grotto's door.
- `marlo_spa` done: the bathhouse is open, lit, and the rent notes are gone.

## The second look, the same day: one soft look for the whole map
The player on the maps: "to much ugly dark outlines", "maps looking a bit ugly and clutterd", "keep improving look hard".
- Everything redrawn: thin outlines in each thing's own colour, one light from the upper left, a shadow right at every foot.
- Cut for good: the scale, the desk, the basket, the duck, the snow lady, the loose grout, the third mirror, the drips under
  every wall, the drawings on the mirrors. The rose trellis is a rose bush.
- Its own brushed letters (`letters.js`) on plain planks.
- The far view repainted without outlines: the peak, the pink volcano, a misty valley, white terraces, bamboo.
- The falls land on the rock the Rose Grotto is in and run off its shoulders.
- One breath of steam goes through the whole place every eleven seconds; what hangs answers in turn and rests. Under it only
  small things go on: steam off warm stone, pools and the hotter taps, bamboo nodding, towels stirring, petals drifting.

## Looked over in the main game (2026-12-16, evening)
Looked at all 45 places by day, ten by night, close up, the far view alone day and night, and the walls with the hot water
through them. Two things changed: the shoe shelf is one long open shelf over two sliding doors (it was a grid of dark little
holes), and BEST SEAT is in dark brown, so you can read it on the wood.

## Lessons
- **A soft puff has to fade on every side.** A round glow inside a flat oval keeps hard edges at top and bottom, and at night a
  row of them looks like moths. Look at steam over a dark sky, not only over a pale one.
- **A shape that fades into the rock must have rock behind it.** Pools past the cliff's edge left grey ghosts on the night sky.
- **A lit top painted over a ledge must stay inside the ledge's own outline,** or the corner looks nicked.
- **Words need a wall of their own.** The first bill had letters behind the piers and the spills. A line goes where nothing
  hangs in front of it, and the waking patch is wide enough for a few letters at once.
- **Light on tiles is whole tiles.** The shimmer was a net of wavy lines first and looked like tangled wire. Now it's patches of
  whole tiles, moved one tile at a time and faded from one step to the next. It lies under the warm colours, or it washes the
  words out.
- **`water:` on a map has no height.** `waterAt` only asks for x, so a bath high up makes everyone below it wade. A bath up on
  a terrace is a `basin` of its own floor.
- **A kerb's bottom edge has to reach the first row of tiles,** or sky shows in the scallops.
- **A piece's box has to hold its outline and its drips too.** Seven things were cut straight at the edge; `mapcheck` finds them.
- **A door that won't open may just be the story's.** Set the quests first, then press Up.
- **Walk tests want a quiet PC.** Two jumps missed while a test ran beside them, and both were fine alone.
- **If the pane is hidden it stutters.** The film was walked in the studio's hidden window at a quarter speed and played back at
  normal speed (`tv/studio/maptools/springs-film.html`).
- **What `mapcheck` still says and why it's left:** open sky counted as "bare walls" (it's a tall map with a view), ladders
  "set down" (they stand on their kerbs), kerbs and end-stones "half buried" (a bath or a ladder stands in front), the leaves
  and the little points between two drips "thin".

Tests: `tests/serpentsprings.test.js`.
