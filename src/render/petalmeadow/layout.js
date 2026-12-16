// Where everything in Petal Meadow stands, read from its map (data/maps/meadow1.js, and any layout edited in Tengu
// Studio laid over it): nothing here is a position of its own. The art (index.js), the checks and the tests read this.
//   layoutOf(map)  everything the art needs, worked out once per version of the map's data
//   groundOf(map)  (x) => the ground's height there
//   thingsOf(map)  what stands about, for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { cr } from '../bossart/kit.js';

const cache = new WeakMap();
// (only where the ropes and springs are: a ride writes its own place on them every frame)
const keyOf = (m) => JSON.stringify([m.width, m.groundY, m.terrain, m.water, m.platforms, m.ropes, m.lamps, m.portals, m.scenery, m.nodes, (m.ziplines ?? []).map((z) => [z.x1, z.y1, z.x2, z.y2, z.hang]), m.updrafts, (m.springs ?? []).map((q) => [q.x, q.y, q.art])]);

export const groundOf = (map) => {
  const t = map.terrain ?? [[0, map.groundY], [map.width, map.groundY]];
  return (x) => {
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
  const groundY = groundOf(map);
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => [p.x, p.x + p.w, p.y]);
  const sleeper = of('sleeper')[0] ?? null;
  // the Sleeper's stem: up from its foot, arching over at the top to the back of her heavy head
  const gy = sleeper ? groundY(sleeper.x) : 0;
  const top = sleeper?.top;
  const rise = sleeper ? gy - top[1] : 0;
  const STEM = sleeper ? cr([[sleeper.x, gy + 4], [sleeper.x - 14, gy - rise * 0.26], [sleeper.x - 10, gy - rise * 0.55], [sleeper.x + 22, gy - rise * 0.85], top, [sleeper.head.x - 16, sleeper.head.y - 44], [sleeper.head.x - 4, sleeper.head.y - 8]], false, 10) : [];
  const stemX = (y) => {
    if (!STEM.length) return null;
    let best = STEM[0];
    for (const p of STEM.slice(0, 41)) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p;
    return best[0];
  };
  const pond = (map.water ?? []).find((q) => q.kind === 'pond');
  const nodes = map.nodes ?? [];
  return {
    groundY, WIDTH: map.width, STEM, stemX,
    HEAD: sleeper?.head ?? null, NECK: top ?? null,
    CUPS: plat('cup'), LEAVES: plat('leaf'), BELLS: plat('bell'),
    LOOKOUT: plat('lookout')[0] ?? null,
    PAD: plat('pad')[0] ?? null,
    POND: pond ? { x1: pond.x1, x2: pond.x2, water: pond.y } : null,
    VINES: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'snowdrop').map((l) => l.x),
    HIVE: of('hive')[0] ?? null,
    STAKE: of('stake')[0] ?? null,
    FOX: of('foxglove')[0]?.x ?? null,
    BUSH: of('bush')[0]?.x ?? null,
    TULIPS: of('tulip'), BLUEBELLS: of('bluebell'), CLOCKS: of('clock'),
    PUFFS: (map.springs ?? []).filter((q) => q.art === 'puff'),
    WARM: (map.updrafts ?? []).find((u) => u.kind === 'hivewarm') ?? null,
    THREAD: map.ziplines?.[0] ?? null,
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y, ...p.art })),
    WOOD: nodes.filter((n) => n.kind === 'wood').map((n) => [n.x, n.y]),
  };
}

export function thingsOf(map) {
  const L = layoutOf(map);
  const one = (x, t) => (x == null ? [] : [{ x, ...t }]);
  const door = (id) => map.portals.find((p) => p.id === id)?.x;
  return [
    ...one(door('west'), { name: 'the snowdrops over the way to Sprout Village', x0: -40, x1: 92, life: 'their bells light up and lift as you come' }),
    ...L.TULIPS.map((t) => ({ x: t.x, name: 'a giant tulip', x0: -12, x1: 12, life: 'asleep: it breathes, and its petals open a crack to peek as you pass' })),
    ...L.BLUEBELLS.map((t) => ({ x: t.x, name: 'the giant bluebell', x0: -9, x1: 9, life: 'its bells nod, one after another' })),
    ...L.CUPS.map(([a, b]) => ({ x: (a + b) / 2, name: 'a poppy', x0: -12, x1: 12, life: 'its cup gives under your feet and springs back; light shines through its petals' })),
    ...one(map.scenery.find((s) => s.kind === 'sleeper')?.x, { name: 'the Sleeper', x0: -18, x1: 18, life: 'she breathes, snores pollen, peeks when you come near, and sneezes when someone rides past her chin' }),
    ...one(L.STAKE?.x, { name: "the Sleeper's stake", x0: -7, x1: 7, life: 'it gives a hair with every nod it holds up' }),
    ...one(L.FOX, { name: 'the foxglove', x0: -12, x1: 12, life: 'its bells swing under you; the top one glows at night' }),
    ...one(L.BUSH, { name: 'the bush the shy Mochi hides behind', x0: -26, x1: 26, low: true, life: 'it rustles as you pass' }),
    ...L.CLOCKS.map((t) => ({ x: t.x, name: 'a dandelion clock', x0: -7, x1: 7, life: 'full, because nothing blows: a seed or two lets go and sinks straight down; they all fly once the wind is back' })),
    ...one(door('east'), { name: 'the clover arch to Clover Hills', x0: -40, x1: 40, life: 'its leaves fold at night, and open as you come' }),
    ...L.LAMPS.map((x) => ({ x, name: 'a snowdrop lamp', x0: -8, x1: 8, life: 'a firefly asleep in its bell: it wakes at dusk' })),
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
    out.push({ kind: 'ore', y, x0: a + 8, x1: b - 8, name: 'stones on a level drift' });
    out.push({ kind: 'herb', y, x0: a + 8, x1: b - 8, name: 'clover on a level drift' });
    out.push({ kind: 'fruit', y, x0: a + 8, x1: b - 8, name: 'a young cherry in the petals' });
    out.push({ kind: 'wood', y, x0: a + 8, x1: b - 8, name: 'a young tree in the petals' });
  }
  if (L.HIVE) out.push({ kind: 'honey', y: L.groundY(L.HIVE.x), x0: L.HIVE.x - 24, x1: L.HIVE.x + 24, name: 'under the hive, where the honey drips' });
  for (const [x0, x1, y] of [...L.LEAVES, ...L.CUPS]) {
    out.push({ kind: 'herb', y, x0: x0 + 8, x1: x1 - 8, name: 'a moonpetal up among the flowers' });
  }
  if (L.PAD) out.push({ kind: 'fish', y: L.PAD[2], x0: L.PAD[0] + 20, x1: L.PAD[1], name: "the lily pad's edge" });
  return out;
}

// The far view, far to near: `f` how much each slides with you, `life` what lives in it.
export const BACK = [
  { name: 'a late golden sky, the sun low behind everything', f: 0, life: 'its rays turn slowly; stars and the moon at night' },
  { name: 'giant flowers so far off they are only shapes in the glow', f: 0.1, life: null },
  { name: 'nearer ones, the light coming through their petals', f: 0.25, life: 'they breathe in their sleep; seeds hang in the light' },
  { name: 'the tall grass behind the path', f: 0.5, life: 'fireflies at night; it leans once the wind is back' },
];
