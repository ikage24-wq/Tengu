# Map design notebook

Started 2026-12-16. The player: "its nice if you could learn map design while u go so u can design maps perfectly ...
always open for improvement and upgrades." Read before designing a map; after every map, add what it taught to the log
at the bottom, and change a principle when a map proves it wrong.

## Before drawing anything: one page

1. **The sentence.** What is this place, and what happened here just before you came? ("Your boat broke open and the
   crabs are stealing the fluff.") Everything on the map belongs to that sentence or goes.
2. **The job.** What the player must do here: learn, hunt, shop, pass through. A hunting map is judged on its loop, a
   linking map on its walk, a first map on its lessons.
3. **The beats.** Cut the walk into screens (640 px each) and give each one a single subject. Busy, calm, busy, calm;
   never two big subjects side by side. The best view comes after the hardest climb.
4. **The line.** Draw only the floor and the ledges, and walk it in your head: where does she slow down, where does
   she have to stop, what is the second way round?

## Guiding without arrows

- The next goal shows before you can reach it: over a cliff, through an arch, in the far view.
- Light and lines point the way: a lit cave mouth, a leaning palm, a rope hanging in clear air.
- A new landmark only now and then: one a zone. If everything is a landmark nothing is.
- Teach by the shape of the ground, in a safe place first; a lesson needs a floor that cannot be failed.
- Every dead end pays: a view, a joke, a spot to gather, somebody to meet.

## Ground and movement

- Running is never interrupted by scenery. Slopes up to about 0.65 (35 degrees); rounded at top and foot. Steeper is
  a ledge or a cliff, and looks like one.
- Hops of 80 to 90 px; a jump she needs is never the highest jump she has.
- Two ways up anything tall, different in feel (outside and fast, inside and pretty).
- Hunting floors: long, few gaps, monsters dense enough that the next is in sight, the climb back part of the loop.
  Empty platforms and ladders are dead time. Weak monsters low, strong ones high.

## The picture

- Three depths, told apart by contrast: far things pale and soft with no ink; the play band with ink and full colour;
  nothing dark or sharp behind the hero's head.
- Who wins the eye, in order: hero, monsters, things you use, props, background. Check it: shrink the screen, turn it
  grey and blur it. If the hero or the way on vanishes, fix the values before adding anything.
- One accent colour that belongs to the story, used in few places and always meaning the same thing (pink = fluff).
- Warm against cool between zones (sunny sand, teal cave), so crossing a line feels like arriving.
- Big shape, middle shape, small shape in each screen; leave calm sky or sea for the eye to rest.
- What is under the ground is part of the picture: layers, buried things, never a flat fill.

## Life

- Life is light, water, fire, steam, cloth, leaves and things that stir as you pass, first. Animals last: four or five
  small ones a map, each with a reason in the sentence.
- Cause and effect across the map: what leaves one place turns up in another (fluff leaves the boat, roofs the castle).

## Start fresh

The player, 2026-12-16: studying the finished maps first "might make maps look the same"; the good ones came from the
heavy polish prompt alone. So a map is designed from that prompt and from its own place and story: its own light,
colours, shapes, ground, signs and life. Don't open another map's art for ideas and don't import its painted pieces or
palettes (the painting kit, bossart/kit.js, is shared; what is painted with it is not). What this notebook carries from
map to map is craft: ground that is easy to run, how to guide the eye, the faults to look for. Never a look.

## Log

**Dawnlight Beach (2026-12-15/16).** The player: "seems a bit cohesive ... really nice so far."
- Worked: one story joining every prop; one accent colour; a warm beach against a cool cave; a window through the rock
  that shows where you are; words made of shells.
- Went wrong: the dune was as steep as a wall and stopped the run ("hard to run on this part"). I had always jumped it,
  so my own walk never felt it: **walk every map once holding only left, once only right, before any jumping walk**, and
  measure the speed (tests/dawnbeach.test.js does).
- Went wrong: about twenty animals ("need to chill on the added monsters/animals/critters").
- To do better: the far sea is a wide even band; more rhythm in the middle distance next time.

**Practice Field (2026-12-16).** The player: "Nice, next map".
- Worked: one thing everybody wants (the jar) joins every prop; one colour with one meaning (gold is honey) leads the way;
  three backdrops one after another (bamboo, blossom, sunflowers) so you always know where you are; a climb with a quick
  way down that lands where you started.
- Went wrong: the cubs roamed the whole map, into the gate you arrive by and round Kuro. **Give every group of monsters its
  own stretch** (`x1`, `x2` on the spawn) and keep the arrival and the people calm.
- Went wrong: the meadow was too short, and the safe-arrival rule dropped a monster without a word: **count the monsters in
  the running map**, never in the data file.
- Went wrong: from the top of the tree the far hills were a plain green wall: **look at the far view from the highest ledge**.

**Sunny Dock (2026-12-16).** The player: "nice next map".
- Worked: the floor cut open (a pier with the sea under it) turned the dullest third of the screen, a plank wall, into a
  place of its own; things from the two maps before wait in the luggage; the places you've been and the one you're going
  to stand in the far view.
- Worked: a change the player causes (the goodbye brings the breeze) shown by the whole map at once.
- Went wrong at first: clouds so big and white there was no sky; **colour the sky first, then add clouds until it's a
  third full**.
- Went wrong at first: props hung in front of props (washing over a cabin door, struts over the lighthouse door): **a door,
  a face or a word never has anything in front of it**.
- Went wrong at first: at night the far hill was see-through; **darken a far piece, never fade it**.
- Went wrong: the scene the whole map was built round had never played; an older goodbye overruled it. **Play every scene
  the map leans on, through the real hand-in, before building on it.**

**Sprout Village (2026-12-16).** The player: "Nice", and then: every other map the same way.
- Worked: one machine (the rope) joins every building, so a street of separate shops became one place; one colour
  (yellow) says what turns with it.
- Worked: cutting the ground open turned the emptiest third of every screen into small rooms with their own jokes.
- Worked: a hill in gentle steps gives every house its own floor; the far view shows where you came from and where you go.
- Went wrong at first: houses, lamps and people stood on slope edges after the ground changed. **Level shelves first, then
  houses on the shelves, then slopes only between them**; let the tests list who stands on a slope.
- Went wrong at first: scenes stood people at fixed heights. They now stand on the ground (`world/cast.js`).
- Went wrong at first: flags flew with no wind. **Ask of every moving thing what moves it.**
- Went wrong at first: the quietest end of the map had no life. The life check finds it; give it a part of the same idea.

**Petal Meadow (2026-12-16).** The first map started fresh, from its own story only.
- Worked: one feeling (asleep) decides every movement, so nothing had to be added to make it alive: breathing, snoring,
  an eye opening, a sneeze. The story's end changes the one feeling and the whole map changes with it.
- Worked: making the player tiny. Ordinary things (a poppy, a twig, a bluebell) become places to stand.
- Worked: a loop with one way up, a treat at the top and a quick ride home through the landmark's best moment.
- Went wrong at first: the landmark's face was off the screen from the ground. **Stand where the player stands and check
  the face is in view.**
- Went wrong at first: a ledge's end hidden behind another thing, so a bear stood on air. **Every ledge shows both ends.**
- Went wrong at first: a leaf or a stalk drawn on top of its stem looked stuck on. **Draw what grows out of a stem before
  the stem.**
- Went wrong at first: heaps and tufts had a dark line underneath, like cut-outs. **The underside of anything lying on the
  floor fades into the floor.**
- Went wrong at first: jumps of 76 px passed by hand but party friends and pets can't make them. **44 px across at most.**
- Went wrong: an old drawing lived on in a story moment (a plain bush over the new one). **Play each story moment on the
  new map; the old art hides there.**

**Clover Hills (2026-12-16).** A farm where one accident explains the whole shape of the map.
- Worked: one event (the barn burst) made the hill, the climb and the jokes. Ask what happened here before drawing.
- Worked: the same thing seen from both sides. A small leaf above is a giant below, and the ladder shows you both.
- Worked: cause and effect across the map: a stamp in the barn shakes the cellar.
- Went wrong at first: clumps of clover read as broccoli, crated turnips as eggs. **Look at each small thing alone and say
  what it is; give it the one mark that names it** (a stem per leaf, a purple shoulder).
- Went wrong at first: poles showed their rounded ends on the grass. **Anything standing in the ground is cut at the
  ground** (`stand` in paint.js).
- Went wrong at first: a live fringe of hay looked like a comb. **Loose things vary in length, angle and spacing, and
  their roots are hidden behind what they hang from.**
- Went wrong at first: details stopped at the join between two pieces of wall. **Count details along the whole wall, not
  per piece.**
- Went wrong: riding the rope repainted everything each frame. **Ride every ride while watching the frame times.**
- Went wrong at first: a 22 second wait for the trolley. **No ride makes you wait longer than about 15 seconds.**

**Pastel Harbor (2026-12-16).** A town with a secret, told by what it failed to cover up.
- Worked: one lie (we are not pirates) gives every sign, window and prop its joke, so nothing is there only to fill space.
- Worked: one thing makes the districts. Each is its own ship with its own colour and name, so you always know where you are.
- Worked: the unpainted top of every house points up, at the roofs you can climb.
- Went wrong at first: the fleet behind the town stood dead still, and a third of every screen with it. **A big quiet
  background needs one slow movement of its own** (each ship rocks on her rope).
- Went wrong at first: curved brackets under a shelf looked like arms. **Straight braces hold; curved ones hug.**
- Went wrong at first: at night the far land above the waterline stayed daylight-bright. **Look at the night from the
  highest ledge, not only from the street.**
- Went wrong at first: two door signs ran off the map's ends. **A door's sign needs its whole width inside the map.**
- Went wrong at first: the gap in a doorway showed a nameless shape. **What shows through a gap must be known from a
  sliver** (gold is; a vase is not).
- Went wrong: a check said "28 pictures to look at" and had saved none. **Open the pictures a check says it made.**

**Coinbridge (2026-12-16).** A town on half a bridge: nobody could agree what the other half should cost.
- Worked: the town's trade is its machinery. The scales are the lift, the till is a roof, the kettle's lid is the spring.
- Worked: the middle of the map is one huge moving thing (the beam), seen from every side, and you ride it.
- Worked: the same joke at three sizes: a crossed-out toll slate, strings of crossed-out price tags, the missing half.
- Went wrong at first: a pan going down set you off on the street it passed. **Ride every lift all the way, both ways.**
- Went wrong at first: the bounce to the guild's roofs missed by a hair, and a miss meant the whole ride again. **A high
  road needs a way on at both ends, and each bounce is tested the way a player does it, not only once.**
- Went wrong at first: carvings were cut in half where two arches met. **Cover a joint with its own piece** (a pier).
- Went wrong at first: the water under the arches was a flat colour, a third of every screen. **Near water needs ripples,
  and dark stone over water needs the light coming off it.**
- Went wrong at first: the moon shone through a far tower. **Look at what passes in front of the moon.**

**The Gilded Kettle, Coinbridge's inn (2026-12-17).** The inn is a kettle, so its room is the inside of one.
- Worked: the outside decides the inside (the round windows, the copper dome), so the door joins two halves of one thing.
- Worked: one pipe from the fireplace to the bar. The boil starts at one end of the room and whistles at the other.
- Went wrong at first: cups hung straight down by their handles read as padlocks. **Hang a cup on its side, mouth showing.**
- Went wrong at first: the room never knew it was night. **Under a roof `map.night` is always 0; a room's windows and lamps
  go by `map.outsideNight`, and the room paints its own evening.**

**Lantern Lagoon (2026-12-16).** A fishing town that built its own fish out of paper.
- Worked: one trade, one material. Every building is a lantern fish, and one of them (the whale) is caught half made, so
  you see how the others were done.
- Worked: the bottom third of the screen, usually dirt, is a mirror. **Let the theme own the ground too.**
- Worked: the bridge is only half a circle; the water draws the rest.
- Went wrong at first: ledges as narrow as 34 with small gaps were jumped two at a time. **A full running jump carries about
  105; space the steps for it.**
- Went wrong at first: lights painted over white paper went to plain white at night. **Dim lights on pale things.**
- Went wrong at first: the water also mirrored the "Fish" button. **A mirror shows the place, never the player's buttons.**
- Went wrong at first: a ride that waits at each end felt broken when you arrived a moment late. **No ride waits over 15
  seconds, and it can be boarded from where you naturally stand.**

**Windy Canyon (2026-12-16).** Rock in the shape of the wind that stopped.
- Worked: the land itself is the theme. One way of painting stone (every line runs along the shape) made waves, funnels and
  a swirl, and nothing needed a sign to say what it was.
- Worked: the steps up the Tornado are things it picked up, so every ledge is also a joke.
- Went wrong at first: things held by the rock had painted-on grips. **Draw what's held first and the rock over it, so the
  rock closes round it.**
- Went wrong at first: one big wall was the stillest part of the map. **A big plain wall needs its own slow movement too**
  (streaks run along its lines, its holes breathe).
- Went wrong at first: eyes in a hole blinked through a sign hung over it. **What moves is drawn after what stands: check
  that nothing was hung in front of it.**
- Went wrong at first: the last ledge under the crest stopped before the painted rock did. **The floor goes as far as the
  paint does.**
- Went wrong at first: companions couldn't find a way up to a ledge 92 high. **Player's jump 100, companions' 88: keep steps
  at 86 or less.**

**Ember Crag (2026-12-16).** A giant's tools with people living in them.
- Worked: one change of size made the whole town. Every building is one thing you know, very big, so nothing needs explaining.
- Worked: the high road runs over the tools in the order she'd have laid them down; each one is climbed the way it's shaped.
- Worked: heat is the thread. It creeps down the rock's cracks, along the street and through the dragon with every breath, so
  big still things move without moving.
- Went wrong at first: signs of hot iron went dull under the night. **What gives its own light must stay bright at night.**
- Went wrong at first: high ledges had only pale sky to look at. **Give the far view one thing that travels across it** (a line
  of ore buckets).
- Went wrong at first: an edge drawn in two pieces broke where the pieces met. **Each piece needs the true ends of the shape,
  not just the part it shows.**

**Mossy Woods (2026-12-16).** A forest where nothing is in a hurry.
- Worked: one sentence about the place ("moss only grows on what stays put") decided every thing in it, jokes included.
- Worked: the same idea reaches the player (moss on your toes). **A theme you can feel on yourself beats one more prop.**
- Worked: every way up is a different kind of thing: a leaning trunk, shelves, plaits, a snail, a thrown sheet.
- Went wrong at first: tufts of moss grew over the letters. **Nothing sticks up in front of words, not even their own stuff.**
- Went wrong at first: two pieces of one tree met with a line between them (elbow, neck, roots). **A join needs its grain
  drawn straight through it.**
- Went wrong at first: the treetops had empty sky above them. **Look at the sky from the highest ledge; let something come
  down into view as you climb.**
- Went wrong at first: something that grows with time went giant when the clock went back. **Anything that counts from a
  remembered moment starts again if the clock is earlier than that moment.**

**Whispering Glade (2026-12-16).** A glade that can't keep a secret.
- Worked: one chain of cause and effect across the whole map (a sob at one end, nonsense at the other). **Things that answer
  each other make a place alive; things that each move alone only make it busy.**
- Worked: the joke can be read in either direction, so both roads tell it.
- Worked: the boss's home is the biggest thing here and shows her mood. **A landmark that changes with the story is worth ten
  props.**
- Went wrong at first: the ground is painted in slices and the dots and colours jumped where they met. **Scatter by the place
  in the map, not by the slice.**
- Went wrong at first: big shapes inside one outline ran into each other (the bud looked like an armchair). **A big shape
  needs its inner edges drawn, not only its outside.**
- Went wrong at first: signs stood at head height and you stood in front of them. **Hang words about two heroes up.**
- Went wrong at first: the remake took away the quiet place to fish. **List what each small job needs underfoot before the
  layout is drawn.**

**Moonleaf Grove (2026-12-16).** A mage town where no spell ever quite switches off.
- Worked: the landmark is a clock. The moon tree goes from dark to full while you're there, so the same place has eight looks.
  **Let the biggest thing change slowly.**
- Worked: one rule (nothing switches off) wrote every prop: each is something useful that's gone on too long. **A rule that
  invents props is better than a list of props.**
- Worked: two moving parts that never quite line up were hidden by a thing with its own story (a scarf). **Cover a join with
  something somebody would have put there.**
- Went wrong at first: the highest ledges were the quietest, since all the life was made for the street. **Give every high
  place its own event; it's where people stop to look.**
- Went wrong at first: things that fly about were each painted again for every copy. **A few pictures, many flyers.**

**Twilight Ruins (2026-12-16).** A castle that remembers it was one, for as long as a bell rings.
- Worked: one event changes the whole map at once, and you can set it off yourself. **Give the place one big thing that
  happens to everything in it, and put the cause in the player's hands.**
- Worked: the ruin and the whole castle are both drawn, so the joke needs no words. **Show what's missing, now and then.**
- Worked: the statue in pale marble, not the walls' stone. **The thing people come to see gets a colour of its own.**
- Went wrong at first: rooms indoors were still between one bell and the next. Ivy, curtains, mist and a patrol of shadows
  fixed it. **A big event needs small life round it, or the waiting shows.**
- Went wrong at first: six high ledges dropped too far to the next for companions to follow. **Along a line of ledges, step
  down 16 at most, or hang a rope.**
- Went wrong at first: blue sky into gold went olive. **Put a rose between blue and gold.**

**Fox Shrine Path (2026-12-16).** Nine gates, nine flames, and a tenth that's a fox.
- Worked: something you collect by walking, that you can see behind you, with one big payoff at the top. **Let the path
  itself be the game, and show the count on the hero.**
- Worked: one rule breaker (gate TEN). **Once a pattern is clear, break it once, and make the break a joke you can undo.**
- Worked: the whole sky turning to night for the festival. **A payoff should change the furthest thing, not only the
  nearest.**
- Went wrong at first: earth painted in slices showed its joins, since each slice measured from its own top. **Measure shade
  and lines from the path above.**
- Went wrong at first: a rope bridge 10 px off the roof beside it was fine going east and a fall going west. **Walk every
  high road both ways.**
- Went wrong at first: far mountains ended in hard edges where the mist should take them. **Let each far shape fade out by
  itself, wider than its foot.**

**Tanuki Tea Terraces (2026-12-16).** One pot, everybody drinks: a mountain laid out as a tea set, inside a painted cup.
- Worked: one line from top to bottom (spout, fall, glass, plank). **Tie the top of a tall map to its bottom, then let the
  player jump down it.**
- Worked: judges with score cards. **A stunt needs somebody watching it.**
- Worked: the painted tea on the hills running slowly. **When a screen is quiet, move something already painted there before
  adding another thing.**
- Went wrong at first: hills as wide as their ledges filled the screen and hid the painted sky. **If the sky is the idea,
  narrow the ground so it shows.**
- Went wrong at first: two lines of ants passing each other read as dirt. **Small things need space round each one.**
- Went wrong at first: the dive scored nothing on a fast screen, which draws each moment twice. **Never read "hasn't moved
  since the last drawing" as "has stopped".**

**Crystal Cave (2026-12-16).** He's plumbed in the sun: light as water, with a plug you can pull.
- Worked: one button that changes the whole map, put on the way up everybody wants. **Make the big event the shortcut, so
  nobody misses it.**
- Worked: a second look painted under the first (glowing edges, fossils, signs, a sleeper). **If the light can go out, the
  dark has to be worth seeing.**
- Worked: sunlight running along the stripes of the rock. **The ground is a third of the screen: let it move too.**
- Went wrong at first: crystals ended in mid-air after a ledge moved. **When you move a ledge, look at what it was hiding.**
- Went wrong at first: a round piece of turf at the edge of the hole looked like a lily pad. **What grows on an edge has to
  follow the edge.**
- Went wrong at first: stretches of rock shaded from their own tops met in a line (again: see Fox Shrine Path). **Shade every
  stretch from one height, and put its points on the world's own grid.**
- Went wrong at first: party members went round in circles where a ledge pokes a few px past the one above. **Try every way
  between any two floors, not a dozen at random: it takes seconds.**

**One game look, first done on Pastel Harbor (2026-12-16).** The player: "to much ugly dark outlines, i want all to feel
from the same game not a cheap asset flip"; "unique font matching its own area".
- Worked: every outline the deeper shade of its own thing (`OWN` in bossart/kit.js), thin, none far away. **The hero has the
  strongest line on the screen; nothing else competes.**
- Worked: cutting before drawing (half the windows, masts, plants, drips, all the barnacles). **If a thing repeats along a
  wall, take most of them away.**
- Worked: letters of the harbor's own (render/nibletters.js: a sign-painter's brush with blunt feet). **Each area gets its
  own hand, drawn for it.**
- Worked: one swell going under the town every nine seconds; flags, pots, nets and lanterns answer it in turn, overshoot
  and come to rest (`passed`, `settle` in render/livekit.js). **One cause, many answers, then quiet.**
- Went wrong at first: the fountain, twice (thin jets looked like legs, a sheet with an edge like a glass bell). **Water is
  thick where it leaves and breaks up where it lands, with no line round it.**
- Went wrong at first: posts half one colour and half another looked striped and cheap. **One colour a post.**
- **Look at the background alone** (the player, 2026-12-16: "did you also check background?"): one big picture with nothing
  in front of it. Streak clouds, flat hulls, trees as rows of circles and smoke as rows of bubbles all hide behind a street.
- Went wrong at first: small and moving props drawn as clip-art (a serpent with a round eye, blob wings, a stick dancer, a
  simple portrait). The player on that portrait: "This is the thing i hate the most, ugly simple portraits that match
  nothing in the game, and look like no game character". **Never make up a little person. Anybody in a picture, a window, a
  doorway or the distance is one of the game's own, drawn by the game (`drawHero` with a real look and real clothes), or
  there is nobody: an empty hammock, a spyglass, a boat hook tells the same joke.** No loose eyes or hands either.
- Worked: putting every small prop big on one sheet, side by side. **Whatever looks like an icon there is redrawn with a
  real shape, one light from the upper left, its own shading.**

**All the finished maps, looked over again (2026-12-17).**
- Went wrong: some door signs sat across their own gate or behind a roof. **Stand at every door and read its sign in the
  game;** `labelAt` on a door (or `homesSigned` for the player's home) says how high it hangs.
- Went wrong: honeycomb, sunflower seeds, polka dots, rivets in rings, hammered dents. Each is right for the thing, and each
  is a crowd of little holes, which is hard to look at. **Draw the stuff smooth: honey for comb, one soft heart for a
  sunflower, stripes for dots, ribs for holes in a wheel. A hole that tells the story stays, one, well apart.**
