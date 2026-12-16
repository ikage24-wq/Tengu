// Where everything in painted Pastel Harbor stands, read from its map (data/maps/harbor.js, and any layout edited in Tengu
// Studio laid over it). Nothing here is a position of its own: the ships, houses, stall, masts and the rest are the map's
// `scenery`; every ledge is one of its platforms by its `art`; ladders, the net, the pot and the rope are its ropes,
// springs and ziplines; the lamps are its lamps; the ways out are its doors.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering and fishing spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
// (only what stays put: a rope's live ride or a spring's last bounce in here would lay the town out again every frame)
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.groundY, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.stove, map.bench, map.gacha,
  map.npcs.map((n) => [n.id, n.x]),
  (map.springs ?? []).map((s) => [s.x, s.y, s.w, s.sag, s.up, s.art]), (map.ziplines ?? []).map((z) => [z.x1, z.y1, z.x2, z.y2, z.hang]),
]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// how far under the street's own floor the water stands: the tide is stuck at half
export const TIDE = 78;
const GANG = 40; // a gangplank ashore
const lineAt = (pts, x) => {
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
    if (bx > ax && x <= bx) return ay + ((by - ay) * Math.max(0, x - ax)) / (bx - ax);
  }
  return pts.at(-1)[1];
};

function build(map) {
  const GY = map.groundY;
  const groundY = (x) => lineAt(map.terrain ?? [[0, GY], [map.width, GY]], x);
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => {
    const s = of(kind)[0];
    return s ? { ...s, ...(s.x != null ? { y: groundY(s.x) } : {}) } : null;
  };
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, pts: p.pts }));
  const portal = (id) => map.portals.find((p) => p.id === id);
  const npcX = (id) => map.npcs.find((n) => n.id === id)?.x;
  const on = (x) => ({ x, y: groundY(x) });
  const ships = of('ship').map((s) => ({ ...s, y: groundY((s.x0 + s.x1) / 2) }));
  const bay = one('bay');
  // whatever the ships and the bay leave over: gangplanks between, the stone docks at the two ends
  const floats = [...ships.map((s) => [s.x0, s.x1]), ...(bay ? [[bay.x0, bay.x1]] : [])].sort((a, b) => a[0] - b[0]);
  const stone = [];
  const gangs = [];
  if (floats.length) {
    stone.push([0, floats[0][0] - GANG]);
    gangs.push([floats[0][0] - GANG, floats[0][0]]);
    for (let i = 1; i < floats.length; i++) if (floats[i][0] > floats[i - 1][1] + 1) gangs.push([floats[i - 1][1], floats[i][0]]);
    gangs.push([floats.at(-1)[1], floats.at(-1)[1] + GANG]);
    stone.push([floats.at(-1)[1] + GANG, map.width]);
  }
  const g = one('galleon');
  const decks = plat('deck').sort((a, b) => a.x - b.x);
  const spring = (art) => (map.springs ?? []).find((s) => s.art === art) ?? null;
  const ladders = (map.ropes ?? []).filter((r) => r.ladder).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom, art: r.art ?? 'ladder' }));
  return {
    GY, WIDTH: map.width, H: map.height, WATER: GY + TIDE, groundY,
    SHIPS: ships, STONE: stone, GANGS: gangs.map(([a, b]) => [a, b, groundY(a), groundY(b)]), BAY: bay,
    HOUSES: of('boathouse').map((h) => ({ ...h, y: groundY(h.x) })),
    STALL: one('fishstall'), CLOCK: one('clock'), OFFICE: one('office'), FOUNTAIN: one('fountain'), BOARD: one('board'),
    MOTHHALL: one('mothhall'), MARLOWE: one('marlowehouse'), WAREHOUSE: one('warehouse'), NETRACK: one('netrack'), BERTH: one('berth'),
    LIGHTHOUSE: one('lighthouse'), FISHNOOK: one('fishnook'), NIGHTMARKET: one('nightmarket'),
    GALLEON: g ? { ...g, y: GY, w: g.x1 - g.x0, decks: decks.map((d) => [d.x - g.x0, d.x + d.w - g.x0, d.y - GY]) } : null,
    ROOFBOAT: plat('boatroof')[0] ?? null, BALCONIES: plat('balcony'), YARDS: plat('yard'), NESTS: plat('nest'), DECKS: decks,
    POOP: plat('poop')[0] ?? null, BRIDGE: plat('flagbridge')[0] ?? null, SHEDROOF: plat('shedroof')[0] ?? null,
    MOTHYARD: plat('mothyard')[0] ?? null, BOOM: plat('boom')[0] ?? null, GALLERY: plat('gallery')[0] ?? null, KEEL: plat('keel')[0] ?? null, LIGHTGALLERY: plat('lightgallery')[0] ?? null,
    NET: plat('lootnet')[0] ?? null, BOUNCE: spring('lootnet'), POT: spring('cannon'),
    ZIP: (map.ziplines ?? [])[0] ?? null,
    LADDERS: ladders,
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'harbor').map((l) => on(l.x)),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    KELP: (map.nodes ?? []).filter((n) => n.kind === 'herb').map((n) => [n.x, n.y]),
    STOVE: map.stove != null ? on(map.stove) : null, BENCH: map.bench != null ? on(map.bench) : null, GACHA: map.gacha != null ? on(map.gacha) : null,
    CART: npcX('marlo') != null ? on(npcX('marlo')) : null,
    PEOPLE: Object.fromEntries(['marlo', 'rook', 'posy', 'vex', 'bobbin', 'marlowe'].map((id) => [id, npcX(id)])),
    PLACES: { west: portal('west')?.x, east: portal('east')?.x, pier: portal('pier')?.x, ferry: portal('ferry')?.x, home: portal('swh_marlowe')?.x },
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives).
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  const door = (id, t) => s(L.DOORS.find((d) => d.id === id), t);
  return [
    ...door('west', { name: 'the ribs you walk in through from Clover Hills', x0: -48, x1: 48, signs: [[-60, -110, 60, -88]], life: 'the light between them brightens as you come' }),
    ...L.HOUSES.map((h) => ({ x: h.x, y: h.y, name: 'a boat stood on end for a house', x0: -h.w / 2, x1: h.w / 2, back: true, life: 'paint drips from the pot where the ladder ended; its round windows light at dusk' })),
    ...s(L.STALL, { name: 'the fish stall under a rowing boat', x0: -64, x1: 64, life: 'the hung fish and the NOT STOLEN tags swing as you pass; the ice glints' }),
    ...s(L.CART, { name: "Marlo's skiff on cartwheels", x0: -52, x1: 52, signs: [[-52, -99, 52, -79]], life: 'the bottles glint one after another' }),
    ...s(L.CLOCK, { name: 'the clock chained to its mast', x0: -28, x1: 28, life: 'its hands go round, the padlock jumps at every tick' }),
    ...s(L.OFFICE, { name: 'the Harbor Office, a galleon’s stern', x0: -84, x1: 84, doors: [[-49, -46, -19, 0]], signs: [[-70, -130, 70, -105]], life: 'the tea jumps out of its cup; a captain’s shadow paces the cabin windows' }),
    ...s(L.FOUNTAIN, { name: 'the fountain (a pink cannon in a bathtub)', x0: -54, x1: 54, life: 'running water; now and then it clears its throat and shoots high' }),
    ...s(L.BOARD, { name: "Posy's party board", x0: -42, x1: 42, signs: [[-48, -89, 48, -69]], life: 'a new note is always being pinned up on it' }),
    ...s(L.STOVE, { name: 'the galley stove', x0: -34, x1: 34, life: 'fire, the lid rattling, steam' }),
    ...s(L.BENCH, { name: 'the workshop in half a hull', x0: -74, x1: 74, signs: [[-60, -133, 39, -109]], life: 'sparks off the anvil' }),
    ...s(L.MOTHHALL, { name: 'the Moth Hall (Vex)', x0: -62, x1: 62, doors: [[-18, -56, 18, 0]], signs: [[-60, -100, 60, -75]], life: 'its wings open when you come near; moths come and go at its lanterns' }),
    ...s(L.GACHA, { name: 'the lucky dip', x0: -34, x1: 34, signs: [[-48, -125, 48, -103]], life: 'its capsules tumble where the diver’s face was' }),
    ...s(L.FISHNOOK, { name: 'the fishing nook', x0: -36, x1: 36, low: true, life: 'rings spread from the float' }),
    ...s(L.MARLOWE, { name: "Marlowe's boat, the Someday", x0: -62, x1: 62, doors: [[-14, -48, 14, 0]], life: 'its patched sail breathes; a lit porthole at dusk' }),
    ...s(L.WAREHOUSE, { name: 'the "definitely empty" warehouse', x0: -112, x1: 112, life: 'its doors bulge and a doubloon rolls out; a boat hook fetches it back' }),
    ...s(L.NETRACK, { name: 'the net rack (sea kelp)', x0: -50, x1: 50, low: true, life: 'the net swings as you pass; drips fall' }),
    ...s(L.BERTH, { name: "Captain Bobbin's berth", x0: -56, x1: 56, signs: [[-62, -111, 62, -91]], life: 'the Sea Biscuit rocks on her own engine, her wheel turns, her funnel puffs' }),
    ...door('pier', { name: 'the ship’s wheel over the way to Tidepool Pier', x0: -44, x1: 44, signs: [[-62, -111, 62, -89]], life: 'the sea light in it brightens as you come' }),
    ...s(L.LIGHTHOUSE, { name: 'the lighthouse', x0: -38, x1: 38, life: 'its lamp turns, and sweeps the town at night' }),
    ...door('east', { name: 'the ribs you walk out through to Mossy Woods', x0: -48, x1: 48, signs: [[-60, -110, 60, -88]], life: 'the green light between them brightens as you come' }),
    ...L.LAMPS.map((q) => ({ x: q.x, y: q.y, name: 'a harbour lamp', x0: -6, x1: 6, props: [[-6, -100, 6, 0]], life: 'it glows at dusk and the moths come out to it' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: the sea kelp hangs drying on the net rack on the docks; fish off the boardwalk's end.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.NETRACK) out.push({ kind: 'herb', y: L.GY, x0: L.NETRACK.x - 50, x1: L.NETRACK.x + 50, name: 'the sea kelp drying on the net rack' });
  if (L.FISHNOOK) out.push({ kind: 'fish', y: L.GY, x0: L.FISHNOOK.x - 30, x1: L.FISHNOOK.x + 30, name: 'the fishing nook at the boardwalk\'s end' });
  return out;
}

// The far view's layers, far to near (`f` how much each moves with you).
export const BACK = [
  { name: 'the sky and a low sun', f: 0.01, life: 'the sun\'s light trembles on the sea; stars at night' },
  { name: 'the headlands, quilted fields on one side and woods on the other', f: 0.04, life: 'a chimney\'s smoke goes straight up, for want of wind' },
  { name: 'the becalmed fleet, sails hanging', f: 0.1, life: 'a rowing boat tows a ship ten times its size; lamps come on at night' },
  { name: 'the still sea', f: 0.16, life: 'glints, rings where fish rise, the ships upside down in it' },
  { name: 'the rest of the fleet moored behind the town, a forest of masts', f: 0.4, life: 'somebody repaints a hull; windows light at dusk' },
];
