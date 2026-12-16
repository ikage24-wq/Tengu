// Where everything in Ember Crag stands, read from its map (data/maps/crag.js, and any layout edited in Tengu Studio laid
// over it). Nothing here is a position of its own: her tools, the warriors' things and the homes are the map's `scenery`,
// every ledge is one of its platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.stove, map.bench, map.gacha,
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

const SLICE = 220; // about how long one stretch of street is
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind && s.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, pts: p.pts, p }));
  const put = (x) => (x == null ? null : { x, y: groundY(x) });
  const n = Math.max(1, Math.round(map.width / SLICE));
  const slices = Array.from({ length: n }, (_, k) => {
    const [a, b] = [Math.round((map.width * k) / n), Math.round((map.width * (k + 1)) / n)];
    return { x: a, w: b - a, prof: [[-24, groundY(a - 24)], ...T.filter(([x]) => x > a - 23 && x < b + 23).map(([x, y]) => [x - a, y]), [b - a + 24, groundY(b + 24)]].map(([x, y]) => [Math.round(x), Math.round((y - GY) * 100) / 100]) };
  });
  const spring = (art) => (map.springs ?? []).find((s) => s.art === art) ?? null;
  const pots = plat('crucible').sort((a, b) => a.x - b.x);
  return {
    WIDTH: map.width, H: map.height, GY, groundY, TERRAIN: T, SLICES: slices,
    // the anvil's face: the high flat of the street
    FACE: T.slice(1).map((p, i) => [T[i][0], p[0], p[1], T[i][1]]).filter(([, , a, b]) => a === b).sort((a, b) => a[2] - b[2])[0] ?? null,
    DUMMIES: of('dummy'), RACK: one('rack'), SHIELD: plat('shield')[0] ?? null, SHIELDSPRING: spring('shield'),
    HELMET: one('helmet'), HORNS: plat('horn').sort((a, b) => a.x - b.x), DOME: plat('dome')[0] ?? null,
    GAUNTLET: one('gauntlet'), FIST: plat('fist')[0] ?? null, FILE: plat('file')[0] ?? null,
    TONGS: one('tongs'), RUNGS: plat('rung'), INGOT: plat('ingot')[0] ?? null, CHAIN: plat('chain')[0] ?? null,
    SWORD: one('sword'), ROCK: plat('rock')[0] ?? null, GUARD: plat('guard')[0] ?? null, POMMEL: plat('pommel')[0] ?? null, HEARTH: one('hearth'),
    BOARD: one('board'), THIMBLE: one('thimble'), TANKARD: one('tankard'),
    HANDLE: plat('handle')[0] ?? null, HEAD: plat('face')[0] ?? null, TORA: one('tora'),
    POTS: pots, RAIL: pots.length ? { x0: pots[0].x - 14, x1: Math.max(...pots.map((p) => p.x + p.w + (p.p.drift?.dx ?? 0))) + 12 } : null,
    FORGE: one('forge'), BACK: plat('back')[0] ?? null, WING: plat('wing')[0] ?? null, TAIL: plat('tail')[0] ?? null, JOINT: plat('joint')[0] ?? null, BITS: of('bits'),
    STOVE: put(map.stove), BENCH: put(map.bench), GACHA: put(map.gacha),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: map.lamps ?? [], DOORS: Object.fromEntries(map.portals.map((p) => [p.id, { ...p, kind: p.art?.kind, light: p.art?.light }])),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the street's own things.
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  const t = L.TONGS;
  const tongs = t ? { y: L.groundY(t.x) } : null;
  return [
    ...L.DUMMIES.map((d) => ({ x: d.x, y: d.y, name: 'a dummy on a spring', x0: -16, x1: 16, life: 'it boings as you pass, and takes its time to stop' })),
    ...s(L.RACK, { name: 'the pincushion', x0: -30, x1: 30, life: 'glints run up the blades stuck in it' }),
    ...s(L.SHIELD && { x: L.SHIELD.mid, y: L.groundY(L.SHIELD.mid) }, { name: 'the bouncing shield', x0: -40, x1: 40, life: 'its hide booms and shivers when you land' }),
    ...s(L.HELMET, { name: 'the Warrior Hall', x0: -150, x1: 150, doors: [[-25, -86, 25, 0]], signs: [[-110, -162, 110, -128]], life: 'its plume breathes; lights move behind its eyes' }),
    ...s(L.GAUNTLET, { name: "Rowan's gauntlet", x0: -80, x1: 80, doors: [[-24, -80, 24, 0]], life: 'a finger drums on the file; it lifts to you' }),
    ...(tongs ? [-1, 1].map((d) => ({ x: t.x + (d * t.foot) / 2, y: tongs.y, name: "a foot of the First Smith's tongs", x0: -12, x1: 12, back: true, life: 'it ticks as the bar warms it' })) : []),
    ...L.LAMPS.filter((l) => l.art === 'brazier').map((l) => ({ x: l.x, y: L.groundY(l.x), name: 'a brazier', x0: -20, x1: 20, life: 'its fire dances' })),
    ...s(L.HEARTH, { name: 'the hearth', x0: -52, x1: 52, life: 'its fire dances; the coals glow in turn' }),
    ...s(L.BOARD, { name: "Posy's party board", x0: -42, x1: 42, signs: [[-42, -118, 42, -92]], life: 'its notes lift in the warm air' }),
    ...s(L.THIMBLE, { name: 'the thimble house', x0: -56, x1: 56, doors: [[-18, -66, 18, 0]], life: 'smoke rings come out of its pipe' }),
    ...s(L.STOVE, { name: 'the stove', x0: -28, x1: 28, life: 'the pot boils and lifts its lid' }),
    ...s(L.TORA, { name: "Tora's Forge", x0: -184, x1: 108, signs: [[-70, -138, 70, -112]], life: 'the fire breathes; sparks fly off the anvil' }),
    ...s(L.BENCH, { name: 'the craft bench', x0: -46, x1: 46, life: 'a drill turns by itself; its lamp flickers' }),
    ...s(L.GACHA, { name: 'the capsule machine', x0: -28, x1: 28, life: 'its capsules tumble in the globe' }),
    ...s(L.FORGE, { name: 'the Great Forge', x0: -354, x1: 120, life: 'she sleeps: her fire breathes low, her wing hangs; the cores open her eye; the wind wakes her' }),
    ...L.BITS.map((b) => ({ x: b.x, y: b.y, name: ['a heap of horseshoes', 'two sacks of coal', 'a nail bent into a bench', 'a tub of daisies', 'a bundle of bar'][b.k ?? 0], x0: -32, x1: 32, low: true, life: 'embers drift past it' })),
    ...s(L.TANKARD, { name: 'the tankard house', x0: -50, x1: 64, doors: [[-20, -70, 16, 0]], life: 'its lid lifts and suds come out: somebody is in the bath' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;
export function sourcesOf(map) {
  const L = layoutOf(map);
  const first = Math.min(L.WIDTH, ...L.DUMMIES.map((d) => d.x));
  return [{ kind: 'ore', y: L.GY, x0: (L.DOORS.south?.x ?? 0) + 90, x1: first - 30, name: 'a seam of copper in the Training Yard' }];
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the evening-warm sky and its smoke rings', f: 0.012, life: 'smoke rings widen and fade; the stars come out' },
  { name: "the First Smith's far crags", f: 0.05, life: 'fire breathes in their cracks; smoke stands straight up' },
  { name: 'her shelf: pots, pans and irons the far town lives in', f: 0.13, life: 'a line of ore buckets goes by behind it; the pans swing, the kettle boils over; a trip hammer throws sparks; windows come on' },
  { name: 'the slag bank behind the street', f: 0.3, life: 'molten iron runs down its channel; embers drift up' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 48;
export const DOOR_CLEAR = 44;
