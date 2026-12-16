# Ember Crag, remade from scratch (2026-12-16)

- **The idea:** the First Smith was as big as a hill. She left her tools lying about, and the warriors moved in.
- **West to east:** her horseshoe (the gate to Windy Canyon); the Training Yard (dummies on springs, a pincushion for a weapon
  rack, a shield you bounce on); her horned helmet, the Warrior Hall; her gauntlet, Rowan's house, still holding a file with
  his washing under it; her anvil, the Arena Plateau, her tongs over the ring holding a bar that never went cold; Hearth
  Square under the Crag Blade (the player's pick, a display only), with her ladle for a hearth, a belt buckle for the Party
  Board, a thimble house and a nut for a stove; Tora's Forge with her hammer gone through the roof; the crucible rail; the
  Great Forge, a cast-iron dragon of a stove, asleep; a tankard somebody has a bath in; her calipers (the gate to Moonlit Ridge).
- **The high road:** shield, horn, dome, horn, fist, file, tongs, the hot bar, the chain, the blade's guard and pommel, down
  the hammer's handle, its face, one parked crucible and one running (14 s there and back), the dragon's back, her tail.
  Jumping on her bellows flares the fire and throws you to the tail. All of it works back; five ladders get you up part way.
- **Letters:** hot iron, beaten into shape, on dark plates. They stay bright at night.
- **States:** asleep with a low fire until Tora's cores (`hero.coresLit`), then one eye open; awake with her wing beating once
  the wind is back (`hero.wind`). Hearthguard hangs on the helmet's nose once Brann has it (`hero.shieldHung`).
- **What must stay:** Brann by the Hall, Posy by the board, Tora by her forge, Rowan's door; Tora's bellows scenes at the pump
  and the dragon's mouth; the stove, bench and capsule machine; no monsters; nobody stands in the dragon's mouth.
- **Files:** `src/render/hotiron/`, `src/data/maps/crag.js`, `tests/hotiron.test.js`. The old `src/render/embercrag/` is gone.
- **The map check's leftovers, looked at:** "plain patches" are evening sky; "thin points" are the horn's tip, a rail post and
  notes on the board; "cut off" props are cut at the floor on purpose.

## The art pass (2026-12-16, after Pastel Harbor was approved as the model)

Same places, same ideas, everything drawn again.
- **The far view:** a warm evening. Her crags stand far off, one of them the anvil; in the heather valley stand three
  giant things people moved into: a kettle, a pot with a wood grown in it, a flat iron, with villages round their feet and
  one thin warm stream. The bucket line, pans, jug, grater and trip hammer are gone: too much at once. Lit windows on a
  giant thing are never a row over a door (it looks like a face).
- **Its own light** (`look.light: 'emberglow'`), used by this map only.
- **Its letters** (`forged` in paint.js): each stroke hammered out of hot bar, thin in the waist and beaten wide at both
  ends, glowing on a plum plate in a brass rim; cut into the metal where a thing carries its own name.
- **Soft edges, not ink:** each thing's outline is its own deeper colour.
- **The dragon is enamel now**, teal with brass bands, so it is the one thing of that colour on the street.
- **No dents, no dimples:** the hammered marks came in crowds and looked like holes. Metal is told by its light instead.
- **Nobody behind the helmet's eyes:** only firelight.
- The street (`bed`) is marked `plant = false`: the planting step took the anvil's flat face for a thing stood on the
  ground and cut a stretch of it away.
