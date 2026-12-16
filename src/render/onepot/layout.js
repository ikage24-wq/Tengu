// Where everything on the Tanuki Tea Terraces stands, read from its map (data/maps/tea.js, and any layout edited in Tengu
// Studio laid over it). Nothing here is a position of its own: the things are the map's `scenery`, every ledge is one of its
// platforms by its `art`, a terrace by its `tea`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.terrain, map.water, map.platforms, map.ropes, map.springs, map.updrafts, map.lamps, map.portals, map.scenery, map.nodes]);
export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}
const SLICE = 240; // about how long one stretch of ground is
export const GLASS = { top: 180, foot: 152, h: 400, wall: 9 }; // half the big glass's width at its rim, at its foot; its height
// half the terraces' width that tea stands on (how far in from each end its basin starts)
export const POOLED = { boba: [46, 120], flower: [96, 40], matcha: null };
const FALLS = [['boba', 0.79, 'milk'], ['flower', 0.955, 'pea'], ['matcha', 0.26, 'matcha'], ['bloom', 0.61, 'tea']];
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((q) => q.kind === kind && q.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => all(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, x1: p.x + p.w, mid: p.x + p.w / 2, y: p.y, tea: p.tea, n: p.n, k: p.k, p }));
  const terraces = plat('terrace');
  const summit = plat('summit')[0] ?? null;
  const steps = plat('step');
  const glass = one('glass');
  const floors = [...terraces, ...steps, ...plat('cube'), ...(summit ? [summit] : [])];
  // the two hills: each terrace has some of the hill under it; the steps go up a tall bamboo in front of each
  const side = (p) => (glass && p.mid < glass.x ? 0 : 1);
  const HILLS = [0, 1].map((k) => {
    const on = [...terraces, ...(summit ? [summit] : [])].filter((p) => side(p) === k);
    if (!on.length) return null;
    const [x0, x1] = [Math.min(...on.map((p) => p.x)), Math.max(...on.map((p) => p.x1))];
    return { k, x0: x0 - 26, x1: x1 + 26, top: Math.min(...on.map((p) => p.y)), on: on.map((p) => ({ x: p.x, x1: p.x1, y: p.y })) };
  }).filter(Boolean);
  // the bamboos: one to each flight, standing where the middle of its steps is, and a little one for the two steps nobody
  // asked for (forty-eight and forty-nine)
  const TRUNKS = [steps.filter((p) => p.n < 48 && !side(p)), steps.filter((p) => p.n < 48 && side(p)), steps.filter((p) => p.n >= 48)].filter((q) => q.length).map((q) => {
    const x = Math.round((Math.min(...q.map((p) => p.mid)) + Math.max(...q.map((p) => p.mid))) / 2);
    const low = Math.max(...q.map((p) => p.y));
    const y = Math.min(groundY(x), ...terraces.filter((t) => x > t.x && x < t.x1 && t.y > low).map((t) => t.y));
    return { x, y, h: y - Math.min(...q.map((p) => p.y)) + 44, steps: q };
  });
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { id: p.id, x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const n = Math.max(1, Math.round(map.width / SLICE));
  const u = (map.updrafts ?? [])[0];
  const below = (x, y) => Math.min(groundY(x), ...floors.filter((f) => x >= f.x && x <= f.x1 && f.y > y + 8).map((f) => f.y));
  const of = (tea) => terraces.find((t) => t.tea === tea) ?? null;
  const pearl = (map.springs ?? []).find((s) => s.kind === 'pearl');
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    TERRACES: terraces, of, STEPS: steps, SUMMIT: summit, BOARD: plat('board')[0] ?? null, HILLS, TRUNKS,
    CUBES: plat('cube'), LEMON: plat('lemon')[0] ?? null, RIM: plat('garnish'), CUP: plat('cup')[0] ?? null, SPOON: plat('spoon')[0] ?? null,
    FALLS: FALLS.map(([tea, q, c]) => { const t = of(tea); if (!t) return null; const x = Math.round(t.x + t.w * q); return { x, y: t.y, to: below(x, t.y), c, w: 13 }; }).filter(Boolean),
    STALL: one('stall'), LIST: one('list'), TINS: one('tins'), GLASS: glass, PETS: one('pets'), KETTLES: all('kettle'), TOPIARY: all('topiary'), TREE: one('lemontree'),
    BANNER: one('banner'), CAMP: one('camp'), TABLE: one('table'), BOWL: one('bowl'), STEAMER: one('steamer'), DUNKER: one('dunker'), BLOOMS: all('bloom'), TRAYS: one('trays'), TIPPER: one('tipper'), TOWER: one('tower'), TIMER: one('timer'), POT: one('pot'),
    PEARL: pearl ? { x: pearl.x, y: pearl.y, spring: pearl } : null,
    STEAM: u ? { x: u.x, w: u.w, top: u.top, bottom: u.bottom } : null,
    POND: (map.water ?? [])[0] ?? null,
    ROPES: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y ?? groundY(q.x), night: q.night })),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things; `low`: you walk over it.
export const CUP_DOOR = 62; // half a door's width: a cup on its side
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.STALL, { name: 'the iced-tea stall', x0: -74, x1: 74, back: true, signs: [[-58, -132, 58, -100]], life: 'a tap drips into a cup; ice clinks in the jar' }),
    ...s(L.LIST, { name: 'the list of forty-seven steps', x0: -32, x1: 32, back: true, signs: [[-34, -104, 34, -46]], life: 'its long paper stirs and ticks itself off' }),
    ...s(L.TINS, { name: 'the tea tins', x0: -48, x1: 48, back: true, life: 'one lid keeps lifting' }),
    ...s(L.PETS, { name: 'the three tea pets', x0: -56, x1: 56, back: true, life: 'they turn gold when you splash them, and give you marks' }),
    ...L.KETTLES.map((k) => ({ x: k.x, y: k.y, name: `kettle ${k.k}`, x0: -30, x1: 30, back: true, life: 'it rattles its lid in turn' })),
    ...L.TOPIARY.map((t) => ({ x: t.x, y: t.y, name: `clipped bush ${t.k}`, x0: -42, x1: 42, back: true, life: 'it pours leaves; it shivers as you pass' })),
    ...s(L.TREE, { name: 'the lemon tree', x0: -14, x1: 14, back: true, life: 'it lets a lemon go, and the tea under it turns pink' }),
    ...s(L.BANNER, { name: "the pickers' banner", x0: -84, x1: 84, foot: [-84, 84], back: true, signs: [[-72, -118, 72, -78]], life: 'it bellies on its two poles' }),
    ...s(L.CAMP, { name: 'the one pot on strike', x0: -26, x1: 26, back: true, life: 'the fire under it ticks over' }),
    ...s(L.TABLE, { name: 'the table for two', x0: -30, x1: 30, back: true, life: 'two cups steam side by side' }),
    ...s(L.BOWL, { name: 'the great matcha bowl', x0: -104, x1: 104, back: true, life: 'a whisk goes round it by itself, and the froth draws pictures' }),
    ...s(L.STEAMER, { name: 'the steamers', x0: -28, x1: 28, back: true, life: 'their lids go up one after another, and something looks out' }),
    ...s(L.DUNKER, { name: 'the tea bag on an arm', x0: -8, x1: 20, back: true, life: 'it dunks a tea bag, again and again' }),
    ...L.BLOOMS.map((b) => ({ x: b.x, y: b.y, name: `blooming pot ${b.k}`, x0: -34, x1: 34, back: true, life: 'the flower in it opens when you come' })),
    ...s(L.TRAYS, { name: 'the drying trays', x0: -70, x1: 70, back: true, life: 'the trays toss their leaves, one after another' }),
    ...s(L.TIPPER, { name: 'the bamboo tipper', x0: -30, x1: 34, back: true, life: 'it fills, tips, and knocks' }),
    ...s(L.TOWER, { name: 'the tower of cups', x0: -116, x1: 92, back: true, life: 'tea runs down it cup by cup, and it wobbles' }),
    ...s(L.TIMER, { name: 'the three-minute glass', x0: -46, x1: 46, back: true, life: 'when its sand is through it turns itself over' }),
    ...s(L.POT, { name: 'the sleeping teapot', x0: -138, x1: 138, back: true, life: 'it breathes, and dribbles' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const on = (tea, kind, a, b, name, more = {}) => { const t = L.of(tea); if (t) out.push({ kind, y: t.y, x0: t.x + a, x1: t.x + b, name, ...more }); };
  on('strike', 'fruit', 10, 130, 'the cherry the pickers sit under');
  on('topiary', 'fiber', 310, 420, 'the long grass behind the clipped bushes');
  on('trays', 'fiber', 12, 100, 'the long grass by the trays');
  on('trays', 'wood', 500, 594, 'the bamboo by the tipper');
  if (L.TINS) out.push({ kind: 'wood', y: L.TINS.y, x0: L.TINS.x + 70, x1: L.TINS.x + 220, name: 'the bamboo on the knoll' });
  on('rows', 'herb', 40, 420, 'steam ginger in the high rows');
  on('rows', 'herb', 420, 570, 'night flowers in the high rows', { night: true });
  if (L.SUMMIT && L.POT) out.push({ kind: 'fruit', y: L.SUMMIT.y, x0: L.POT.x + 150, x1: L.SUMMIT.x1 - 60, name: "the old plum by the pot" });
  if (L.SPOON) out.push({ kind: 'fish', y: L.SPOON.y, x0: L.SPOON.mid, x1: L.SPOON.x1, name: 'the bowl of the teaspoon, over the cold tea' });
  if (L.POND) { out.push({ kind: 'ore', y: L.GY, x0: L.POND.x2 - 440, x1: L.POND.x2 - 310, name: 'the rock by the cold pool' }); out.push({ kind: 'herb', night: true, y: L.GY, x0: L.POND.x2 - 720, x1: L.POND.x2 - 560, name: 'the dark under the hill' }); }
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the inside of a cup: glaze, crackle and a gold rim', f: 0, life: 'the painted clouds go round, and two painted birds chase each other' },
  { name: 'painted mountains', f: 0.05, life: 'a painted boat sails along the foot of them' },
  { name: 'the painted bridge', f: 0.13, life: 'three painted people cross it' },
  { name: 'hills that are really there, with tea on every step', f: 0.3, life: 'mist goes through them, and the tea on them glints' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 70;
export const DOOR_CLEAR = 60;
