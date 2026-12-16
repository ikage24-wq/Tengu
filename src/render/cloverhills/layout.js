// Where everything on Clover Hills stands, read from its map (data/maps/meadow2.js, and any layout edited in Tengu Studio
// laid over it): nothing here is a position of its own. The art (index.js), the checks and the tests read this.
//   layoutOf(map)  everything the art needs, worked out once per version of the map's data
//   groundOf(map)  (x) => the field's height there (over the cellar: its roof)
//   thingsOf(map)  what stands about, for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
// (only where the ropes and springs are: a ride writes its own place on them every frame)
const keyOf = (m) => JSON.stringify([m.width, m.height, m.groundY, m.terrain, m.water, m.platforms, m.ropes, m.lamps, m.portals, m.scenery, m.nodes, (m.ziplines ?? []).map((z) => [z.x1, z.y1, z.x2, z.y2, z.hang]), (m.springs ?? []).map((q) => [q.x, q.y, q.up, q.kind])]);

export const groundOf = (map) => {
  const t = map.terrain ?? [[0, map.groundY], [map.width, map.groundY]];
  const roof = map.platforms.find((p) => p.art === 'roof');
  return (x) => {
    if (roof && x >= roof.x && x <= roof.x + roof.w + 1) return roof.y;
    if (x <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0] || 1);
    return t[t.length - 1][1];
  };
};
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
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => [p.x, p.x + p.w, p.y]);
  const roof = map.platforms.find((p) => p.art === 'roof');
  const pond = (map.water ?? []).find((q) => q.kind === 'pond');
  const hay = plat('hay').sort((a, b) => b[2] - a[2]);
  const fy = roof ? roof.y : map.groundY;
  return {
    groundY: groundOf(map), WIDTH: map.width, HEIGHT: map.height, FY: fy,
    CELLAR: roof ? { x0: roof.x, x1: roof.x + roof.w + 1, top: fy + 52, floor: map.groundY } : null,
    HAY: hay,
    HILL: hay.length ? hillOf(hay, fy) : null,
    LOFT: plat('loft')[0] ?? null,
    STAGE: plat('stage')[0] ?? null, SAIL: plat('sail')[0] ?? null, BASKET: plat('basket')[0] ?? null,
    CRATES: plat('crates'), CARROT: plat('carrot')[0] ?? null, JETTY: plat('jetty')[0] ?? null,
    TROLLEY: map.platforms.find((p) => p.art === 'trolley') ?? null,
    POND: pond ? { x1: pond.x1, x2: pond.x2, water: pond.y } : null,
    BARN: of('barn')[0] ?? null, MILL: of('mill')[0] ?? null, WHEEL: of('wheel')[0] ?? null,
    SCARECROW: of('scarecrow')[0]?.x ?? null, WASHING: of('washing')[0] ?? null,
    SPRING: of('spring')[0] ?? null, BOOTS: of('boots')[0] ?? null, OLDWHEELS: of('oldwheel'), FORKS: of('fork'),
    SKEPS: of('skeps'), LOGS: of('logs'), BERRIES: of('berries'), CROPS: of('crop'), SOCKS: of('socks')[0] ?? null,
    PROPS: of('prop').map((s) => s.x), NICHES: of('niche').map((s) => s.x),
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    HATCHES: roof ? (map.ropes ?? []).filter((r) => r.top === roof.y).map((r) => r.x) : [],
    POSTS: (map.lamps ?? []).filter((l) => l.art === 'post').map((l) => l.x),
    LANTERNS: (map.lamps ?? []).filter((l) => l.art === 'lantern').map((l) => [l.x, l.y]),
    ZIP: map.ziplines?.[0] ?? null,
    BALES: (map.springs ?? []).filter((s) => s.art === 'bale'),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y, ...p.art })),
  };
}
// The hay hill's outline: round every shelf's outer end, bellying out between them, spreading at the foot.
// { left, right }: each from the top down, [x, y]; the foot is as wide as the hill gets.
function hillOf(hay, foot) {
  const mid = (hay.at(-1)[0] + hay.at(-1)[1]) / 2;
  const side = (s) => {
    // (the shelves that reach this side's edge: each one further out than every shelf above it)
    const ends = [];
    for (const q of [...hay].reverse()) {
      const e = s < 0 ? q[0] : q[1];
      if (!ends.length || (e - ends.at(-1)[0]) * s > 0) ends.push([e, q[2]]);
    }
    const out = [];
    ends.forEach(([x, y], i) => {
      out.push([x - s * 4, y - 2]);
      const [nx, ny] = ends[i + 1] ?? [x + s * 44, foot];
      const d = ny - y;
      out.push([x + s * 7, y + d * 0.16], [x + s * ((nx - x) * s * 0.42 + 9), y + d * 0.5], [nx + s * 1, ny - d * 0.14]);
    });
    const [lx] = out.at(-1);
    out.push([lx + s * 12, foot + 4]);
    return out;
  };
  return { mid, left: side(-1), right: side(1), top: hay.at(-1)[2], foot };
}

export function thingsOf(map) {
  const L = layoutOf(map);
  const one = (q, t) => (q == null ? [] : [{ x: typeof q === 'number' ? q : q.x, ...t }]);
  const door = (id) => map.portals.find((p) => p.id === id)?.x;
  return [
    ...one(door('west'), { name: 'the two sheaves over the way to Petal Meadow', x0: -44, x1: 62, life: 'their heads of grain nod, and lean apart as you come' }),
    ...one(L.SCARECROW, { name: 'the scarecrow in stolen left socks', x0: -22, x1: 22, foot: [-4, 4], life: 'its head turns to follow you' }),
    ...L.BERRIES.map((q) => ({ x: q.x, name: 'the strawberry bed', x0: -36, x1: 36, low: true, life: 'berries wobble as you pass' })),
    ...one(L.WASHING?.x, { name: 'the first washing post', x0: -5, x1: 5, life: 'the washing on its line swings when you run past' }),
    ...one(L.WASHING?.to, { name: 'the last washing post', x0: -5, x1: 5, life: 'a peg with no sock on it turns on the line' }),
    ...(L.CELLAR ? L.CROPS : []).filter((q) => !L.HILL || q.x < L.HILL.left.at(-1)[0] - 10 || q.x > L.HILL.right.at(-1)[0] + 10).map((q) => ({ x: q.x, name: `the ${q.veg}'s little top`, y: L.FY, x0: -13, x1: 13, life: 'it shivers as you pass, and so does the giant root under it' })),
    ...one(L.BARN, { name: 'the big barn', x0: -(L.BARN?.w ?? 0) / 2, x1: (L.BARN?.w ?? 0) / 2, y: L.BARN?.foot, life: 'its doors jump when someone stamps inside, and it snorts' }),
    ...L.SKEPS.map((q) => ({ x: q.x, name: 'the straw beehives', x0: -34, x1: 34, y: q.foot, life: 'two bees go out and come home' })),
    ...one(L.WHEEL?.x, { name: 'the water wheel', x0: -50, x1: 50, life: 'it turns under the falling water and hauls the trolley' }),
    ...one(L.MILL, { name: 'the windmill', x0: -46, x1: 46, life: 'tied down: the washing on its sails drips, and its ropes creak' }),
    ...L.BALES.map((q) => ({ x: q.x, name: 'the springy round bale', y: q.y, x0: -22, x1: 22, low: true, life: 'it squashes under you and throws you up the hill' })),
    ...one(L.SPRING, { name: 'the split rock the spring comes out of', x0: -34, x1: 34, foot: [0, 0], life: 'water wells up in it and runs away down the hollow log' }),
    ...L.LOGS.map((q) => ({ x: q.x, name: 'the log pile', x0: -30, x1: 30, low: true, life: 'a log settles when you land by it' })),
    ...L.POSTS.map((x) => ({ x, name: 'a lantern hung on a pitchfork', x0: -10, x1: 10, life: 'it swings a little; its flame wakes at dusk' })),
    ...one(L.SOCKS, { name: 'the hoard of left socks', x0: -44, x1: 44, y: L.SOCKS?.foot, low: true, life: 'a sock slides off the heap now and then' }),
    ...one(door('east'), { name: 'the hay cart stood on end, the way to Pastel Harbor', x0: -44, x1: 44, life: 'its wheels creak round as you come' }),
  ];
}
export const xOf = (t) => t.x;
export const TREES = [];
export const treesOf = () => [];

export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const t = map.terrain;
  for (let i = 1; i < t.length; i++) {
    const [[a, y], [b, y1]] = [t[i - 1], t[i]];
    if (y !== y1 || b - a < 60) continue;
    const under = L.CELLAR && y === L.CELLAR.floor;
    if (under) {
      out.push({ kind: 'ore', y, x0: a + 12, x1: b - 12, name: "stones dug out of the cellar's wall" });
      continue;
    }
    out.push({ kind: 'herb', y, x0: a + 8, x1: b - 8, name: 'clover on the field' });
    out.push({ kind: 'fiber', y, x0: a + 8, x1: b - 8, name: 'flax on the field' });
  }
  for (const q of L.LOGS) out.push({ kind: 'wood', y: L.groundY(q.x), x0: q.x - 34, x1: q.x + 34, name: 'the log pile' });
  for (const q of L.BERRIES) out.push({ kind: 'fruit', y: L.groundY(q.x), x0: q.x - 40, x1: q.x + 40, name: 'the strawberry bed' });
  for (const q of L.SKEPS) out.push({ kind: 'honey', y: q.foot, x0: q.x - 34, x1: q.x + 34, name: 'the straw beehives' });
  for (const [x0, x1, y] of L.HAY) out.push({ kind: 'herb', y, x0: x0 + 10, x1: x1 - 10, name: 'a moonbell that came in with the hay' });
  if (L.JETTY) out.push({ kind: 'fish', y: L.JETTY[2], x0: L.JETTY[0], x1: L.JETTY[1], name: "the boards at the bridge's edge" });
  return out;
}

// The far view, far to near: `f` how much each slides with you, `life` what lives in it.
export const BACK = [
  { name: 'a deep summer sky and its heaped white clouds, standing still', f: 0.03, life: 'the sun shimmers; the moon and stars at night' },
  { name: 'far hills, sewn together like a quilt', f: 0.1, life: 'cloud shade lies on them; a lit window at night' },
  { name: 'nearer quilt hills, their hedges the stitches', f: 0.22, life: "a farmhouse's smoke goes up dead straight; a hay wagon crawls along the lane" },
  { name: 'the wheat behind the path, half of it cut and stooked', f: 0.42, life: 'light runs over the ears' },
];
