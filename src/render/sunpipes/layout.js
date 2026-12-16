// Where everything in the Crystal Cave stands, read from its map (data/maps/cave.js, and any layout edited in Tengu Studio
// laid over it). Nothing here is a position of its own: the things are the map's `scenery` (the pipes and the great
// crystals too: `run` and `beam`, each a list of points), every ledge is one of its platforms by its `art`, a shelf by what
// is `on` it.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.terrain, map.water, map.platforms, map.ropes, map.updrafts, map.lamps, map.portals, map.scenery, map.nodes]);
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
export const ROOF = 150; // how far down the roof comes
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((q) => q.kind === kind && q.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => all(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, x1: p.x + p.w, mid: p.x + p.w / 2, y: p.y, on: p.on, c: p.c, p, wall: p.x <= 0 ? -1 : p.x + p.w >= map.width ? 1 : 0 }));
  const shelves = plat('shelf');
  const of = (on) => shelves.find((t) => t.on === on) ?? null;
  const line = (q) => ({ ...q, x0: Math.min(...q.pts.map((p) => p[0])), x1: Math.max(...q.pts.map((p) => p[0])), y0: Math.min(...q.pts.map((p) => p[1])), y1: Math.max(...q.pts.map((p) => p[1])) });
  const floors = [...shelves, ...plat('pipe'), ...plat('slab')];
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { id: p.id, x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const n = Math.max(1, Math.round(map.width / SLICE));
  const u = (map.updrafts ?? [])[0];
  const roofs = (x, y) => floors.filter((f) => x >= f.x && x <= f.x1 && f.y < y - 20).sort((a, b) => b.y - a.y)[0] ?? null;
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    SHELVES: shelves, of, PIPES: plat('pipe'), SLABS: plat('slab'), DOCK: plat('dock')[0] ?? null, CHANDELIER: plat('chandelier')[0] ?? null,
    FLOORS: floors, roofs,
    CRACK: one('crack'), BATS: one('bats'), FUNNEL: one('funnel'), TUB: one('tub'), LOUNGER: one('lounger'), SKIES: all('sky'), CANDLES: one('candles'), ORGAN: one('organ'), BALL: one('ball'), SHADOW: one('shadow'),
    BOARDS: all('board'), BUCKET: one('bucket'), TANK: one('tank'), GAUGE: one('gauge'), BED: one('bed'), WORKS: one('works'), CABINET: one('cabinet'), STREET: one('street'),
    SUNFLOWERS: one('sunflowers'), EMPTIES: one('empties'), FOUNTAIN: one('fountain'), OURS: one('ours'), BORROWED: one('borrowed'),
    RUNS: sc.filter((q) => q.kind === 'run').map(line), BEAMS: sc.filter((q) => q.kind === 'beam').map(line),
    DRAUGHT: u ? { x: u.x, w: u.w, top: u.top, bottom: u.bottom } : null,
    LAKE: (map.water ?? [])[0] ?? null,
    LADDERS: (map.ropes ?? []).filter((r) => !r.plug).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    PLUGS: (map.ropes ?? []).filter((r) => r.plug).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom, n: r.plug })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y ?? groundY(q.x), night: q.night })),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things; `low`: you walk over it.
export const DOOR = 46; // half a doorway's width
export const BOARD = { w: 90, top: -104, foot: -56 };
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.FUNNEL, { name: 'the funnel', x0: -62, x1: 62, back: true, life: 'daylight pours into it and swirls round' }),
    ...s(L.TUB, { name: 'the bath of sunshine', x0: -52, x1: 60, back: true, life: 'it bubbles over; a duck goes round in it' }),
    ...s(L.LOUNGER, { name: 'the sun lounger', x0: -32, x1: 32, back: true, life: 'its parasol turns' }),
    ...L.SKIES.map((k) => ({ x: k.x, y: k.y, name: `the jar of ${k.say.toLowerCase()}`, x0: -40, x1: 40, back: true, signs: [[-34, -22, 34, -4]], life: 'a small sky goes by inside it' })),
    ...s(L.CANDLES, { name: 'the borrowed candles', x0: -96, x1: 96, back: true, signs: [[-30, -132, 30, -108]], life: 'their flames lean as you pass, and wax runs' }),
    ...s(L.ORGAN, { name: 'the light organ', x0: -112, x1: 112, back: true, life: 'its colours go up and down in their pipes' }),
    ...s(L.SHADOW, { name: 'the thing on the wall', x0: -70, x1: 84, back: true, life: 'something terrible turns round on the wall; it is a duck' }),
    ...L.BOARDS.map((b) => ({ x: b.x, y: b.y, name: `the board: ${b.say}`, x0: -34, x1: 34, back: true, signs: [[-BOARD.w / 2, BOARD.top, BOARD.w / 2, BOARD.foot]], life: 'its little lamp swings' })),
    ...s(L.BUCKET, { name: 'the bucket', x0: -12, x1: 12, back: true, life: 'light drips into it' }),
    ...s(L.TANK, { name: 'the tank', x0: -138, x1: 138, back: true, life: 'light slops about in it, and goes down when the plug is out' }),
    ...s(L.GAUGE, { name: 'the gauge', x0: -24, x1: 24, back: true, life: 'its needle trembles' }),
    ...s(L.BED, { name: "Prismaris's bed", x0: -92, x1: 146, back: true, life: 'a mobile of stars turns over it' }),
    ...s(L.WORKS, { name: 'the bottling line', x0: -150, x1: 150, back: true, life: 'it fills one day after another, and puts the lid on' }),
    ...s(L.CABINET, { name: 'the nightlights that would not do', x0: -78, x1: 78, back: true, life: 'each has its own blink' }),
    ...s(L.STREET, { name: 'a piece of somebody else\'s street', x0: -70, x1: 70, back: true, life: 'moths of light go round its lamp' }),
    ...s(L.SUNFLOWERS, { name: 'the sunflowers', x0: -84, x1: 84, back: true, life: 'they turn to look at whatever is brightest; or you' }),
    ...s(L.EMPTIES, { name: 'the empties', x0: -58, x1: 58, back: true, life: 'a last drop of light rolls round one of them' }),
    ...s(L.OURS, { name: "the octopuses' own jars", x0: -62, x1: 62, back: true, signs: [[-26, -92, 26, -70]], life: 'glow-worms go up and down in them' }),
    ...s(L.BORROWED, { name: 'the borrowed lamps', x0: -100, x1: 100, back: true, signs: [[-54, -158, 54, -132]], life: 'a lighthouse lamp turns on top of the heap' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const on = (k, kind, a, b, name, more = {}) => { const t = L.of(k); if (t) out.push({ kind, y: t.y, x0: t.x + a, x1: t.x + b, name, ...more }); };
  on('candles', 'ore', 390, 490, 'the bare rock past the candles');
  on('springs', 'ore', 250, 370, 'the warm rock by the springs tunnel');
  on('bed', 'herb', 340, 460, 'the dark past the end of his bed');
  on('lights', 'herb', 390, 480, 'the damp end of the nightlight shelf');
  on('tank', 'herb', 150, 290, 'under the drips of the tank');
  if (L.DOORS.boss) out.push({ kind: 'ore', y: L.DOORS.boss.y, x0: L.DOORS.boss.x + 90, x1: L.DOORS.boss.x + 170, name: 'the rock by the old throne' });
  if (L.LAKE) out.push({ kind: 'herb', night: true, y: L.GY, x0: L.LAKE.x1 - 190, x1: L.LAKE.x1 - 70, name: 'the shore of the lake' });
  if (L.DOCK) out.push({ kind: 'fish', y: L.DOCK.y, x0: L.DOCK.mid, x1: L.DOCK.x1, name: 'the end of the crystal that leans over the lake' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the inside of the hill, with the light coming through it', f: 0, life: 'it brightens when the sun comes round; in the dark, a sleeper made of glow-worms breathes, and light runs along its fur' },
  { name: 'great crystals, far off', f: 0.07, life: 'a glint runs up one after another, and shafts of daylight wander over them' },
  { name: 'more of his pipes, slung from the roof', f: 0.16, life: 'light goes along them, and a lamp here and there swings' },
  { name: 'crystals and columns', f: 0.32, life: 'they are wet, and light slides down their folds, and dust of it comes down between' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 70;
export const DOOR_CLEAR = 60;
