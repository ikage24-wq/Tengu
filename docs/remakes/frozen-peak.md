# Frozen Peak: the day that was stopped (remade from scratch 2026-12-16)

The player: "heavily polish them make them feel alive, unique fun, fitting their own theme, and then heavily recheck them".
It replaces "Summer, Kept Inside" (2026-12-08). Kept from it, because the player picked it: the summer room in the middle,
shut for now, with Lady Fubuki out on her lounger in her sunglasses.

## The idea
The snow women didn't want summer to end, so they pressed pause on it. The mountain is clear ice with one whole summer's
day stopped inside, climbed from the morning at the bottom to the night at the top. The signs are cut from ice and give
the time of day each thing was stopped at.

- **Stand by something and it thaws**: your own warmth starts it, and when you go it finishes its turn and stops on the
  very moment it was stopped at.
- **Jump on the sunroof's hatch** (KEEP SHUT): the summer room's warm air throws you up past the
  badminton to the campfire, and for 20 seconds the whole day runs. Then a broom comes out and hooks it shut.

## From bottom to top
- **The Morning Swim**: a beach of real sand running out under the ice of the sea, a great wave stopped as it broke (you climb
  its foam), a swan pedalo at 10:02 and a cannonball at 10:06, each in its own block. The
  lifeguard's chair, empty: NO RUNNING, NO MOVING, and a whistle that blows itself when you run by.
  East, the hole the snow women fish through.
- **Summer, Kept Inside**: the shut room, the one place where the day still runs. Beside it a poured lemonade whose ice cubes
  are the way up in the west, and a garden hose gone stiff in the east. Over it the sunroof with the ice-cream cart.
- **The Long Evening**: two rackets at a rally without anybody (MATCH POINT), a sprinkler's rainbow you walk over, the paddling pool, the
  campfire (quite safe), a hammock, and the sunset kept in a slab
  (7:42, NOT YET) with two hats side by side on the bench in front of it.
- **Fireworks Night**: a match left burning by a crate of rockets (STAND BACK), fireworks stopped mid-bang, and the Tail Star in its pool, which is only its
  reflection. The trails two rockets left are the way up. A cloud step leads on to the Sky Garden.

## Getting about
Cubes, steps and four kinds of stiff climb (hose, kite string, strings of lights, rocket trails), each side with its own way up.
The washing line, its towels frozen like boards, takes you from the evening to the sea in one go.

## The story
- `yuzu_peak` counts only on the summit and the cloud step (above 460).
- Once `yuzu_loved` is done, Yuzu herself, the game's own drawing of her with both tails, stands by her star (`map.live.home`, told by render/scene.js `tailHome`).
- The summer room stays shut until it has its quest: doors, dashes and, since this remake, the roof (`solid`).

## The art pass (the same day)
The player, of all the remade maps: the props and the dark outlines were not good enough, everything should feel like one
game, every area has letters of its own, and no made-up simple people.

- **Nobody made up.** The snowpeople, ducklings, butterflies and notes are gone. Everybody's things are still out and nobody's
  with them, which suits a stopped day better. The only people are real ones: Lady Fubuki, the snow women and Yuzu.
- **Letters of its own** (`letters.js`): worn ice with a drip at the foot, drawn as shapes, used on every sign and nowhere else.
- **Every small prop redrawn** (`props.js`): one light from the upper left, a line in the thing's own deeper colour.
- **Less of it:** 8 lolly lamps for 15, 9 things on the washing line for 15, 6 fish for 17, shorter signs.
- **One wind** (`gust`): it crosses the map west to east every 9 seconds. What's loose is pushed, swings back past where it hung
  and settles.

## Found while checking
- Down and jump on the sunroof dropped you into the shut room. The roof is solid now, and the map's test walks it.
- The ice showed a straight line across where two stretches met: its folds were coloured by each stretch's own middle.
- The beach ball in its cube looked like a light bulb: the kit plants whatever stands near a floor, so it pulled the ball's
  bottom down. What's held in the ice has `plant: false`.
- Riding the washing line dragged: the game notes the ride on the map's own line (and a jump on the hatch), the layout took
  that for an edited map, and the whole mountain was painted again every frame and kept (1.3 GB a ride). The layout's key
  (`keyOf`) reads only where they are now, and the map's test rides the line.
- The moon shone through the mountain at night. It's only let through where the mountain isn't in front of it.

## Lessons
- A curved line with a dot over it reads as a smiling face, even inside foam. Shade a curl with a soft patch, not a line.
- Two flat circles on a triangle are an icon of an ice cream, however soft. Give each scoop its own lumpy edge and its own light.
- A thing that acts needs a wind-up and a settle: the racket leans back before it whips over, the rocket shudders before it goes.
- A kite's string is tied where its spars cross, and its tail to its foot: work both out from its lean.
- A layout's key never takes a spring, a line or anything else the game writes on as it is: pick its places out. No check
  caught this, only counting the film's repeated frames did.
- Whatever is painted in stretches takes its colour from the map's height, never from the stretch.
- A coloured blur "deep in the ice" reads as a smudge. Draw a real thing softly instead (a hat, a parasol, a ball).
- Two sails over a curved hull read as a smiling face. Stand them on the deck, on one mast.
- A floor drawn as an arc needs about twenty points, or its corners show.
- A browser pane that isn't open in a window runs at 12 frames a second: look at the frame rate before filming.
- A heavy job and the call that waits for its turn never go out together.

## Looked over (2026-12-16)

All 41 walk spots, 28 close-ups, the far view alone by day and by night, 8 night places, and the day running off the hatch.

- **Fireworks without dots.** Every ray ended in a round drop, 60 to a burst. Each ray is now a streak that is thickest two thirds
  out and runs to nothing, and there are fewer of them.
- Crowded small round things are gone: the dents in the sand, the freckles on the rocket trails and on two rockets, the row of
  blobs under the splash (now one band of foam). Sky lanterns go up in threes, not fours.
- Two lemon rounds side by side in a bar of ice looked back at you. Each bar has one big round, and the jug has one.
- The strings of lights: the bulbs on the left did not touch their cord (their sockets were drawn inside out), there were
  twice as many, and the foot was bent flat along the snow. They hang free now (`plant = false`) and end in a plug.
- The name tags at both doors sit over the signs, not on their letters.

Tests: `tests/frozenpeak.test.js`.
