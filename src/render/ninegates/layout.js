// Where everything on the Fox Shrine Path stands, read from its map (data/maps/shrine.js, and any layout edited in Tengu
// Studio laid over it). Nothing here is a position of its own: the things are the map's `scenery`, every ledge is one of its
// platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.terrain, map.platforms, map.ropes, map.updrafts, map.lamps, map.portals, map.scenery, map.nodes]);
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
const SEVENS = 9; // how many gates stand in the one called SEVEN
// how tall the little gates are, that nobody can stand on
const SMALL = { 3: 84, 4: 98, 7: 104 };
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((q) => q.kind === kind && q.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => all(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, x1: p.x + p.w, mid: p.x + p.w / 2, y: p.y, p }));
  const tops = plat('gatetop');
  const gates = all('gate').map((g) => {
    const top = tops.filter((t) => g.x > t.x && g.x < t.x1 && t.y < g.y).sort((a, b) => b.y - a.y)[0];
    return { ...g, h: top ? g.y - top.y : SMALL[g.n] ?? 100, w: top?.w ?? 0, board: Math.max(top ? 36 : 11, (top ? g.y - top.y : 0) - 158), leg: top ? Math.round(top.w / 2 - 34) : g.n === 7 ? 0 : 30, top: top?.y ?? null };
  }).sort((a, b) => a.n - b.n);
  // SEVEN runs all the way up its flight of the stair
  const seven = gates.find((g) => g.n === 7);
  let SEVEN = null;
  if (seven) {
    const i = T.findIndex(([x]) => x >= seven.x);
    const [a, b] = [T[i - 1][0] + 8, T[i][0] - 8];
    SEVEN = { ...seven, x0: a, x1: b, each: Array.from({ length: SEVENS }, (_, k) => { const x = Math.round(a + ((b - a) * (k + 0.5)) / SEVENS); return { x, y: groundY(x) }; }) };
  }
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { id: p.id, x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const n = Math.max(1, Math.round(map.width / SLICE));
  const u = (map.updrafts ?? [])[0];
  const pads = plat('pad');
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    // the level stretches between the slopes
    FLATS: T.slice(1).map((b, i) => [T[i][0], b[0], b[1], T[i][1]]).filter((f) => f[2] === f[3]).map(([a, b, y]) => [a, b, y]),
    GATES: gates, SEVEN, TEN: one('ten'), TOPS: tops,
    LEAVES: plat('leaf'), PADS: pads, CROWN: pads.find((p) => p.p.crown) ?? pads.at(-1) ?? null,
    ROOF: plat('booth')[0] ?? null, STRAW: plat('straw')[0] ?? null, GREAT: plat('lantern')[0] ?? null, EAVES: plat('eaves')[0] ?? null,
    CEDARS: all('cedar').map((c) => ({ ...c, top: plat('cedar').find((t) => c.x > t.x && c.x < t.x1) ?? null })),
    MAPLE: one('maple'), BOARD: one('board'), ARROW: one('arrow'), EXCHANGE: one('exchange'), RACK: one('rack'), FOXES: all('fox'), CUPS: one('cups'),
    SHRINE: doors.sanctum ?? null,
    FIRE: u ? { x: u.x, w: u.w, top: u.top, bottom: u.bottom } : null,
    ROPES: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y ?? groundY(q.x), night: q.night })),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things; `low`: you walk over it.
export const PLAQUE = [34, 44]; // a gate's name board, wide and high
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.BOARD, { name: 'the pilgrims\' board', x0: -48, x1: 48, signs: [[-50, -128, 50, -46]], life: 'a little flame goes along under its words; its paper tags flutter' }),
    ...L.GATES.filter((g) => g.n !== 7).map((g) => ({ x: g.x, y: g.y, name: `gate ${g.n}`, x0: -g.leg - 14, x1: g.leg + 14, back: true, signs: [[-PLAQUE[0] / 2, -g.h + g.board, PLAQUE[0] / 2, -g.h + g.board + PLAQUE[1]]], life: 'its flame jumps down and follows you' })),
    ...(L.SEVEN ? L.SEVEN.each.map((g, k) => ({ x: g.x, name: `one of the gates called SEVEN ${k}`, x0: -6, x1: 6, foot: [-1, 1], back: true, life: 'its lantern lights as you go under' })) : []),
    ...s(L.TEN, { name: 'gate TEN', x0: -36, x1: 36, back: true, signs: [[-24, -104, 24, -66]], life: "it has a tail, and it wags; it'll have one of your flames" }),
    ...s(L.ARROW, { name: 'the signpost', x0: -8, x1: 8, signs: [[-40, -86, 40, -56]], life: 'it turns round to point the wrong way' }),
    ...s(L.EXCHANGE, { name: 'the exchange', x0: -74, x1: 74, back: true, signs: [[-60, -134, 60, -100]], life: 'a little flame stamps leaves, and hides when you come; the scales tip' }),
    ...s(L.MAPLE, { name: 'the Great Maple', x0: -92, x1: 92, back: true, life: 'money falls off it; its vault breathes open' }),
    ...s(L.RACK, { name: 'the purses', x0: -30, x1: 30, signs: [[-32, -100, 32, -78]], life: 'the purses swing; one of them hops' }),
    ...L.CEDARS.map((c) => ({ x: c.x, y: c.y, name: `sacred cedar ${c.k}`, x0: -58, x1: 58, back: true, life: 'its paper streamers sway; light comes down past it' })),
    ...L.FOXES.map((f) => ({ x: f.x, y: f.y, name: `stone fox ${f.k}`, x0: -20, x1: 20, life: 'it looks the other way when you do; nine flames make it smile' })),
    ...s(L.SHRINE, { name: 'the forgotten shrine', x0: -124, x1: 124, back: true, life: 'nine flames light it, and dance in a ring behind its paper doors' }),
    ...s(L.CUPS, { name: 'two cups', x0: -14, x1: 14, life: 'one of them is still warm' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: wild cherries in the wet of the gully and up in the second cedar; a seam by the great
// gate; moonlit flowers on top of the first cedar; a young maple by its mother; the shrine plum past the shrine.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const [c0, c1] = L.CEDARS;
  const gully = L.FLATS.find(([a, b]) => c0 && c0.x > a && c0.x < b);
  if (gully) out.push({ kind: 'fruit', y: gully[2], x0: L.FIRE.x + 30, x1: gully[1] - 10, name: 'the gully' });
  if (c1?.top) out.push({ kind: 'fruit', y: c1.top.y, x0: c1.top.x + 10, x1: c1.top.x1 - 10, name: 'the second cedar, up top' });
  if (c0?.top) out.push({ kind: 'herb', night: true, y: c0.top.y, x0: c0.top.x + 10, x1: c0.top.x1 - 10, name: 'the first cedar, up top' });
  const six = L.GATES.find((g) => g.n === 6);
  if (six) out.push({ kind: 'ore', y: six.y, x0: six.x - 110, x1: six.x + 126, name: 'the rock by the great gate' });
  if (L.MAPLE && L.EXCHANGE) out.push({ kind: 'wood', y: L.MAPLE.y, x0: L.EXCHANGE.x + 80, x1: L.MAPLE.x - 60, name: "the maple's own children" });
  if (L.FOXES[1] && L.DOORS.carnival) out.push({ kind: 'fruit', y: L.FOXES[1].y, x0: L.FOXES[1].x + 24, x1: L.DOORS.carnival.x - 60, name: 'the plum past the shrine' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the paper sky, its red sun and its gold clouds', f: 0, life: 'the gold clouds slide past each other' },
  { name: 'mountains, each a wash of one colour', f: 0.05, life: 'mist goes through them' },
  { name: 'the next hill, with its own path and its own gates', f: 0.14, life: "somebody's lantern goes up it, gate by gate" },
  { name: 'the near woods, crimson and gold', f: 0.3, life: 'the trees sway and let go of their leaves' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 70;
export const DOOR_CLEAR = 60;
