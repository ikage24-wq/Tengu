// Where everything in painted Mossy Woods stands, read from its map (data/maps.js woods, and any layout edited in
// Tengu Studio laid over it), like Pastel Harbor's (render/harbor/layout.js). Nothing here is a position of its own:
// the two mossy giant trees, the weeping willow, the poetry sign, the hanky line and the floor's marks are the map's
// `scenery`; the trees' branches and canopy decks, the willow's top limb and side limbs, the rope bridges and the
// gecko's twig are its platforms (by `art`); the trunk ladders and the willow's hanging strands are its ropes; the
// firefly jars are its lamps; the root arches are its doors; the tear pond is its water.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering and fishing spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (index.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes]);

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
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const pond = (map.water ?? []).find((w) => w.kind === 'pond');
  const nodes = map.nodes ?? [];
  const oaks = of('oak').map((o) => ({ x: o.x, s: o.s ?? 1, seed: o.seed ?? 1 })).sort((a, b) => a.x - b.x);
  const willow = one('willow');
  // which trunk a branch grows from: the nearest tree (an oak or the willow)
  const trunks = [...oaks.map((o) => o.x), ...(willow ? [willow.x] : [])];
  const trunkOf = ([a, b]) => trunks.reduce((best, t) => (Math.abs(t - (a + b) / 2) < Math.abs(best - (a + b) / 2) ? t : best), trunks[0]);
  return {
    GY, WIDTH: map.width, H: map.height,
    TERRAIN: T,
    OAKS: oaks,
    WILLOW: willow ? { x: willow.x, top: willow.top ?? GY - 480 } : null,
    BRANCHES: plat('branch').map((b) => [...b, trunkOf(b)]),
    CANOPIES: plat('canopy').map((b) => [...b, trunkOf(b)]),
    WILLOWTOP: plat('willowtop')[0] ?? null,
    LIMBS: plat('limb'),
    BRIDGES: plat('bridge'),
    TWIG: plat('twig')[0] ?? null,
    DOCK: plat('dock')[0] ?? null,
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    STRANDS: (map.ropes ?? []).filter((r) => !r.ladder).map((r) => [r.x, r.top, r.bottom]),
    POND: pond ? { x1: pond.x1, x2: pond.x2, water: pond.y, bed: Math.max(...T.filter(([x]) => x > pond.x1 && x < pond.x2).map(([, y]) => y), GY) } : null,
    SIGN: one('poetrysign'),
    HANKIES: one('hankyline'),
    JARS: (map.lamps ?? []).filter((l) => l.art === 'jar').map((l) => ({ x: l.x, y: l.y })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    FLOOR_BITS: sc.filter((s) => ['moss', 'leaves', 'toadstool', 'puddle', 'stones'].includes(s.kind)).map((s) => [s.x, s.kind]),
    // each gathering spot's own painted place, where the spot is
    LOGS: nodes.filter((n) => n.kind === 'wood').map((n) => [n.x, n.y]),
    SHROOMS: nodes.filter((n) => n.kind === 'herb' && !n.night).map((n) => [n.x, n.y]),
    BELLS: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => [n.x, n.y]),
    MOSSES: nodes.filter((n) => n.kind === 'fiber').map((n) => [n.x, n.y]),
    HIVES: nodes.filter((n) => n.kind === 'honey').map((n) => [n.x, n.y]),
    PLACES: { west: map.portals.find((p) => p.id === 'west')?.x, east: map.portals.find((p) => p.id === 'east')?.x },
  };
}

export const TREE_REACH = 0;

// The ground things (on the forest floor), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const at = (x, t) => (x == null ? [] : [{ x, y: L.GY, ...t }]);
  return [
    ...at(L.PLACES.west, { name: 'the root arch to Pastel Harbor', x0: -44, x1: 44, life: 'its leaves breathe; its moss-lanterns brighten as you come' }),
    ...at(L.PLACES.east, { name: 'the root arch to Moonleaf Grove', x0: -44, x1: 44, life: 'its leaves breathe; its moss-lanterns brighten as you come' }),
    ...L.OAKS.map((o) => ({ x: o.x, y: L.GY, name: 'a mossy giant tree', x0: -70 * o.s, x1: 70 * o.s, tree: true, life: 'its crown breathes; its moss curtains sway; it sniffles now and then, a drip from its knot' })),
    ...(L.WILLOW ? at(L.WILLOW.x, { name: 'the weeping willow', x0: -110, x1: 110, tree: true, life: 'it sobs, theatrically: a shudder, a wail, a tear rolling down its bark into the stream; its long strands sway' }) : []),
    ...(L.SIGN ? at(L.SIGN.x, { name: 'the poetry sign', x0: -40, x1: 40, signs: [[-40, -92, 40, -60]], life: 'a soggy poem pinned to it flutters' }) : []),
    ...L.LOGS.filter(([, y]) => y === L.GY).map(([x]) => ({ x, y: L.GY, name: 'the mossy log (wood)', x0: -40, x1: 40, low: true, life: 'its moss breathes; a leaf drifts onto it' })),
    ...L.SHROOMS.filter(([, y]) => y === L.GY).map(([x]) => ({ x, y: L.GY, name: 'the chanterelle patch (herbs)', x0: -24, x1: 24, low: true, life: 'the caps nod; dew glints' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: ore at a mossy boulder on the floor (the mining rock), wood at a fallen log on the
// floor or a broken bough up a tree, chanterelles on the floor's moss, silkmoss (fibre) on a branch, honey at the hive
// hanging under the willow's limb, the moonbell up in the canopy, fish at the tear pond's bank.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const floor = { y: L.GY, x0: 100, x1: L.WIDTH - 100 };
  out.push({ kind: 'ore', ...floor, name: 'a mossy boulder on the forest floor' });
  out.push({ kind: 'wood', ...floor, name: 'a fallen mossy log' });
  out.push({ kind: 'herb', ...floor, name: 'a chanterelle patch in the moss' });
  for (const [a, b, y] of L.BRANCHES) {
    out.push({ kind: 'fiber', y, x0: a + 20, x1: b - 20, name: 'silkmoss on a branch' });
    out.push({ kind: 'wood', y, x0: a + 20, x1: b - 20, name: 'a broken bough on a branch' });
  }
  for (const [a, b, y] of L.LIMBS) out.push({ kind: 'honey', y, x0: a + 20, x1: b - 20, name: "the hive under the willow's limb" });
  for (const [a, b, y] of [...L.CANOPIES, ...(L.WILLOWTOP ? [L.WILLOWTOP] : [])]) out.push({ kind: 'herb', y, x0: a + 20, x1: b - 20, name: 'a moonbell up in the canopy' });
  if (L.DOCK) out.push({ kind: 'fish', y: L.DOCK[2], x0: L.DOCK[0], x1: L.DOCK[1], name: "the little dock over the tear pond" });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'sky through the leaves', f: 0, life: 'sunbeams shimmering' },
  { name: 'far misty tree rows, Manor Hill on its rise to the west, the Glade glowing blue to the east', f: 0.06, life: "the Glade's blue glow breathing" },
  { name: 'middle tree rows', f: 0.14, life: 'their crowns breathing; drifting leaves' },
  { name: 'near tree rows with moss curtains', f: 0.26, life: 'moss curtains swaying; fireflies at night' },
  { name: 'the ferns and tall grass right behind the floor', f: 0.42, life: 'ferns swaying; droplets falling off the fronds' },
];

// The door rules (2026-12-02, the player: "dont fuck up the portal spots"): every door stands on a floor with room
// either side (map-edge doors need it only on the inward side), nothing climbable or another door crowds its doorway,
// and it isn't inside a trunk. tests/woods.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
// the trunks' half widths at the floor (the oaks' narrow a little going up; the willow's is a stout old bole)
export const OAK_TRUNK = 46;
export const WILLOW_TRUNK = 62;
