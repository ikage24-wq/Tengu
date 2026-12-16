// Where everything in the painted Sky Garden stands, read from its map (data/maps/sky.js, and any layout edited in Tengu
// Studio laid over it). Nothing here is a position of its own: a platform's `art` says what it is (an `isle` of cloud with
// its turf on, a `tuft` of cloud, the bottle's `garden` and its `glass` top, a bridge of `twigs`, a `leaf`, the `cork`, the
// `hammock`, the `dock`); the root and the rope of knotted leaves are its ropes, the bean its spring, the gust its updraft;
// what stands about is its `scenery`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
// (never what the game notes on the bean while it's used: it's the same map with somebody on it)
const still = (list, keys) => (list ?? []).map((o) => keys.map((k) => o[k]));
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.water, map.platforms, map.ropes, still(map.springs, ['x', 'y', 'up', 'w', 'art']), map.updrafts, map.lamps, map.portals, map.scenery, map.nodes]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  // (a short name for this version of it, for the pieces painted from it)
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  L.id = h.toString(36);
  cache.set(map, { key, L });
  return L;
}

// A line's height at x (the ground's terrain, or a floor's `pts`).
export function lineY(T, x) {
  if (x <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) {
    const [x1, y1] = T[i];
    if (x <= x1) {
      const [x0, y0] = T[i - 1];
      return x1 === x0 ? Math.min(y0, y1) : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return T[T.length - 1][1];
}
export const groundY = (L, x) => lineY(L.TERRAIN, x);

// The sizes the layout plans round: how thick the glass is, the pond's back rim, its water and its front lip over the
// turf; how deep an island and a tuft of cloud hang; the props' half widths.
export const GLASS = 12;
export const POND = { back: -9, surf: -5, lip: 3, deep: 34 };
export const DEEP = { isle: 62, small: 48, tuft: 26, star: 50 };
export const HALF = {
  sign: 27, decoy: 34, holes: 22, spoon: 18, hedge: 78, sunflowers: 62, wigs: 64, sock: 16, clocks: 34, nest: 24, melon: 24,
  watchbox: 34, moonflowers: 58, bean: 34,
};
const CLIMB_FOOT = 15;
const SPOT_HALF = 36;
const ONES = ['decoy', 'holes', 'spoon', 'hedge', 'sunflowers', 'wigs', 'sock', 'clocks', 'watchbox', 'moonflowers'];

// The bottle's own frame: `s` px along it from its base, `n` px up from its middle -> the map's.
function bottleOf(b) {
  if (!b) return null;
  const c = 1 / Math.hypot(1, b.lean);
  const k = b.lean * c;
  const at = (s, n) => [b.x + s * c - n * k, b.y - s * k - n * c];
  const s1 = b.body;
  const s2 = s1 + b.shoulder;
  const s3 = s2 + b.neck;
  const ease = (u) => u * u * (3 - 2 * u);
  // half how thick it is, `s` along it
  const half = (s) => (s <= s1 ? b.r : s >= s2 ? b.nr : b.r + (b.nr - b.r) * ease((s - s1) / b.shoulder));
  return { ...b, c, k, s1, s2, s3, at, half, angle: -Math.atan(b.lean) };
}
// The bottle's top (side 1) or its underside (-1) at x, `inset` px into its glass.
export function glassY(B, x, side, inset = 0) {
  let lo = 0;
  let hi = B.s3;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (B.at(m, side * (B.half(m) - inset))[0] < x) lo = m;
    else hi = m;
  }
  return B.at(lo, side * (B.half(lo) - inset))[1];
}

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, art: p.art, ...(p.pts && { pts: p.pts }), ...(p.small && { small: true }), ...(p.star && { star: true }), ...(p.hole && { hole: p.hole }) });
  const plat = (art) => map.platforms.filter((p) => p.art === art).map(span);
  const ropes = (art) => (map.ropes ?? []).filter((r) => r.art === art).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom }));
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y, c: l.c }));
  const w = (map.water ?? [])[0] ?? null;
  const garden = map.platforms.find((p) => p.art === 'garden');
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 100,
    TERRAIN: T,
    FLATS: [],
    GAP: w ? { x0: w.x1, x1: w.x2, y: w.y } : null,
    FISH: (SPOTS[map.id] ?? []).map((f) => ({ x: f.x, y: f.y, bx: f.bx }))[0] ?? null,
    BOTTLE: bottleOf(one('bottle')),
    GARDEN: garden ? { ...span(garden), p0: garden.pond[0], p1: garden.pond[1], py: lineY(garden.pts, garden.pond[0]) } : null,
    GLASSTOP: plat('glass')[0] ?? null,
    ISLES: plat('isle'),
    TUFTS: plat('tuft'),
    TWIGS: plat('twigs'),
    LEAVES: plat('leaf'),
    CORK: plat('cork')[0] ?? null,
    HAMMOCK: plat('hammock')[0] ?? null,
    DOCK: plat('dock')[0] ?? null,
    ROOT: ropes('root')[0] ?? null,
    KNOTS: ropes('knots')[0] ?? null,
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    BEAN: (map.springs ?? []).filter((s) => s.art === 'bean').map((s) => ({ x: s.x, y: s.y, up: s.up }))[0] ?? null,
    GUST: (map.updrafts ?? [])[0] ? { ...map.updrafts[0] } : null,
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    LABEL: one('label'),
    TALLY: one('tally'),
    MELON: one('melon'),
    POTS: one('pots'),
    NESTS: all('nest'),
    SIGNS: all('sign'),
    JARS: lamps('jar'),
    P: {},
  };
  for (const k of ONES) L.P[k] = one(k);
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 === x0 || y0 !== y1) continue;
    L.FLATS.push([x0, x1, y0]);
  }
  L.TOP = Math.min(...floorsUp(L).map((f) => f.y), GY);
  const on = (o) => o && (o.y = o.y ?? groundY(L, o.x));
  for (const o of [...Object.values(L.P), ...L.SIGNS, ...L.NESTS, L.MELON, L.POTS]) on(o);
  lock(L, map);
  return L;
}

// Every floor you stand on above the ground.
export function floorsUp(L) {
  return [...L.ISLES, ...L.TUFTS, ...L.TWIGS, ...L.LEAVES, ...[L.GARDEN, L.GLASSTOP, L.CORK, L.HAMMOCK, L.DOCK].filter(Boolean)];
}
// The floor right under (x, y), at or below it.
export function floorBelow(L, x, y) {
  let best = groundY(L, x);
  for (const f of floorsUp(L)) {
    const fy = f.pts ? lineY(f.pts, x) : f.y;
    if (x >= f.x0 && x <= f.x1 && fy >= y && fy < best) best = fy;
  }
  return best;
}

// The floors props may stand on (a floor that follows a line lends its flat stretches).
export function floorsOf(L) {
  const flat = (f) => (f.pts ? f.pts.slice(1).flatMap(([x, y], i) => (y === f.pts[i][1] ? [[f.pts[i][0], x, y]] : [])) : [[f.x0, f.x1, f.y]]);
  return [...L.FLATS.filter(([, , y]) => y <= L.GY), ...floorsUp(L).flatMap(flat)];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the ways out, the climbs' feet and tops,
// the bean, the gust's foot, the gathering spots, the fishing gap, the pond and each other. The painters draw where it
// says; `L.LOCKS` keeps what it did for the tests.
function lock(L, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} way out`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a climb's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a climb's top");
  }
  if (L.BEAN) {
    block(L.BEAN.x - HALF.bean, L.BEAN.x + HALF.bean, L.BEAN.y, 'the bean');
    for (const f of L.ISLES) if (f.hole) block(f.hole - 30, f.hole + 30, f.y, "the bean's hole");
  }
  if (L.GUST) block(L.GUST.x - L.GUST.w / 2, L.GUST.x + L.GUST.w / 2, L.GUST.bottom, "the gust's foot");
  for (const n of map.nodes ?? []) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  if (L.GAP) block(L.GAP.x0 - 10, L.GAP.x1 + 10, L.GY, 'the fishing gap');
  if (L.GARDEN) block(L.GARDEN.p0 - 6, L.GARDEN.p1 + 6, L.GARDEN.py, 'the pond');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y, pad: 2 });
  for (const k of ONES) add(k, L.P[k], HALF[k]);
  add('melon', L.MELON, HALF.melon);
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  L.NESTS.forEach((s, i) => add(`nest${i}`, s, HALF.nest));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    const g = o && got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  for (const k of ONES) L.P[k] = fix(k, L.P[k]);
  L.MELON = fix('melon', L.MELON);
  L.SIGNS = L.SIGNS.map((s, i) => fix(`sign${i}`, s));
  L.NESTS = L.NESTS.map((s, i) => fix(`nest${i}`, s));
}

// The ground things (on the floors), for the crowding and life checks: what each does, and when the garden's cover's blown.
const DOOR_THINGS = {
  cave: { name: 'the way down to the Crystal Cave, a cut geode half sunk in cloud', x0: -46, x1: 58, signs: [[-40, -112, 64, -88]], life: 'its crystals glint one after another and its glow breathes over the cloud' },
  theatre: { name: "Theatre Row's stage door, its curtain not quite shut", x0: -52, x1: 52, signs: [[-50, -126, 50, -100]], life: 'its bulbs light up in turn round the arch; the curtain stirs, and lifts as you come' },
  peak: { name: 'the way back to Frozen Peak, an arch of ice', x0: -50, x1: 50, signs: [[-50, -118, 50, -92]], life: 'cold air curls out along the cloud and its snow blows through' },
  starfall: { name: 'the way on to Starfall Heights, an arch the moonflowers have grown over', x0: -52, x1: 52, signs: [[-50, -122, 50, -96]], life: 'star dust falls slowly through it; its flowers open at night' },
};
const PROP_THINGS = {
  decoy: ['the decoy bush: a broom in a pot, painted green, with a card on it: STILL HERE', 'its painted bristles shiver as you pass and a drop of paint runs down and falls'],
  holes: ['an empty hole in the bed with its name stake still by it', 'crumbs of soil slide in at its edge; the stake rocks when you pass'],
  spoon: ['the spoon the garden dug its way out with, stood in the heap', 'it wobbles and rings when you pass, and the light runs up it'],
  hedge: ['a long hedge with cloud pinned all over it, hiding', 'its cloud slips when you come by and is pulled straight again; found out, it bursts into flower'],
  sunflowers: ['three sunflowers pretending to look at the sun', 'their heads follow you round and whip back to the sun when you turn to them'],
  wigs: ['two round trees in cloud wigs', 'a wig slides off as you walk under and the tree catches it; their crowns sway in the gusts'],
  sock: ['the windsock that gives the Roost its name', 'it hangs, fills and swings round in every gust'],
  clocks: ['a clump of dandelion clocks', 'their fluff lets go in the gusts and when you run by, and grows back'],
  watchbox: ["Rowan's watch box", 'its lantern swings and its pennant lifts in the gusts'],
  moonflowers: ['a trellis of moonflowers', 'their trumpets open at night and while the garden is out, one after another'],
};
const SIGN_NAMES = { bean: 'DO NOT WATER', lawn: 'LOST, ONE LAWN', cloud: 'JUST A CLOUD' };
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const t = DOOR_THINGS[d.kind];
    if (t) out.push({ x: d.x, y: d.y, ...t, foot: [Math.max(t.x0, -d.x), Math.min(t.x1, L.WIDTH - d.x)] });
  }
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  for (const [k, [name, life]] of Object.entries(PROP_THINGS)) put(L.P[k], HALF[k], name, life, ['holes', 'spoon'].includes(k) ? { low: true } : {});
  for (const n of L.NESTS) put(n, HALF.nest, "a Moon-Paint Duck's nest, the owner out painting", 'its down stirs in the wind and a feather lifts and falls back', { low: true });
  put(L.MELON, HALF.melon, 'a melon having a lie-down in a hammock of bindweed', 'the hammock swings it slowly and creaks lower when you get in', { low: true });
  for (const s of L.SIGNS) put(s, HALF.sign, `a notice the garden wrote: ${SIGN_NAMES[s.say]}`, 'it rocks on its post when you brush by and stirs in the gusts');
  if (L.BEAN) out.push({ x: L.BEAN.x, y: L.BEAN.y, name: 'the bean in its bed', x0: -HALF.bean, x1: HALF.bean, low: true, life: 'its sprout peeps up, looks round and ducks; watered, it shoots up out of sight' });
  return out;
}
export const TREE_REACH = 34;
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: cloudberries on the bottle's flat beds and on the garden's own islands; wood among the
// trees in wigs; cotton on the cloud floor; herbs on the terrace's turf and the little island out west; fishing through
// the gap in the cloud.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const [x0, x1, y] of floorsOf({ ...L, FLATS: [], ISLES: [], TUFTS: [], TWIGS: [], LEAVES: [], GLASSTOP: null, CORK: null, HAMMOCK: null, DOCK: null })) out.push({ kind: 'fruit', y, x0, x1, name: "one of the bottle's beds" });
  for (const f of L.ISLES) {
    out.push({ kind: 'fruit', y: f.y, x0: f.x0 + 20, x1: f.x1 - 20, name: "the garden's own turf" });
    out.push({ kind: 'herb', y: f.y, x0: f.x0 + 20, x1: f.x1 - 20, name: "the garden's own turf" });
    if (L.P.wigs && f.y === L.P.wigs.y) out.push({ kind: 'wood', y: f.y, x0: f.x0 + 20, x1: f.x1 - 20, name: 'among the trees in wigs' });
  }
  out.push({ kind: 'fiber', y: L.GY, x0: 0, x1: L.GAP?.x0 ?? L.WIDTH, name: 'cotton growing out of the cloud floor' });
  if (L.DOCK) out.push({ kind: 'fish', y: L.DOCK.y, x0: L.DOCK.x0, x1: L.DOCK.x1, name: 'the little dock over the gap in the cloud' });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky: warm at the foot, deep blue over the terrace, the stars out early up there', f: 0, life: 'the stars twinkle; high thin cloud slides over' },
  { name: 'the far clouds: great towers standing in the haze, Frozen Peak\'s tip between them', f: 0.05, life: 'they drift past each other and their lit sides warm and cool' },
  { name: 'the far garden: more of it, on islands a long way off, hiding behind their own clouds', f: 0.12, life: 'the islands rise and sink slowly; when the cover is blown they flower too' },
  { name: 'the near cloud: the tops of the bank the bottle came down in', f: 0.28, life: 'it rolls slowly, and a gust combs its top' },
];

// The door rules: every way out stands on a floor with room either side (map-edge doors need it only on the inward side),
// nothing climbable or another door on its floor crowds its doorway. tests/sky-garden.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
