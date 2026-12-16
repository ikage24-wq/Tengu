// Where everything in Moonleaf Grove stands, read from its map (data/maps/grove.js, and any layout edited in Tengu Studio
// laid over it). Nothing here is a position of its own: the houses and things are the map's `scenery`, every ledge is one
// of its platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.stove, map.bench, map.gacha, map.npcs?.map((n) => n.id),
  (map.springs ?? []).map((s) => [s.x, s.y, s.w, s.sag, s.up, s.art]),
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
// How wide the Moon Tree's trunk is where Fawnelle hides behind it (world/fawnelle.js peeks round its edge), each side.
export const TRUNK_HALF = 54;

const SLICE = 230; // about how long one stretch of floor is
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const one = (kind) => { const s = sc.find((q) => q.kind === kind && q.x != null); return s ? { ...s, y: s.y ?? groundY(s.x) } : null; };
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, p }));
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const n = Math.max(1, Math.round(map.width / SLICE));
  const spot = (x) => (x != null ? { x, y: groundY(x) } : null);
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    COUNT: one('count'), LIBRARY: one('library'), YUZU: one('yuzu'), UPHOUSE: one('uphouse'), STOP: one('stop'), SHOP: one('nimshop'), BOARD: one('board'),
    DIAL: one('moondial'), TREE: one('moontree'), TOWER: one('magetower'), GARDEN: one('garden'), CELESTE: one('celeste'), CHIME: one('starchime'), RACK: one('rack'),
    BOOKS: plat('book'), SHELF: plat('shelf')[0] ?? null, PORCH: plat('porch')[0] ?? null, BROOM: plat('broom')[0] ?? null,
    BOUGHS: plat('bough'), PERCHES: plat('perch'), CREST: plat('crest')[0] ?? null, SAUCERS: plat('saucer'), BRIM: plat('brim')[0] ?? null,
    DREAMS: plat('dream'), CHIMES: plat('chime'),
    CUSHION: (map.springs ?? []).find((s) => s.art === 'cushion') ?? null,
    ROPES: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom, ladder: Boolean(r.ladder) })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    STOVE: spot(map.stove), BENCH: spot(map.bench), GACHA: spot(map.gacha),
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y, night: q.night })),
  };
}
// The ring the night mushrooms come up in: round wherever the night spots are.
export const ringOf = (L) => {
  const at = L.NODES.filter((q) => q.night).map((q) => q.x);
  return at.length ? { x: (Math.min(...at) + Math.max(...at)) / 2, y: L.groundY(at[0]) } : null;
};

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things; `low`: you walk over it.
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.COUNT, { name: 'the SPELLS STILL RUNNING board', x0: -44, x1: 44, signs: [[-62, -108, 62, -50]], life: 'its number goes up; now and then, for a moment, down' }),
    ...s(L.LIBRARY, { name: 'the library tree', x0: -44, x1: 46, back: true, life: 'its books fly off and fly home, and shuffle along to let each other in' }),
    ...s(L.YUZU, { name: "Yuzu's house of doors", x0: -66, x1: 66, doors: [[-16, -54, 16, 0]], signs: [[-34, -84, 34, -62]], life: 'its wrong doors open and shut; its tail of a chimney flicks' }),
    ...s(L.STOVE, { name: 'the stove', x0: -27, x1: 27, life: 'its spoon goes round by itself; it boils, it steams' }),
    ...s(L.SHOP, { name: "Nim's shop, a candle", x0: -74, x1: 74, doors: [[-42, -54, -10, 0]], signs: [[-66, -118, 66, -84]], life: 'its wick burns, its wax runs; candles slip out of the door' }),
    ...s(L.BOARD, { name: "Posy's party board", x0: -32, x1: 32, signs: [[-40, -88, 40, -62]], life: 'the notes swap places when they think nobody is looking' }),
    ...s(L.DIAL, { name: 'the moon dial', x0: -26, x1: 26, life: 'its little moon turns with the tree' }),
    ...s(L.TREE, { name: 'the Moon Tree', x0: -60, x1: 60, back: true, life: 'its leaves turn over, a few at a time: new moon to full, and back' }),
    ...s(L.BENCH, { name: 'the craft bench', x0: -38, x1: 38, life: 'the tools are getting on with it by themselves' }),
    ...s(L.TOWER, { name: 'the Mage Tower under its hat', x0: -62, x1: 62, back: true, doors: [[-18, -60, 18, 0]], signs: [[-64, -94, 64, -66]], life: "the hat's tip nods, its stars wander about on it" }),
    ...s(L.GARDEN, { name: 'the garden the can waters', x0: -42, x1: 42, low: true, life: 'a watering can goes up and down it all day' }),
    ...s(L.CELESTE, { name: "Celeste's house, tucked in", x0: -58, x1: 58, doors: [[-16, -54, 16, 0]], signs: [[-34, -86, 34, -62]], life: 'its quilt rises and falls; its chimney breathes out dreams' }),
    ...s(L.GACHA, { name: 'the capsule machine', x0: -23, x1: 23, life: 'its capsules tumble in the globe' }),
    ...s(L.CHIME, { name: 'the Starchime', x0: -40, x1: 42, back: true, life: 'its stars ring one after another as you climb past' }),
    ...s(L.RACK, { name: 'the broom rack', x0: -46, x1: 46, signs: [[-54, -104, 54, -70]], life: 'the brooms sleep on it; one twitches, like a dog dreaming' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: chanterelles in the moss between the shop and the party board; duskcaps, at night, in
// the rune garden, between the tower and Celeste's.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.SHOP && L.BOARD) out.push({ kind: 'herb', y: L.SHOP.y, x0: L.SHOP.x + 84, x1: L.BOARD.x - 40, name: "the moss by Nim's, where the wax lands" });
  if (L.TOWER && L.CELESTE) out.push({ kind: 'herb', night: true, y: L.TOWER.y, x0: L.TOWER.x + 70, x1: L.CELESTE.x - 66, name: 'the rune ring' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'a lilac sky with the moon just up, light coming down through it', f: 0, life: 'the shafts of light open and close; motes climb them' },
  { name: 'the far wood, pale trunk behind pale trunk', f: 0.06, life: 'mist goes by between them' },
  { name: 'the mages who live high up: small houses round great silver trunks, a bridge between', f: 0.15, life: 'windows light and go pale; a broom in a scarf crosses by itself, practising' },
  { name: 'low bushes, ferns and shut moonflowers just behind the lane', f: 0.32, life: 'they stir; loose sparks come up out of them' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 76;
export const DOOR_CLEAR = 60;
