# Windy Canyon remake (2026-12-06)

The earliest old map left in game order: the branch off Petal Meadow's top, Lv 9-12 (Chapter 3), the road up to
Ember Crag and down into Rootwood Hollow. Every rule of "The map remake recipe" (CLAUDE.md) is a line in the
checklist at the bottom, ticked before anything is shown.

## What the game needs from it (keep all of it working)

- **Doors:**
  - `south` to Petal Meadow (its top door `north`, the wind chimes), on the canyon floor at the west end;
  - `north` to Ember Crag (its `south`), up top at the east end: the road to the warriors' town;
  - `hollow` to the Hollow Gate (its `south`), at the floor of the east end: the way down to Rootwood Hollow
    (Chapter 3 goes through it).
- **Its monsters:**
  - Rockhound Kids, Lv 9 (felt hoods, headbutt, yodel, buck) on the floor and the low shelves (habitat: naps, a home);
  - Manticore Cubs, Lv 12 (heart-tipped stinger) up the shelves and on the top (habitat: naps).
  - Spawned by the field rule (`spawnRule`) instead of today's hand-placed list, at least today's per screen.
- **Gathering spots:** copper, a gem seam, prickly pear, a high gem seam, the night seam (5, each on its own place).
- **Quests:**
  - canyon_eggs (15 Rockhound Kids), canyon_stingers (12 stingers);
  - canyon_lookout, kestrel_canyon, vex_shadows: "visit the top of Windy Canyon" (above y 420-430): the top must be
    a real place you climb to, with a view;
  - story_2_1 (visit, then Bramble at the Hollow Gate), story_root (15 Manticore Cubs "off the canyon road").
- **The rest:** the rumbles at night (Gnarlroot tossing in his sleep: pebbles hop, sand trickles, the sound),
  the spirit's spot, the hawks, lamps only where something gives light.
- **The wind (the big story fact):** the whole island's wind stopped on festival night and only comes back in the
  finale ("The Wind Returns", Lv 50). Today's canyon ignores that: its pennants snap and the windmill turns. So the
  canyon's two lifts (the updraft beside the arch, the puff on the east spire) need a source that isn't the wind.
- **Story states:** before the finale, Windy Canyon has no wind (the joke of the map); after it, the wind is back.
  Chapter 3's rumbles stop once Mother Alder is calmed (story_2_2).

## The design

- **What it's for:** the first real climb of the game. A Lv 9-12 field between the Harbor's meadows and the
  warriors' crag, with the dungeon door at its foot. It should feel like going up into the high country: the
  floor is a dry riverbed, the top is a windy-in-name-only ridge with a view over the whole island.
- **Width:** 2200 now (symmetrical: a wall, a spire, the arch, a spire, a wall, the same shelves mirrored, the
  same bridges four times). About 3000, so each district gets its own shape and air.
- **Height:** kept tall, three levels (riverbed, shelves, the top), but no longer mirrored: the climb rises from
  west to east, ending high at the Ember Crag road.

## Drafts (the player picks)

- **A: The Windiest Spot on the Island (closed for wind).**
  - The canyon was a famous tourist sight, the island's windiest spot. The wind has stopped and the attraction is
    dying: a giant banner across the Great Arch, "WINDIEST SPOT ON THE ISLAND!", hangs limp; a souvenir stall sells
    "GENUINE CANYON WIND (bottled before it stopped)" in corked jars.
  - The joke: the Rockhound Kids keep the show going by hand. Under the arch they pump a giant pair of bellows in
    shifts so visitors still get blown up the canyon (that is the updraft you ride); a kid on a pedal bike turns the
    windmill's sails; a sign "WIND TODAY: NONE. WIND TOMORROW: ALSO NONE".
  - Rockhound Kids live in the riverbed by the bellows; Manticore Cubs nap on the top in the windsocks.
  - After the finale: real wind, the banner snapping, the bellows crew off duty sunbathing, the jars fizzing open.
- **B: Echo Point.**
  - No wind means the canyon is perfectly silent, so it has become the island's best echo. The Rockhound Kids (who
    really do yodel: it is one of their moves) hold yodelling practice here.
  - The landmark: a giant alphorn carved out of the canyon wall, curling up the cliff from the riverbed to a bell
    at the top. Yodel into the mouthpiece and the blast carries you up beside it (the updraft).
  - The joke: a sign "ECHO POINT. Echo point. echo point."; a yodel scoreboard; a little "QUIET PLEASE" sign
    the kids ignore. At night Gnarlroot's rumbles answer back from under the rock.
  - After the finale: the wind blows through the horn and it plays by itself.
- **C: The Kite Post.**
  - Mail up to Ember Crag used to go by kite on the canyon wind. With no wind the Kite Post is stranded: kites
    hang tangled on the spires, sacks of letters pile up at the counter.
  - The landmark: the Kite Post's tower on the Great Arch, its kite lines running down to the riverbed, a giant
    hand-cranked fan at the bottom (a Rockhound in a hamster wheel turns it) blowing the letters up: that is the
    updraft you ride.
  - The joke: "AIR MAIL (currently: STAIR MAIL)"; a kid climbing the ladders with a sack; "Delivery estimate:
    when the wind comes back".
  - After the finale: kites fly again, every stuck letter takes off at once.

## The pick (2026-12-06): A, The Windiest Spot on the Island (closed for wind)

What was built (render/windycanyon/, every position read from the map):
- **The climb, west to east:** the meadow's wind-chime gate on the riverbed; the wind forecast board ("TODAY: NONE",
  "TOMORROW: also none", its NONE card swinging); a flat-topped butte with a ladder and a rope bridge to a ledge on the
  hoodoo spire (a limp windsock on its cap); a bridge onto the Great Arch, its banner "WINDIEST SPOT ON THE ISLAND!"
  sagging across the face; under the arch the souvenir stall ("GENUINE CANYON WIND (bottled before it stopped)",
  four jars, a chalkboard price list, a lantern); the Kids' homemade bellows, two Rockhound Kids headbutting its
  handles in turns, each squeeze puffing the lift up beside the arch to the east bridge; a ledge and two ladders up the
  east buttes; the cave down to Rootwood Hollow at the foot; on the very top (y 400) a boarded windmill, a Kid walking
  its wheel to turn the sails, and the road sign to Ember Crag.
- **The rock:** banded sandstone, each hard band standing a little proud of the softer beds (a stepped outline), the
  beds in alternating tones, long joints, varnish streaks, hollows. The shelves grow out of the exact edge the rock
  draws (no seam).
- **Life with no wind:** heat shimmer rising upright off the sand, the rock tops and the faces; a mirage haze over the
  far mesas; sand trickling off the bands; sun glints in the sand; the clouds dozing where they sit, breathing; the
  hawk; the forge smoke rising dead straight; the Kids pumping; the walker; the jars rattling; the card swinging.
- **States:** night (lantern and cave glow, stars, the rumbles until Mother Alder is calmed); the wind back after the
  finale (banner taut, windsock flying, sails turning by themselves, clouds and tumbleweed drifting, smoke leaning,
  sand blowing, the stall selling "FRESH CANYON WIND (now free, outside)", the forecast "WINDY!").
- **Monsters:** 14 spawn points by the field rule, three monsters each (about 42; the old canyon had 57 on far more
  ledges): 7 points on the riverbed (the rule's new `ground` cap: left alone it put 13 there and the first film showed a
  herd of Kids every 70 px), the Kids about as far apart as on the old canyon's floor; Manticore Cubs up on the rock;
  the top itself is kept clear (you arrive there from Ember Crag).

## The checklist (every line ticked before showing)

Design and drafts
- [x] What it's for, one landmark with its own joke, one clear heart; three drafts to pick from
- [x] Roomy: groups have air; districts by purpose, not props spaced evenly along a line
- [x] Concept pictures (self-check caught and fixed: signs missing their first line, shelves that read as loose
      planks, air puffs that looked like lightning, the bellows reading as a boat, the alphorn hanging in the air
      beside its pillar (now strapped up the pillar's face, its bell on the cap), the scoreboard on short posts in
      the air, kites flying with no wind (now flopped on the tops), a kite in the air off the east wall, the lifts
      blowing into the arch's underside (moved beside it), the forecast sign behind a shelf, a cactus through a
      kid): everything grounded, no floating, no seams, lettering not plain, at the softer standard

Building (after the pick)
- [x] render/windycanyon/layout.js reads every position from the map; added to PAINTED_LAYOUTS; tests/windycanyon.test.js
- [x] Painted once, the softer standard: thin own-tone outlines, no blob rows, clusters with room; all new HD props
- [x] Every sign in a lettering style; the ore spots are mining rocks with nothing painted under them
- [x] Solid where you stand; joints where the ground changes kind painted over
- [x] Alive: every thing has `life`; the landmark's joke acted out; the life probe at least 0.5 on every screen
- [x] Far view: at least four painted layers, life in three, the neighbours showing (the meadow, the crag)
- [x] Spawns by the field rule (tests/habits.test.js); each gathering spot on its own place (tests/gathering-fit)
- [x] Every state: day and night, no wind and wind back, rumbles before Mother Alder and quiet after
- [x] Lock, merge, plant, tips check (nothing left on the placed pieces); every prop looked at close at 2x, the whole
      map at 1x, day, night and the wind back
- [x] Self-check: studio status, the runner's check (its far-view "plain patch" flags are the open sky, as on the
      Glade), Before & after, review.mjs; a play check with real keys: every ladder, the bellows lift, the bridges, all
      three doors

## Gaps pass (2026-12-12): front layer, footsteps, Before & after

In front of everyone: drawWindyFront (already there).

Underfoot (data/maps.js `underfoot`, read by audio/listen.js groundOf): sand on the floor, stone on the buttes,
spires, arches and shelves, wood on the bridges.

- [x] A front layer in front of the hero: found in the code
- [x] Footsteps sound like what is underfoot, ledge by ledge (tests/footsteps.test.js walks every ledge and the floor)
