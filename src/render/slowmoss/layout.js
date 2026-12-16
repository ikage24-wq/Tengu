// Where everything in Mossy Woods stands, read from its map (data/maps/woods.js, and any layout edited in Tengu Studio laid
// over it). Nothing here is a position of its own: the trees, the willow, the camp and the cart are the map's `scenery`,
// every ledge is one of its platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering and fishing spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes,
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

const SLICE = 228; // about how long one stretch of floor is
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
  const n = Math.max(1, Math.round(map.width / SLICE));
  const trees = of('tree').sort((a, b) => a.x - b.x);
  const treeOf = (p) => trees.reduce((b, t) => (!b || Math.abs(t.x - p.mid) < Math.abs(b.x - p.mid) ? t : b), null);
  const own = (art) => plat(art).map((p) => ({ ...p, tree: treeOf(p)?.x ?? p.mid }));
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const yOf = (p, x) => {
    if (!p.pts) return p.y;
    for (let i = 1; i < p.pts.length; i++) if (x <= p.pts[i][0]) { const [a, b] = [p.pts[i - 1], p.pts[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); }
    return p.pts.at(-1)[1];
  };
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY, yOf,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    POND: (map.water ?? []).find((w) => w.kind === 'pond') ?? null,
    TIMBER: one('timber'), ROOTS: one('roots'), LEANER: plat('leaner')[0] ?? null,
    TALLY: one('tally'), TENTS: of('tent'), POT: one('pot'), TRAP: one('trap'),
    TREES: trees, BRACKETS: own('bracket'), BOUGHS: own('bough'), DECKS: own('deck'),
    CART: one('cart'), STOP: one('stop'), SNAIL: plat('snail')[0] ?? null,
    WILLOW: one('willow'), BACK: plat('back')[0] ?? null, LIMB: plat('limb')[0] ?? null,
    SHEET: plat('sheet')[0] ?? null, STUMP: plat('stump')[0] ?? null, TISSUES: one('tissues'),
    TWIG: plat('twig')[0] ?? null, JETTY: plat('jetty')[0] ?? null,
    CUSHIONS: of('cushion'),
    ROPES: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y, night: q.night })),
  };
}

export const ROOT_REACH = 118; // how far a tree's roots run either side of it
// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things.
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.TIMBER, { name: 'the TIMBER sign', x0: -20, x1: 20, signs: [[-40, -86, 40, -40]], life: 'it has begun to fall too, and creaks' }),
    ...s(L.ROOTS, { name: 'the roots of the falling tree', x0: -62, x1: 30, life: 'crumbs of earth still drop off them; a root tip twitches' }),
    ...s(L.TALLY, { name: "the campers' tally", x0: -26, x1: 26, life: 'it rocks when you brush by; moss creeps up its legs' }),
    ...L.TENTS.map((t) => ({ x: t.x, y: t.y, name: "a camper's tent", x0: -44, x1: 44, life: 'it swells and sinks with somebody snoring; their feet twitch' })),
    ...s(L.POT, { name: "the campers' pot", x0: -18, x1: 18, life: 'a bubble comes up, now and then' }),
    ...s(L.TRAP, { name: 'the bun trap', x0: -24, x1: 24, life: 'the crate trembles on its stick; the bait turns on its string' }),
    ...L.TREES.map((t) => ({ x: t.x, y: t.y, name: 'a great old tree', x0: -ROOT_REACH, x1: ROOT_REACH, back: true, life: 'its leaves breathe; water beads run down its moss' })),
    ...s(L.CART, { name: 'the cart left for five minutes', x0: -64, x1: 64, life: 'the sign on it swings; a maple has grown up through it' }),
    ...s(L.WILLOW, { name: 'the weeping willow', x0: -70, x1: 78, back: true, life: 'she sobs, dabs her eyes, and sobs again' }),
    ...s(L.TISSUES, { name: 'the hankies, please take one', x0: -18, x1: 18, life: 'the top one flutters, and is gone' }),
    ...(L.STUMP ? [{ x: L.STUMP.mid, y: L.groundY(L.STUMP.mid), name: "the poets' stump", x0: -L.STUMP.w / 2 - 12, x1: L.STUMP.w / 2 + 12, back: true, life: 'a page turns by itself; its footlights come on at dusk' }] : []),
    ...L.CUSHIONS.map((c) => ({ x: c.x, y: c.y, name: 'a cushion of moss', x0: -24, x1: 24, low: true, life: 'it squashes as you step on it and plumps back up' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: ore among the stones the falling tree pulled up; wood where the maple came up through
// the cart, or on a bough; chanterelles on the floor; silkmoss and honey on the boughs and the willow's arm; the night
// flower up in the crowns; fish off the root over the pond.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.ROOTS) out.push({ kind: 'ore', y: L.ROOTS.y, x0: L.ROOTS.x - 130, x1: L.ROOTS.x - 40, name: 'a stone the falling tree pulled up' });
  if (L.CART) out.push({ kind: 'wood', y: L.CART.y, x0: L.CART.x - 40, x1: L.CART.x + 40, name: 'the maple grown up through the cart' });
  if (L.POND && L.STUMP) for (const [x0, x1, y] of [[100, L.POND.x1 - 100, L.GY], [L.STUMP.x - 60, L.WIDTH - 100, L.groundY(L.WIDTH)]]) out.push({ kind: 'herb', y, x0, x1, name: 'chanterelles in the moss' });
  for (const b of L.BOUGHS) for (const kind of ['fiber', 'wood']) out.push({ kind, y: b.y, x0: b.x + 20, x1: b.x + b.w - 20, name: 'a bough' });
  if (L.LIMB) out.push({ kind: 'honey', y: L.LIMB.y, x0: L.LIMB.x + 20, x1: L.LIMB.x + L.LIMB.w - 20, name: "the willow's arm" });
  for (const d of L.DECKS) out.push({ kind: 'herb', y: d.y, x0: d.x + 20, x1: d.x + d.w - 20, name: 'up in a crown' });
  if (L.JETTY) out.push({ kind: 'fish', y: L.JETTY.y, x0: L.JETTY.x, x1: L.JETTY.x + L.JETTY.w, name: 'the root over the pond' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'light coming down through the leaves', f: 0, life: 'the beams drift, brighten and fade' },
  { name: 'trunks as wide as houses, gone pale in the mist', f: 0.05, life: 'mist goes by between them' },
  { name: 'nearer trunks with beards of moss, one of them asleep in its neighbour\'s arm', f: 0.13, life: 'the beards sway; big leaves come down, in no hurry' },
  { name: 'the fern banks behind the path', f: 0.3, life: 'ferns nod; water beads drop off the fronds' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 76;
export const DOOR_CLEAR = 60;
