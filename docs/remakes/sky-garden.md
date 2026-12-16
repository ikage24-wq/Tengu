# Sky Garden remake (2026-12-16; from scratch, the 2026-12-11 version is in git history)

The map above Frozen Peak, Lv 38-48, on the way up to Starfall Heights. Remade whole: a new layout and all new art. Kept
are its level band, neighbours and doors, monsters, gathering, quests and story lines, and the names other files use
(`painted: 'bottlegarden'`, the folder and its exports). The sleeping garden in an upright bottle is gone.

## The idea

**The garden broke out of its bottle, and it's hiding very badly all over the sky.** The bottle lies on its side in a
bank of cloud, and it is the scene of the escape. Everything that got out is in disguise, and believes it's working.

- **The big event:** one little bean under a watering can, signed DO NOT WATER. Step on it and the can tips, the stalk
  shoots you up to the Windsock Roost, and the news runs out across the sky in a wave: every disguise slips and every
  flower opens for about twenty seconds. Then they all remember, and hide again.

## What the game needs from it

- **Doors (four):** `west` to the Crystal Cave, `theatre` to Theatre Row, `peak` to Frozen Peak, `starfall` up top.
- **Monsters:** Marimo (home in the pond), Glass Snail (its slick slide is kept), Star Spirit; Nimbelle floats over the
  cloud floor between 700 and 1900, which stays flat for her.
- **Quests:** visits above 570, 500 and 360 (the Roost counts, the garden in the bottle never does); Rowan's watch box is
  on the terrace. Nests for the Ducks' daisies.
- **Gathering and fishing:** fruit, wood, fibre, herb, one herb only at night; one fishing spot off the dock.

## Bottom to top

- **The cloud floor:** the Crystal Cave's door, the bean and its can, three pots that tiptoe when nobody's near, the LOST
  ONE LAWN notice, Theatre Row's door, a gap in the cloud with a little dock, and Frozen Peak's door on a step.
- **The bottle:** pond in its low corner, days tallied on the glass, a broom in a pot (STILL HERE), an empty hole with its
  label, the spoon left in the heap, two big leaves and a twig raft for floors, the label (SKY GARDEN, KEEP UPRIGHT).
  A root goes out through a hole in the glass, and a rope of knotted leaves hangs out of the neck.
- **East of it:** turf on clouds. A hedge with clouds pegged to it (JUST A CLOUD), trees in cloud wigs, sunflowers that
  stare at whoever passes, the cork adrift.
- **Windsock Roost:** the Ducks' nests in the west, the windsock and its updraft in the east.
- **Starlit Terrace:** Rowan's watch box, a hammock with a melon between the two halves, a trellis, Starfall's door.

## Getting about

Two ways up that meet at the top: the root and through the garden to the neck (then the glass top and the nests), or the
turf islands in the east. The bean is the quick way to the Roost; the updraft is the quick way up the east side. Every
floor reaches every other, both ways, on steps a companion can take.

## The story's states

- `rowan_watch` done: daisies stand in the nests (scene.js tells the street `rowanDone`).
- Night: lamps in jars, the signs still read, the moon where the sun was.
- The cover blown: day and night both looked at.

## Found while checking

- **Companions went round in circles.** From inside the bottle they planned a way off the garden's west end, through the
  glass: the wall stood 2 px inside the floor's end, so stepping off never counted as crossing it. A wall in `walls` has
  to stand at the floor's end or just outside it (within 8 px) for the route finder to see it. tests/terrain.test.js found it, no walk did.
- The game drew its own water over the gap in the cloud: `drawWaterFront` (render/water.js) now leaves painted cloud alone.
- Turf fringe ran a little past the end of every island as a thin sliver; the fringe is cut at the turf's own end now.
- The cloud under the bottle let chinks of sky through between its puffs.
- The far clouds' loop was shorter than the screen and a cloud, so one could have blinked out in plain sight.

## Looked over in the main game (2026-12-16, evening)

- The great clouds are solid nearly to their foot. They used to thin from halfway up, and every cloud behind showed its rim
  through the one in front as a hard arc. Frozen Peak stands down behind them instead of fading out in the open sky.
- Sunflowers have one soft brown middle, no seeds. A few big stones under the soil instead of a band of pebbles. A smear of
  earth on the cloud now and then, not rows of crumbs. Seven bulbs round the theatre's arch, not thirteen. Two dents in the moon.
- The tiptoeing pots stop before they go the other way, so their feet never swap sides mid-step.

## Lessons

- A soft glow drifting over pale cloud does not read as life, to the eye or to `lifeProbe`. Drawn wisps with an edge do.
- On a white map the props carry the outline, and the clouds you stand on need one the clouds behind them don't have.
- Look at the tiles even when the walks were fine: all the slivers and chinks were only seen there.
- Run tests/terrain.test.js (every floor to every floor) before the looks are finished, not after.

## Shared files changed

`render/scene.js` (passes `rowanDone`), `render/water.js` (above), `render/lettering.js` (this map's old fonts removed; it
has its own drawn letters), `render/scenery.js` (a comment), `tests/movers.test.js` (its drifting ledge is the Canyon's
kite now; this map has none).

## Checks

- tests/sky-garden.test.js (15): the bottle and its garden, one key from pond to neck and back, every floor up and down,
  the quests' heights, the doors both ways, what the game needs, the spawn rule, crowding and the lock, the bean's throw,
  the cover's wave, the daisies, its letters, one layout while the bean's in use, footsteps, the Glass Snail's slide.
- Walked with real keys: every door, climb, the bean, the updraft, and each road both ways.
- Map check: tests, speed and life pass (quietest screen 0.294). Left standing, each looked at: leaf tips, bud tips and
  grass fringe read as thin points; open sky read as bare walls; joined ground strips the tool can't judge. Not stored as
  accepted: that takes the player's word.
- No film: the hidden pane stutters, and a stuttering film shows nothing.
