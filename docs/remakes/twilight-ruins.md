# Twilight Ruins remake (2026-12-16)

The second remake (the first, 2026-12-06, is in the git history). Art in `src/render/duskbell/`, the map in
`src/data/maps/ruins.js`, its test `tests/duskbell.test.js`.

**The idea: the moon moths still ring the dusk bell, and for as long as its note lasts the castle remembers it was one.**
The war ended twenty years ago and nobody told them. Every 26 seconds, or whenever you climb the bell's own rope, a ring of
moonlight goes out along the walls. Where it passes, fallen stones get up and fly home, missing towers stand there in light,
the empty armour comes to attention, the dry fountain runs, the signs' letters fill with light, the Moon Maiden gets her head
back and a light comes on behind her veil. Eight seconds later it all sits down again. Warm peach stone under a sunset that won't end, taken
back by ivy and red creeper. The words are chiselled in broken stone slabs.

## Where things are, west to east

- The gatehouse: the door to Moonleaf Grove, HALT! WHO GOES THERE?, Brann's nine marks and the claw marks. Its roof is where
  Brann's quest sends you.
- The broken wall, and the one stone that's lost: it goes up and down the gap looking for its place, and you ride it.
- The belfry. Its rope is a way up, and it rings the bell.
- The outer yard: the fountain, and the rota, ON WATCH: so many NIGHTS (one more every game day).
- The temple: the great censer, the wisp-light you ride up through the broken dome with Nim's lost candles, the Caped Candle on
  the Temple Roof till `nim_cape` is done, the Gargoyle Kids' nest (OURS!).
- The pit where the courtyard fell in, three stones over it, and below it the Moon Maiden in the last of the sun.
- The keep with its front off: dinner still hot, the captain's chair, the armoury. The door to the Fox Shrine is on its roof.
- The crypt: tombs made up as beds, LIGHTS OUT AT DAWN, the letterbox for HOME, the door to the Tea Terraces. The guard's
  lanterns still walk their rounds along its wall with nobody under them, and hang straight and burn blue when the bell goes.

At night the moon the castle was built to watch comes up over the walls.

## Checked

Every ledge walked with real keys, both roads both ways, every climb, the ride up the light, the stones over the pit; Brann's
scene on the gatehouse played; the candle there and gone; day, night, every close-up looked at. Companions can reach every
ledge. Not played: Nim's and Brann's quests from start to end (their tests pass).

## The art pass (2026-12-16)

The player approved Pastel Harbor's look and asked for it on every finished map ("i want all to feel from the same game").
Layout, ideas, words and ledges are as they were; everything in `render/duskbell/` was drawn again:

- **Edges** in each thing's own deeper colour (`OWN`); no navy ink anywhere. Stone is cream to peach, worn round at the
  corners, its courses showing only in patches; no cracks, pits or ringed beam ends.
- **Ivy** (`growth` in paint.js): a soft heap with real leaves at its rim along the tops; up a wall, leaf laid over leaf.
  Grass tapers to a point. What hangs from a heap goes in behind it.
- **The ground**: soft earth under laid paving, a filled-in doorway here and there, hardly a stone in it.
- **The crypt** is a soft plum instead of near black: niches with candles or somebody's bedtime reading, the guard's blue
  between them. Nobody made up: the marching shadows are lanterns walking by themselves.
- **The Moon Maiden** wears a carved veil, so no face had to be invented; her robe is a shade deeper than the head she holds.
- **The armour's visor** slides round after you; the helmet itself is never turned over like a page. The letterbox has one
  letter sticking out of it (two looked like eyes).
- **No rows of dark holes**: fewer, wider spaced moons on the cornice, solid stone behind the ringing floor's corbels, a moon
  without craters.
- **The far view** is new: a sunset from blue to peach, heaped cloud, lilac hills with woods behind their rises, the rest of
  the castle in soft stumps, walls let go to ivy. Its own night side. Light look `lastlight` is lighter.
