# Twilight Ruins remake (2026-12-16)

The second remake (the first, 2026-12-06, is in the git history). Art in `src/render/duskbell/`, the map in
`src/data/maps/ruins.js`, its test `tests/duskbell.test.js`.

**The idea: the moon moths still ring the dusk bell, and for as long as its note lasts the castle remembers it was one.**
The war ended twenty years ago and nobody told them. Every 26 seconds, or whenever you climb the bell's own rope, a ring of
moonlight goes out along the walls. Where it passes, fallen stones get up and fly home, missing towers stand there in light,
the empty armour comes to attention, the dry fountain runs, the signs' letters fill with light, the temple's fallen moon gets
its pieces back and goes up into the light. Eight seconds later it all sits down again. Warm peach stone under a sunset that won't end, taken
back by ivy and red creeper. The words are chiselled in broken stone slabs.

## Where things are, west to east

- The gatehouse: the door to Moonleaf Grove, HALT! WHO GOES THERE?, Brann's nine marks and the claw marks. Its roof is where
  Brann's quest sends you.
- The broken wall, and the one stone that's lost: it goes up and down the gap looking for its place, and you ride it.
- The belfry. Its rope is a way up, and it rings the bell.
- The outer yard: the fountain, and the rota, ON WATCH: so many NIGHTS (one more every game day).
- The temple: the great censer, the wisp-light you ride up through the broken dome with Nim's lost candles, the Caped Candle on
  the Temple Roof till `nim_cape` is done, the Gargoyle Kids' nest (OURS!).
- The pit where the courtyard fell in, three stones over it, and below it the temple's moon in the last of the sun.
- The keep with its front off: dinner still hot, the captain's chair, the armoury. The door to the Fox Shrine is on its roof.
- The crypt: tombs made up as beds, LIGHTS OUT AT DAWN, the letterbox for HOME, the door to the Tea Terraces. The guard's
  shadows still march their rounds along its wall; they can't cross the sun, and stand up straight when the bell goes.

At night the moon the castle was built to watch comes up over the walls.

## Checked

Every ledge walked with real keys, both roads both ways, every climb, the ride up the light, the stones over the pit; Brann's
scene on the gatehouse played; the candle there and gone; day, night, every close-up looked at. Companions can reach every
ledge. Not played: Nim's and Brann's quests from start to end (their tests pass).

## The art pass (2026-12-16)

The player: "to much ugly dark outlines", "ugly simple portraits that match nothing in the game", "clutterd".
- Every line is the deeper shade of its own colour (kit.js OWN), thin. `INK` is a warm plum for small strokes, `NIGHT` the
  darkest dark inside rooms and eyes.
- Gone: the shadow patrol in the crypt, the captain's portrait (a painting of the whole castle hangs there), the stone
  statue with a simple face, the arrows, spoons and coins in the soil, half the ivy, most of the shields and helmets.
- New: the temple's moon. It lies three pieces short in its brass crescent; the bell sends the pieces home, it rises, the
  month goes once over its face, and it comes down again.
- The bell's note gives everything hanging one push as it passes (`push` in index.js): lamps, drapes, ivy, the rota.
- Walls: the courses show in patches and are lost between them. A wall is a calm shape first and stones second.
- The low sun throws two boughs' shadows on every sunlit wall, stirring with the trees (`theShade`); the niche candles are lit.
- The far view: cypresses on the hills and round the towers, trees rooted behind the outer wall, coursed stone, arches with sills.
