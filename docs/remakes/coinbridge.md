# Coinbridge, remade from scratch (2026-12-16)

- **The idea:** one enormous bridge, never finished, because nobody could agree what the other half should cost. The town
  moved in while they argued. The other half stands across the gorge with one lamp on.
- **West to east:** the road gate (SPROUT VILLAGE), the wishing well, the Toll Gate with its crossed-out slate, the Auction
  House (a sale every few seconds, the gavel on its roof), Market Row's three leaning shops (cheese, hats, and yours),
  Penny's Trade Hall (a till: the takings ride in on cups), the Great Scales, the Gilded Kettle (the inn is a kettle), the
  stove, the workshop with the coin press, the Adventurers' Guild with its four ranks turning, the tower never built, the
  ragged end, and a barge of mattresses underneath. Under the two great arches: the capsule machine and the Night Market.
- **The high road:** an awning throws you onto the hats' roof, over the till to the gallery and the scales' tower, where a
  long wire runs back to the Toll Gate. The west pan takes you down under the arches, the east pan up to the tea cup; jump
  onto the kettle's lid, the bun shelf, the workshop roof, the plank way, the guild. A ladder at the guild starts it from
  the other end.
- **Letters:** each letter struck into its own coin.
- **New for every map:** ledges that go up and down (`lift` in world/physics.js); `render/livekit.js`, the shared plumbing
  for things that notice you, the wind, flags and steam; `tools/studio/core/reach.js`, one count of every move you have, used
  by the studio and the tests.
- **Files:** `src/render/coinbridge/` (index, bridge, market, scales, east, back, paint, layout), `src/data/maps/coinbridge.js`,
  `tests/coinbridge.test.js`. `src/render/coinbridge.js` now only holds the inn's room.
