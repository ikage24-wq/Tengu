# Windy Canyon, remade from scratch (2026-12-16)

- **The idea:** the wind blew here for so long that the rock turned into wind: stone waves that never broke, stone dust devils,
  a whole stone tornado. Then the wind stopped. The player's own pick stays the joke of the place: "The windiest spot on the
  island", closed for wind.
- **West to east:** the chime gate from Petal Meadow, the shut ticket booth, the first wave with the forecast (None. Tomorrow:
  also none), Cloud Park (clouds tied to pegs with parking tickets), two dust devils, Bottled Wind (Puff, Gust, Gale), the
  Tornado with everything it ever picked up (a boat, a bath, a bed, somebody's front door), the Kids' homemade wind machine,
  the kite a Kid flies by running, then the Great Swirl: the Hollow's door at its foot, two scooped caves, the windmill and
  the road to Ember Crag on its back.
- **The high road:** up the wave's back, clouds, dust devils, in at the front door, the Tornado's turns. **The low road:**
  boat, turn, bath, turn, bed, and the bed throws you onto the top. The horn's puff (Up) lifts you over the bed. From the
  top the kite (15 s there and back) carries you to the Swirl. Ladders at the wave and up the Swirl. All of it works back.
- **Letters:** leaning, blown to one side, with streaks.
- **States:** no wind until the finale (`hero.wind`), then everything blows, the clouds leave their bays and the mill turns.
  Rumbles at night until Mother Alder is calm (`hero.alderCalm`).
- **What must stay:** floors above y 420 (the lookout quests, Kestrel's shot), Kids low and Meerkats high, five gathering
  spots with the night seam, the spirit, three doors.
- **Files:** `src/render/stonewind/` (`flow` in paint.js paints any body of rock: every bed runs along between its two edges),
  `src/data/maps/canyon.js`, `tests/stonewind.test.js`. The old `src/render/windycanyon/` is gone; its line helper is
  `src/render/curve.js`.
- **Companions:** `world/nav.js` now only lets go of rising air where they can still reach the ledge before falling past it.
- **The map check's leftovers, looked at:** "plain patches" are open sky between parked clouds; "thin points" are the
  curls' own tips, chair legs, an oar; the gate's view is cut by its frame on purpose.
