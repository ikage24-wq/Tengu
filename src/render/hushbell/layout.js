// Where everything in the Whispering Glade stands, read from its map (data/maps/glade.js, and any layout edited in Tengu
// Studio laid over it). Nothing here is a position of its own: the flowers, the bud and the tree are the map's `scenery`,
// every ledge is one of its platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering and fishing spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.updrafts,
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

const SLICE = 230; // about how long one stretch of floor is
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind && s.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, pts: p.pts, p }));
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const n = Math.max(1, Math.round(map.width / SLICE));
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    POOL: (map.water ?? []).find((w) => w.kind === 'pond') ?? null,
    // (in the order a whisper reaches them)
    TELLERS: of('whisperer'),
    SIGN: one('sign'), STALK: one('stalk'), UP: one('upflower'), TREE: one('tree'), BUD: one('bud'), PUDDLE: one('puddle'), KEEPER: one('keeper'),
    FERN: plat('fern')[0] ?? null, BELLS: plat('bell'), EAR: plat('ear')[0] ?? null, GO: plat('gobetween')[0] ?? null,
    BOUGHS: plat('bough'), LOOT: plat('loot')[0] ?? null, LIPS: plat('lip'), LEAF: plat('hushleaf')[0] ?? null, FOLD: plat('fold')[0] ?? null, PARASOLS: plat('parasol'),
    COIL: (map.springs ?? []).find((s) => s.art === 'coil') ?? null,
    BREATH: (map.updrafts ?? []).find((u) => u.kind === 'whisper') ?? null,
    ROPES: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y, night: q.night })),
  };
}
// The thread every flower's root is joined to: how deep it runs under the path at x.
export const threadY = (L, x) => Math.min(L.H - 7, (L.groundY(x - 40) + L.groundY(x - 16) + L.groundY(x + 16) + L.groundY(x + 40)) / 4 + 31 + 3 * Math.sin(x * 0.021) + 2 * Math.sin(x * 0.053 + 1));

const TELLER = {
  tall: [26, 'stands on tiptoe to hear, and tells it down its nose'], round: [28, 'puffs right up before it says anything'],
  frill: [30, 'fans itself while it listens'], twins: [34, 'tell each other first, then everybody'], crier: [30, 'shouts it at the door'],
};
// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things.
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...L.TELLERS.map((t) => ({ x: t.x, y: t.y, name: `a whisperer (${t.art})`, x0: -TELLER[t.art][0], x1: TELLER[t.art][0], life: TELLER[t.art][1] })),
    ...s(L.SIGN, { name: 'the PLEASE WHISPER sign', x0: -34, x1: 34, signs: [[-52, -104, 52, -66]], life: 'it nods at everybody who goes by' }),
    ...s(L.STALK, { name: 'the stalk with three bells', x0: -14, x1: 14, back: true, life: 'its bells swing when you step on them, and the others join in' }),
    ...s(L.UP, { name: 'the flower that whispers straight up', x0: -30, x1: 30, life: 'it breathes in, and whispers up at the sky' }),
    ...s(L.TREE, { name: "the fairies' tree", x0: -62, x1: 62, back: true, life: 'everything they ever stole swings and glitters on it' }),
    ...s(L.BUD, { name: 'the great bud', x0: -118, x1: 118, back: true, life: 'it shakes with sobs, and poems fly out of the top; later it has opened, and breathes' }),
    ...s(L.PUDDLE, { name: "the puddle kids' puddle and their boots", x0: -46, x1: 46, low: true, life: 'a board bobs up in it; somebody splashes' }),
    ...s(L.KEEPER, { name: 'the flower that knows everything and is not telling', x0: -30, x1: 30, life: 'it swells with the secret, and swallows it again' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: berries on the low flower beds; silk fluff and honey on the beds and the ear; ore where
// the rim's stones show; the night flower up with the loot; fish off the pool's bank.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const T = L.TERRAIN;
  for (let i = 1; i < T.length; i++) if (T[i][1] === T[i - 1][1] && T[i][1] <= L.GY) for (const kind of ['fruit', 'fiber', 'ore']) out.push({ kind, y: T[i][1], x0: T[i - 1][0], x1: T[i][0], name: 'a bed of bluebells' });
  if (L.EAR) out.push({ kind: 'honey', y: L.EAR.y, x0: L.EAR.x + 20, x1: L.EAR.x + L.EAR.w - 20, name: 'the ear' });
  if (L.LOOT) out.push({ kind: 'herb', y: L.LOOT.y, x0: L.LOOT.x + 10, x1: L.LOOT.x + L.LOOT.w - 10, name: "the fairies' loot" });
  if (L.POOL) out.push({ kind: 'fish', y: L.GY, x0: L.LEAF?.x ?? L.POOL.x1 - 120, x1: L.LEAF ? L.LEAF.x + L.LEAF.w : L.POOL.x1, name: 'the leaf over the pool' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'morning light through mist that curls', f: 0, life: 'the mist winds itself up and lets go; seeds drift over' },
  { name: 'pale hills of bluebells with white trees on them', f: 0.05, life: 'the trees lean together, two by two' },
  { name: 'giant flowers on the next hill', f: 0.13, life: 'they look out at you, and duck when you move' },
  { name: 'the bluebell bank behind the path', f: 0.3, life: 'a ripple of nodding goes along it' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 76;
export const DOOR_CLEAR = 60;
