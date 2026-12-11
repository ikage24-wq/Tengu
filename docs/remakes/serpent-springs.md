# Serpent Springs remake (2026-12-07)

The next old map in game order after the Crystal Cave: the hot springs east of the cave, Lv 33-38, on the way up to
Frozen Peak. The Crystal Cave is the model for the process. Every rule of "The map remake recipe" (CLAUDE.md) is a line
in the checklist at the bottom, ticked before anything is shown. Remade from scratch: kept are only its level band, its
neighbours and doors, its monsters, the queen who roams it, and every quest and story line that names the place.

## What the game needs from it (keep all of it working)

- **Level band:** 33-38. Lamia Lv 33, Steam Capybara Lv 35, Lilith's rematch Lv 38. Gathering and fishing tier 3.
- **Doors (four):**
  - `west` to the Crystal Cave (its `springs` tunnel, which leaves Mirror Two's ledge at 2540, 1080). The warm air in
    that tunnel is Tora's draught, so this end is where it comes from: steam drawn into the tunnel's mouth.
  - `east` to Frozen Peak (its `west`, on the Peak's windswept Summit): the way out is up, at the top of the map.
  - `volcano` to the Sugar Trail (its `west`), the road to the Candy Volcano dungeon ("a mountain of sugar behind
    Serpent Springs"). Chef Praline stands on the Trail, not here.
  - `grotto` to Lilith's Rose Grotto (her trial, `TRIALS.grotto`), a `mouth` door **behind the waterfall**. Shut until
    `story_5_3` (`STORY_LOCKS['springs.grotto']`: "Roses grow thick behind the waterfall."). The story says "behind the
    waterfall" five times, so there must be one waterfall that is plainly THE waterfall, with roses behind it.
- **Monsters:**
  - Lamia (`lamia`, serpent-tailed dancers in gold and veils): they guard the hot pools, lounge in them "like they own
    the place", nap (`habitats.lamia.naps`, a home spot), and are "very grumpy without their bath".
  - Steam Capybara (`shade`, flies): floats in its own bath-cloud of steam, a towel and a yuzu on its head; plays
    (`habitats.shade.play`). Its drop is the Mist Veil.
  - Lilith, the queen's rematch: a hand-placed field boss (`respawn: 600`), 62 wide and 120 tall, so she needs a long
    open floor of her own.
  - Spawned by the field rule (`spawnRule`) in the remake, never a hand list; about 24 monsters today (8 spots of 3).
- **Quests and story that name the place or a spot in it:**
  - Chapter 8, "Steam and Roses": `story_5_1` Cold Springs (visit the map, calm 20 Lamia; "the springs are going
    c-cold", "the warmth is being TAKEN"); Bonbon saw "the springs' warmth running downhill, rose-pink, into a grotto
    behind the waterfall"; `story_5_3` The Rose Grotto; after it "the springs are steaming again". So the map has a
    story state: the warmth leaking away rose-pink toward the waterfall until `story_5_3` is done, full steam after.
  - Marlo's dream (`marlo_key`, `marlo_spa`, scene `spa_done`): Grandma's wooden bathhouse at Serpent Springs, lost to
    the Lamia ("they don't pay rent, I've asked"); after Spa Day "the old key turns, and Grandma's bathhouse opens its
    doors": steam, towels, new scale tiles, a gift shop, "double for the view". So the bathhouse is here, shut before
    `marlo_spa` is done and open after. (The old map drew it always the same.)
  - Chef Praline's `praline_eggs` (eggs poached in the hot pools, the Lamias hiss at her egg basket) and
    `praline_sieve` (Mist Veils off the capybaras' clouds); Yuzu's `yuzu_maps` wants Lamia Scales ("shine like
    the moon").
  - Tora's scenes: "a warm draught sneaking east toward Serpent Springs"; "whatever's slurping the island's warmth is
    still out past Serpent Springs".
  - Vex's retired trial and her scene call the bottom of the map "the Hot Spring Pools": keep that zone name.
- **Fishing:** one spot (`SPOTS.springs`), "the serpent's hot spring", tier 3: Onsen Goby, Hot-spring fish, Ember Eel,
  Snapper, and on rainy days the legendary Jade Serpentfish ("a jade serpent swims up out of the deep hot water"). A
  quiet hot pool the Lamias never come into, fished from a bank or jetty.
- **Gathering today:** lotus fibre x2 ("the lotus by the springs"), steam ginger x2, wood x1, ore x1.
- **The rest:** no NPCs stand here; its souring spirit; lamps; the song "Serpent Bounce"; forest ambience and the
  waterfall heard from where it is; the world map's teal steaming-pools mark; region `grove`.
- **The world's facts:** no wind on the island since festival night, so steam rises straight up and nothing sways by
  itself.

## The designs (three ideas on one sheet, the player picks one)

Concept page: tools/zz-springs-concepts.html (`?save=1` writes tv/studio/concept/serpent-springs-concepts.png).

Every idea keeps the same needs: the Crystal Cave's tunnel low in the west with the steam drawn into it, THE waterfall
with the Rose Grotto behind it, the Frozen Peak road high in the east on a snowy ledge, the Candy Volcano road on a
pink ledge part-way up, Grandma's bathhouse with Marlo's rent notes, one quiet hot pool to fish in, and the lotus,
ginger, bamboo and ore spots. Lamias and capybaras at their true size.

- **A · Grandpa's Still In** (2600 x 2100, an S-curve up a terraced mountain). The Great Jade Serpent got into the bath
  300 years ago and still says "five more minutes". His coils are the map: his belly down the west cliff is the
  ladder, his humps out of every pool are the bridges, his back is a slide between two terraces, and you step off his
  sleeping head (towel and yuzu on it) onto the Peak road. Landmark: Grandpa himself, seen from every screen. Joke: the
  ticket post ("NOW BATHING: No. 1, in since 300 years ago"), the queue of Lamias with towels and tickets, the protest
  sign, the foot bath ("feet only. sorry, Lamias"). Heart: the top bath beside his face. Cost: the biggest build; his
  head is a live puppet (creature rule) and his coils breathe.
- **B · No Rent** (2140 x 2300, a narrow tower beside the falls). Grandma's bathhouse IS the map, five bath floors
  tall. The Lamias moved in and do not pay rent; Marlo has asked. Landmark: the tower with the jade serpent standpipe
  winding up its side (Grandma's plumbing) and the Grand Bath on the roof. Joke: every tub OCCUPIED, the pile of
  Marlo's notices at the front door with the Lamias' answer "no ♥", "STAFF ONLY (we are the staff now)". Heart: the
  rooftop Grand Bath, then the plank bridge behind the falls to the cliff and the Peak road. Cost: mostly indoors, so
  the springs themselves are seen less; it leans hard on Marlo's quest.
- **C · Both Kinds** (2800 x 1800, mushroom stacks standing in a hot lake). SERPENT SPRINGS (both kinds): Grandma's
  patent bath lifts are jade serpents coiled like springs, so you bounce from pool to pool up the stacks. Landmark: the
  Great Coil on its islet, which flings you to the high stacks. Joke: the Lamias nap coiled beside the lifts under
  signs reading NOT A SPRING, and the gate has "(both kinds)" added in fresh paint. Heart: the high baths on the two
  tall stacks. Cost: the bounce is a movement gimmick of its own (the cave and the tea terraces already have lifts),
  and it is the widest and least tall of the three.

**My pick: A.** It explains the place's name, the steam, and why the Lamias are grumpy without their bath, all in one
picture; the landmark is in view from every screen; and the route (up his coils, off his head) is the joke itself.
Whichever wins, Marlo's notice pile and the "no ♥" from B can go on Grandma's bathhouse door.

**The player's pick:** B, "No Rent" (2026-12-07).

## What was built: "No Rent" (2026-12-07)

A new map from scratch, 2400 x 2120, tall, four zones by height. Everything stands where the map data says
(render/serpentsprings/layout.js reads it; tests/serpentsprings.test.js holds it together).

- **The yard (Hot Spring Pools, the bottom).** In from the Crystal Cave through a tunnel in a lavender bluff, the
  springs' steam drawn into its mouth (Tora's draught). A bamboo clump, a stone lantern, then Grandma's bathhouse.
  East of it the quiet hot pool with the fishing jetty, a rill running into it from the pan under THE waterfall, and
  behind the falls the rose arch: Lilith's Rose Grotto, thick with thorny roses until the story opens it.
- **The bathhouse (Bath Floors), the landmark.** A cypress and paper tower of four rooms under blue-tiled eaves, the
  jade serpent standpipe (Grandma's plumbing, a carved serpent) winding up its west wall. The joke is in every room:
  - the hall: the front door under the pile of Marlo's rent notices, the Lamias' answer pinned on top ("no ♥"); the
    front desk and its bell ("ring for service", it rings itself); Grandma's price board, amended by the Lamias; the
    gift shop, shuttered;
  - the small baths: No. 1 and No. 2 behind their screens, both OCCUPIED, steam and soap bubbles over the top; the
    washing line of veils between them; the clothes basket (bangles, veils, one pair of slippers: whose?); the
    bucket stack;
  - the games room: the shoe cubbies (empty: Lamias have no feet), the ping-pong table (the ball plays on by
    itself), the STAFF ONLY door ("we are the staff now");
  - the sauna floor: the weighing scale (it measures length), the sauna cabin, the fruit milk cooler.
  The ladders alternate ends, so you walk every room on the way up. The leaky valve at the pipe's foot is a steam
  lift straight up the west wall to the valve balcony (Grandma's sign: STEAM. DO NOT STAND HERE).
- **The roof (The Grand Bath), the heart.** The serpent's head pours into a long cypress bath you wade through, a tray
  afloat on it, the boiler's chimney, the GRAND BATH sign ("residents only: that is us"). The view opens: Frozen Peak
  and the Candy Volcano in the east, the far springs steaming in the valley. The Lamias' home spot is the bath.
- **The bridge and the cliff.** A plank and rope bridge off the roof passes behind the falls to the east cliff: four
  ledges down it (lotus seep, steam ginger; the pink sugar-rock arch to the Candy Volcano road; Lilith's own rose
  ledge with her trellis, nobody else on it) back down to the yard.
- **The snowy top (Snowmelt Top).** Up the last ladder: snow, a brook of meltwater that turns over the tip as the
  falls, a mining rock, only capybaras, and the road up to Frozen Peak.
- **States.** Cold from "Cold Springs" until Lilith's trial is won: thin steam everywhere, the tap a sad drip, the
  stolen warmth running rose-pink along the yard to the grotto. After Marlo's Spa Day: the front door stands open,
  the gift shop is open and lit. The rose arch: shut with thorny roses, open from "The Rose Grotto".
- **Far view.** Four painted layers: the sky with Frozen Peak and the Candy Volcano (a pink ring puffs off it); the
  far valley with five far springs steaming and the cave mountain's shoulder; bamboo groves, a red bathhouse gate
  with a lantern string and a far little falls; near crags (four different shapes) and travertine terraces.
- **Life (nothing sways by itself; no wind).** Bath bubbles wander up through every room, thickest over the two
  tubs, and off the Grand Bath into the open air; they race up the steam lift, so its pull reads. Steam gathers under
  every ceiling and creeps along it; a sunbeam slants through every round window with motes of steam turning gold in
  it (day only); low mist over the wet floors. Outside: snow falls straight down through the valley's air behind
  everything built and is gone in a little hiss of steam above the hot ground (it lands when the springs go cold);
  thin vents and mist off the yard's crust and the cliff's warm ledges; threads of snowmelt run from ledge to ledge
  with a ring and a breath of steam where they land (clear of ladders, doors, lanterns, signs and the trellis); sweet
  pink motes leak from the Candy Volcano arch; every basin of the far terraces steams and runs.
- **Monsters.** By the spawn rule: Lamias in the yard and on every bath floor, capybaras among them and alone on the
  snowy top; none in the steam lift, at the rose arch, in the fishing pool or on Lilith's ledge. 2.72 a screen.
- **Not built from the concept:** the tower is four rooms and a roof, not five floors (five left the rooms too low
  to jump in); no Lamia is painted into the art (they are the live monsters: every tub is "occupied" by steam,
  bubbles and splashes, never a drawn Lamia).

## Build notes (the self-check, 2026-12-07)

- **Where it was checked.** The shared game folder would not load while this map was being checked (the core rules
  were mid-rework in another session), so every check, picture and walk ran on a private copy of the game (this map's
  files current, everything else as last committed) in a window nobody sees, the way the studio's own runner works.
  Not yet seen live in the pane.
- **Life.** The first run failed on all 19 screens (0.04 to 0.24 against Sprout's 0.28): the rooms were big, pale and
  nearly still, and white steam does not show on cream paper walls. The life pass (above) brought every screen over
  the bar: the quietest 0.286 in the last run, most 0.30 to 0.43.
- **Tips.** 35 thin ends on the first run, none now, placed or inside a piece: the roof fence (canes between a kick
  board and a cap rail), the pipe's flange on the balcony, the trellis (knobs on its hoops, a boss under the heart),
  the ping-pong net post, the rill's pan, the deck eaves' roots, the balcony's brackets (parallel, each out of a
  corbel into its own cleat), the cave bluff's and the peak arch's feet (flat under the floor line), the peak arch's
  snow banks.
- **Crop.** The far Peak and the Candy Volcano painted past their boxes: fixed. Three notes left are not real: the
  first moments' copies of three pieces (painted before the lettering fonts had loaded) are no longer on the map, so
  the probe cannot judge them; their loaded copies pass.
- **The studio's check: 65/100 (C), up from 35.** What is left is 39 plain patches of open sky (the same kind of mark Windy Canyon
  and Ember Crag were accepted with) and one note that the paper walls are about as light as the characters (73%).
- **Speed.** Repaints a frame once warm: characters 5/200, other 0/20, canvases 0/30, tints 0/120, reads 60/80.
  4.2 ms a frame in the studio at HD.
- **The walk (real keys).** Every floor on foot (yard to the snowy top in 25 s), the steam lift foot to roof, the
  Crystal Cave, Frozen Peak and Candy Volcano doors both ways, each landing by its door; the rose arch shut (stays
  put), then open and both ways.
- **States looked at.** Day, night, the bathhouse open, the springs cold, the rose arch open. Rain is the Jade
  Serpentfish's fishing weather only: nothing is drawn for it on field maps.
- **Follow-ups (not done here).** The old painter render/springart.js is unused now. `nearPool` in back.js is
  exported and unused.

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; drafts to pick from
- [x] Concept pictures with play-zoom close-ups, the hero at her true size
- [x] Roomy: groups have air; zones by purpose and height

Building (after the pick)
- [x] render/serpentsprings/layout.js reads every position from the map; a sync test
- [x] Painted once, all new HD props; every end a blunt round nose; everything planted
- [x] Every sign in a lettering style
- [x] Solid where you stand; strips overlap with the same pixels (no seams)
- [x] Alive: the life probe at Sprout's level or better on every screen
- [x] Far view: four painted layers, life in three at least, the neighbours showing (the cave's mountain, the Candy
      Volcano, Frozen Peak)
- [x] Field rule spawns; every gathering spot on its own kind of place
- [x] Every state: day and night, rain (the Jade Serpentfish's weather), the springs going cold and steaming again
      (`story_5_3`), Grandma's bathhouse shut and open (`marlo_spa`), the grotto shut and open
- [x] Lock, merge, plant, tips check; the whole map looked at tile by tile at 2x
- [x] Self-check: the runner's check, the speed check, Before & after, review.mjs; a play check with real keys: every
      floor, every door both ways

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawSpringsFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): wood on the decks, planks and jetties, stone
on the roofs and ledges, snow on the tops.

- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
