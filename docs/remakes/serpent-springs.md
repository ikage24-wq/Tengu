# Serpent Springs, remade 2026-12-16: the bill in the tiles

Grandma tiled the whole cliff in a glaze that only shows its colours when it's warm, and wrote the Lamias' bill on it.
They're cold-blooded. Nobody has ever read it. You're warm: the tiles wake up round your feet wherever you stand.

Drawn in `src/render/serpentsprings/` (layout, paint, tiles, heat, land, things, back, index), from scratch: nothing of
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
- **The Wash and the Scrub Hall**: three mirrors with something drawn in the steam, the long rinse, the sauna hut, the barber
  poles, the desk with its key. West of them the towel poles, the milk stand and its scale (it says LONG), and Grandma's own
  bath, with fish in it: the quiet one, for fishing. No Lamia goes there.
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

## Lessons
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
  "set down" (they stand on their kerbs), kerbs and end-stones "half buried" (a bath or a ladder stands in front), the trellis
  and the little points between two drips "thin".

Tests: `tests/serpentsprings.test.js`.
