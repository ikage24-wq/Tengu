// Where everything in painted Pastel Harbor stands, read from its map (data/maps.js harbor, and any layout edited in
// Tengu Studio laid over it), like Clover Hills' (render/cloverhills/layout.js). Nothing here is a position of its own:
// the canal houses, the fish stall, the clock tower, the Harbor Office, the fountain, the chained bench, Posy's board,
// the bay and its boardwalk, the galleon, the Moth Hall, Marlowe's house, the warehouse, the net rack, Bobbin's berth
// and the lighthouse are the map's `scenery`; the galleon's decks, the warehouse's gallery and roof and the fishing
// jetty are its platforms (by `art`); the gangway and the mast line are its ropes; the lamps are its lamps; the gates
// and the pier arch are its doors (their `art`); the stove, bench and capsule machine are the map's own places.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering and fishing spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (index.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.stove, map.bench, map.gacha, map.npcs]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => [p.x, p.x + p.w, p.y]);
  const bay = one('bay');
  const portal = (id) => map.portals.find((p) => p.id === id);
  const npcX = (id) => map.npcs.find((n) => n.id === id)?.x;
  const nodes = map.nodes ?? [];
  return {
    GY, WIDTH: map.width, H: map.height,
    HOUSES: of('house').map((h) => ({ x: h.x, w: h.w ?? 110, h: h.h ?? 230, c: h.c ?? 'pink', gable: h.gable ?? 'step', seed: h.seed ?? h.x })),
    BAY: bay ? { x0: bay.x0, x1: bay.x1 } : null,
    // water seen behind the street (the bay's, and the harbour's behind the docks): what floats stands in it
    BACKWATER: [...(bay ? [{ x0: bay.x0, x1: bay.x1 }] : []), ...of('backwater').map((w) => ({ x0: w.x0, x1: w.x1 }))],
    // every place the ground changes kind gets a joint painted over it, so nothing meets in a hard cut (2026-12-02, the
    // player: "make a check so this doesn't happen, they need to merge seamlessly"): where the street meets the bay (a
    // pier-head column, the bay's side wall going back), and where the water behind the docks begins and ends (a
    // rounded stone end). side: which way the water lies from the joint (1 east, -1 west).
    JOINTS: [
      ...(bay ? [{ x: bay.x0, side: 1, kind: 'bay' }, { x: bay.x1, side: -1, kind: 'bay' }] : []),
      ...of('backwater').flatMap((w) => [{ x: w.x0, side: 1, kind: 'back' }, { x: w.x1, side: -1, kind: 'back' }]),
    ].filter((j) => j.x > 0 && j.x < map.width),
    GALLEON: one('galleon'),
    STALL: one('fishstall'),
    CLOCK: one('clock'),
    OFFICE: one('office'),
    FOUNTAIN: one('fountain'),
    BENCHES: of('chainbench').map((b) => b.x),
    BOARD: one('board'),
    MOTHHALL: one('mothhall'),
    MARLOWE: one('marlowehouse'),
    WAREHOUSE: one('warehouse'),
    NETRACK: one('netrack'),
    BERTH: one('berth'),
    LIGHTHOUSE: one('lighthouse'),
    NIGHTMARKET: one('nightmarket'),
    DECKS: [...plat('deck'), ...plat('nest')],
    GALLERY: plat('gallery'),
    FISHNOOK: one('fishnook'),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LINES: (map.ropes ?? []).filter((r) => !r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'harbor').map((l) => l.x),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    KELP: nodes.filter((n) => n.kind === 'herb').map((n) => [n.x, n.y]),
    STOVE: map.stove, BENCH: map.bench, GACHA: map.gacha,
    PEOPLE: { marlo: npcX('marlo'), rook: npcX('rook'), posy: npcX('posy'), vex: npcX('vex'), bobbin: npcX('bobbin'), marlowe: npcX('marlowe') },
    PLACES: { west: portal('west')?.x, east: portal('east')?.x, pier: portal('pier')?.x, ferry: portal('ferry')?.x, home: portal('swh_marlowe')?.x },
  };
}

export const TREE_REACH = 0;

// The ground things, for the crowding check (things pressing together, standing out over the bay's edge) and the
// life check (every thing says how it lives). Every one stands on the street (the ground), its `y`.
export function thingsOf(map) {
  const L = layoutOf(map);
  const P = L.PLACES;
  const at = (x, t) => (x == null ? [] : [{ x, y: L.GY, ...t }]);
  const s = (o, t) => (o ? at(o.x, t) : []);
  return [
    ...at(P.west, { name: 'the town gate from Clover Hills', x0: -46, x1: 46, life: 'its lanterns brighten as you come; the bunting sways' }),
    ...L.HOUSES.map((h) => ({ x: h.x, y: L.GY, name: 'a canal house', x0: -h.w / 2, x1: h.w / 2, back: true, life: 'lit windows at dusk; a curtain twitches; its flower box nods' })),
    ...s(L.STALL, { name: 'the fish stall', x0: -56, x1: 56, life: 'ice glints; the fish tags flutter; a "NOT STOLEN" tag swings' }),
    ...at(L.PEOPLE.marlo, { name: "Marlo's cart", x0: -44, x1: 44, signs: [[-34, -96, 34, -80]], life: 'its awning breathes; the bottles glint' }),
    ...L.BENCHES.map((x) => ({ x, y: L.GY, name: 'a bench chained to the street', x0: -30, x1: 30, low: true, props: [[-30, -18, 30, 0]], life: 'its chain swings a little' })),
    ...s(L.CLOCK, { name: 'the padlocked clock tower', x0: -34, x1: 34, life: 'its hands turn; the padlock swings on the clock face; a flag flies' }),
    ...s(L.OFFICE, { name: 'the Harbor Office', x0: -64, x1: 64, doors: [[-14, -54, 14, 0]], signs: [[-40, -128, 40, -110]], life: 'its weathervane fish turns; lit windows at dusk' }),
    ...s(L.FOUNTAIN, { name: 'the fountain', x0: -58, x1: 58, life: 'running water; the coin-wish glints' }),
    ...s(L.BOARD, { name: "Posy's party board", x0: -40, x1: 52, signs: [[-26, -126, 26, -112]], life: 'its balloons bob' }),
    ...(L.STOVE != null ? at(L.STOVE, { name: 'the stove', x0: -28, x1: 40, life: 'fire, the lid rattling, steam' }) : []),
    ...(L.BENCH != null ? at(L.BENCH, { name: 'the workshop', x0: -70, x1: 70, signs: [[-31, -118, 31, -105]], life: 'sparks off the anvil' }) : []),
    ...(L.GACHA != null ? at(L.GACHA, { name: 'the capsule machine', x0: -30, x1: 30, life: 'its capsules tumble in the globe' }) : []),
    ...s(L.MOTHHALL, { name: 'the Moth Hall (Vex)', x0: -76, x1: 76, doors: [[-16, -60, 16, 0]], signs: [[-44, -146, 44, -126]], life: 'moth lanterns flutter round its door; its window glows violet' }),
    ...s(L.MARLOWE, { name: "Marlowe's house", x0: -62, x1: 62, doors: [[-14, -54, 14, 0]], life: 'the ship in its window bobs; a lit window at dusk' }),
    ...s(L.WAREHOUSE, { name: 'the "definitely empty" warehouse', x0: -112, x1: 112, life: 'its doors rattle now and then (something inside); the crane hook swings' }),
    ...s(L.FISHNOOK, { name: 'the fishing nook', x0: -30, x1: 30, low: true, life: 'the float bobs; the bait bucket sloshes' }),
    ...s(L.NETRACK, { name: 'the net rack (sea kelp)', x0: -46, x1: 46, low: true, life: 'the kelp and nets sway; drips fall' }),
    ...s(L.BERTH, { name: "Captain Bobbin's berth", x0: -50, x1: 50, signs: [[-40, -110, 40, -92]], life: 'the Sea Biscuit bobs at her moorings; her funnel puffs' }),
    ...at(P.pier, { name: 'the pier arch to Tidepool Pier', x0: -44, x1: 44, life: 'its shell lanterns glow as you come' }),
    ...at(P.east, { name: 'the town gate to Mossy Woods', x0: -46, x1: 46, life: 'its lanterns brighten as you come' }),
    ...L.LAMPS.map((x) => ({ x, y: L.GY, name: 'a harbour lamp', x0: -8, x1: 8, props: [[-6, -96, 6, 0]], life: 'it glows at dusk; its moth-glass panes twinkle' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: the sea kelp hangs drying on the net rack on the docks; fish off the jetty's end.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.NETRACK) out.push({ kind: 'herb', y: L.GY, x0: L.NETRACK.x - 50, x1: L.NETRACK.x + 50, name: 'the sea kelp drying on the net rack' });
  if (L.FISHNOOK) out.push({ kind: 'fish', y: L.GY, x0: L.FISHNOOK.x - 30, x1: L.FISHNOOK.x + 30, name: 'the fishing nook at the boardwalk\'s end' });
  return out;
}

// The far view's layers, far to near (`f` how much each moves with you).
export const BACK = [
  { name: 'sky', f: 0, life: 'slow clouds; gulls wheeling' },
  { name: 'the far shore: hills, a lighthouse on the headland', f: 0.05, life: 'the headland lighthouse beam turning at dusk' },
  { name: 'the open sea and its sails', f: 0.12, life: 'little sailboats crossing, glints on the water' },
  { name: 'the harbour behind the town: moored boats and the breakwater', f: 0.22, life: 'boats bobbing at anchor, waves breaking white on the breakwater' },
  { name: 'the rooftops and chimneys right behind the street', f: 0.4, life: 'chimney smoke, washing on lines between the chimneys, lit windows at dusk' },
];
