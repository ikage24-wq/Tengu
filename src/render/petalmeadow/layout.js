// Where everything in painted Petal Meadow stands, read from its map (data/maps.js meadow1, and any layout edited in
// Tengu Studio laid over it). Nothing here is a position of its own (2026-12-02, the player: "the props and legit
// everything needs to be controlled by the studio"): the cherries, the giant flower, its stake, the hive, the bush and
// the floor's marks are the map's `scenery`; the boughs, leaves, lookout and jetty are its platforms (by their `art`);
// vines and ladders are its ropes; the flower lamps are its lamps (`art: 'tulip'`); the gates are its doors (their
// `art`); each gathering spot's place (the boulders, the fallen bough, the clover patch, the honey drip, the laden
// bough) is drawn where the spot is. So whatever is moved in the studio is moved in the game, and the checks read the
// same thing.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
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
  const WIDTH = map.width;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  // the pond: its water, the stone lips either side (where the ground steps up), its bed, the jetty over it
  const w = (map.water ?? []).find((q) => q.kind === 'pond');
  const T = map.terrain ?? [[0, GY], [WIDTH, GY]];
  const jetty = map.platforms.find((p) => p.art === 'jetty');
  const POND = w ? {
    x1: w.x1, x2: w.x2, water: w.y,
    lip0: Math.max(...T.filter(([x, y]) => x <= w.x1 && y === GY).map(([x]) => x).filter((x) => x < w.x1)),
    lip1: Math.min(...T.filter(([x, y]) => x >= w.x2 && y === GY).map(([x]) => x).filter((x) => x > w.x2)),
    bed: Math.max(...T.filter(([x]) => x > w.x1 && x < w.x2).map(([, y]) => y)),
    jetty: jetty ? [jetty.x, jetty.x + jetty.w] : null,
  } : null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => [p.x, p.x + p.w, p.y]);
  const cherries = of('cherry').slice().sort((a, b) => a.x - b.x);
  const lookoutP = map.platforms.find((p) => p.art === 'lookout');
  const LOOKOUT = lookoutP ? [lookoutP.x, lookoutP.x + lookoutP.w, lookoutP.y] : null;
  // the cherry carrying the lookout: the one nearest it
  const eastTree = LOOKOUT ? cherries.reduce((b, c) => (!b || Math.abs(c.x - (LOOKOUT[0] + LOOKOUT[1]) / 2) < Math.abs(b.x - (LOOKOUT[0] + LOOKOUT[1]) / 2) ? c : b), null)?.x : null;
  const flower = of('flower')[0] ?? null;
  // the giant flower's stem: a curve from its foot up to its top, where the head hangs
  const STEM = flower ? [[flower.x, GY], [flower.x - 14, GY - 170], [flower.x + 22, GY - 350], flower.top] : null;
  const stemAt = (u) => {
    const [a, b, c, d] = STEM;
    const v = 1 - u;
    return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]];
  };
  const stemX = (y) => {
    if (!STEM) return 0;
    let best = STEM[0];
    for (let i = 0; i <= 60; i++) {
      const p = stemAt(i / 60);
      if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p;
    }
    return best[0];
  };
  const hive = of('hive')[0] ?? null;
  const portal = (id) => map.portals.find((p) => p.id === id);
  const nodes = map.nodes ?? [];
  const DOORS = map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art }));
  const L = {
    GY, WIDTH, POND, STEM, stemAt, stemX,
    HEAD: flower?.head ?? null,
    LEAVES: plat('leaf'),
    BOUGHS: plat('bough'),
    LOOKOUT,
    TREES: cherries.map((c) => [c.x, c.s]),
    CROWNS: Object.fromEntries(cherries.map((c) => [c.x, { s: c.s, foot: c.foot, seed: c.seed ?? 1 }])),
    TREE_REACH,
    VINES: (map.ropes ?? []).filter((r) => !r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'tulip').map((l) => l.x),
    HIVE: hive ? { x: hive.x, top: hive.top, bottom: hive.bottom } : null,
    DOORS,
    FLOOR_BITS: sc.filter((s) => ['drift', 'clover', 'stone', 'path'].includes(s.kind)).map((s) => [s.x, s.kind]),
    // each gathering spot's own painted place, where the spot is (moved with it in the studio)
    BOULDERS: nodes.filter((n) => n.kind === 'ore').map((n) => n.x),
    FALLEN: nodes.filter((n) => n.kind === 'wood').map((n) => n.x),
    PLACES: {
      west: portal('west')?.x, east: portal('east')?.x, lookout: portal('north')?.x,
      westTree: cherries.find((c) => c.x !== eastTree)?.x, eastTree,
      flower: flower?.x, stake: of('stake')[0]?.x, stakeTop: of('stake')[0]?.top, hive: hive?.x, bush: of('bush')[0]?.x,
    },
  };
  return L;
}

export const TREE_REACH = 110;

// The ground things, for the crowding check (things pressing together, standing on slopes, under a crown) and the
// life check (every thing says how it lives).
export function thingsOf(map) {
  const L = layoutOf(map);
  const P = L.PLACES;
  const at = (x, t) => (x == null ? [] : [{ x, ...t }]);
  return [
    ...at(P.west, { name: 'the gate to Sprout Village', x0: -36, x1: 70, life: 'its lantern brightens and the light spills out as you come' }),
    ...at(P.westTree, { name: 'the west cherry', x0: -44, x1: 44, tree: true, life: 'its crown breathes; petals let go and fall straight down' }),
    ...at(P.flower, { name: 'the giant flower', x0: -14, x1: 30, foot: [-14, 30], life: 'the head breathes, nods, snores, peeks at you, yawns and sneezes at bees; its leaves dip under whoever stands on them' }),
    ...at(P.stake, { name: 'its stake', x0: -6, x1: 6, low: true, life: 'it holds the flower up; the string ties creak with each nod' }),
    ...at(P.eastTree, { name: 'the east cherry', x0: -44, x1: 44, tree: true, life: 'its crown breathes; petals fall; the lookout chimes glint as you come' }),
    ...at(P.east, { name: 'the hedge arch to Clover Hills', x0: -44, x1: 38, life: 'it breathes; its clover flowers light up as you come' }),
    ...at(P.bush, { name: 'the bush the shy Mochi hides behind', x0: -24, x1: 24, low: true, life: 'it rustles as you pass and breathes a little' }),
    ...L.BOULDERS.map((x) => ({ x, name: 'the old boulders (ore)', x0: -30, x1: 26, low: true, life: 'dew glints on the moss; the flower on top sways' })),
    ...L.FALLEN.map((x) => ({ x, name: 'the fallen cherry bough (wood)', x0: -36, x1: 36, low: true, life: 'its last petals drop off now and then' })),
    ...L.LAMPS.map((x) => ({ x, name: 'a flower lamp', x0: -8, x1: 8, props: [[-5, -70, 5, 0]], life: 'it sways on its stem and glows at dusk' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = (map) => layoutOf(map).TREES;

// Where each kind of gathering spot belongs (2026-12-02, the player: "place gathering spots, trees, ores, fishing in a
// fitting place, not just placing them randomly"). Each spot draws its own place, so these are the rules for where that
// place can be: ore and herbs on the open field, wood under a cherry (a bough fallen from it), honey under the hive
// where it drips, fruit on a cherry's bough, a moonpetal up a bough, fish at the jetty's end.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const field = { y: L.GY, x0: 60, x1: (L.POND?.lip0 ?? L.WIDTH) - 20 };
  out.push({ kind: 'ore', ...field, name: 'old boulders on the open field' });
  out.push({ kind: 'herb', ...field, name: 'a clover patch on the field' });
  for (const [x] of L.TREES) out.push({ kind: 'wood', y: L.GY, x0: x - 140, x1: x + 140, name: 'a bough fallen from a cherry' });
  if (L.HIVE) out.push({ kind: 'honey', y: L.GY, x0: L.HIVE.x - 24, x1: L.HIVE.x + 24, name: 'under the hive, where the honey drips' });
  for (const [x0, x1, y] of L.BOUGHS) {
    out.push({ kind: 'fruit', y, x0: x0 + 8, x1: x1 - 8, name: "a cherry's laden bough" });
    out.push({ kind: 'herb', y, x0: x0 + 8, x1: x1 - 8, name: "a moonpetal up a cherry's bough" });
  }
  if (L.POND?.jetty) out.push({ kind: 'fish', y: L.GY - 8, x0: L.POND.jetty[0] + 20, x1: L.POND.jetty[1], name: "the jetty's end over the pond" });
  return out;
}

// The far view's layers (index.js drawPetalBack paints them; tests/alive.test.js: a far view has depth and life),
// far to near, `f` how much each moves with you, `life` what lives in it.
export const BACK = [
  { name: 'sky', f: 0, life: 'soft sun rays turning slowly' },
  { name: 'far mountains, the palace, the canyon cliffs', f: 0.05, life: null },
  { name: 'patchwork flower fields, Sprout and Clover Hills', f: 0.12, life: 'chimney smoke rising straight up, lit windows at dusk, a balloon going up, twinkles on the flower rows' },
  { name: 'blossom groves and the stream', f: 0.22, life: "the stream's glints running along it, fireflies' lights at night" },
  { name: 'the wildflower band behind the field', f: 0.4, life: 'tall flowers swaying, soft bushes breathing' },
];
