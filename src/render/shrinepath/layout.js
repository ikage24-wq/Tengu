// Where everything on the painted Fox Shrine Path stands, read from its map (data/maps.js shrine, and any layout edited
// in Tengu Studio laid over it), like Windy Canyon's (render/windycanyon/layout.js). Nothing here is a position of its
// own: the hill (its foot, the rise onto the bank's plateau, the steep stair up its flank, the summit) is the map's
// terrain; the Great Maple's four boughs are its platforms (by `art`); the vines are its ropes; the foxfire is its
// updraft; the great gate, the exchange booth, the Great Maple and the reserves are its `scenery`; the Fox Shrine stands
// round its doorway (the `sanctum` door), its guardians and lanterns either side; the gate tunnel runs up the stair; the
// gathering spots draw their own cherry trees, plum tree, sapling, flowers and mining rock (render/gathering.js), so
// nothing is painted under them; the gate's lanterns, the booth's lantern, the paper lanterns under the boughs and the
// shrine's lanterns are its lamps.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.updrafts]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The hill's height at x (its terrain line).
export function hillY(L, x) {
  const T = L.TERRAIN;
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

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const one = (kind) => sc.find((s) => s.kind === kind) ?? null;
  const nodes = map.nodes ?? [];
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y }));
  const fruit = (id) => nodes.filter((n) => n.kind === 'fruit' && n.pool?.[id]).map((n) => ({ x: n.x, y: n.y }));
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const L = {
    GY, WIDTH: map.width, H: map.height,
    TERRAIN: T,
    // the hill's level stretches (floors props may stand on) and its slopes, west to east
    FLATS: [],
    SLOPES: [],
    BOUGHS: map.platforms.filter((p) => p.art === 'bough').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, root: p.root ?? 'left' })),
    VINES: (map.ropes ?? []).filter((r) => !r.ladder).map((r) => [r.x, r.top, r.bottom]),
    FOXFIRE: (map.updrafts ?? []).find((u) => u.kind === 'foxfire') ?? null,
    GREATGATE: one('greatgate'),
    EXCHANGE: one('exchange'),
    TREE: one('greatmaple'),
    RESERVES: one('reserves'),
    MAPLES: sc.filter((s) => s.kind === 'maple').map((s) => ({ ...s, s: s.s ?? 1 })),
    CHERRIES: fruit('cherry'),
    PLUMS: fruit('shrine_plum'),
    SAPLINGS: nodes.filter((n) => n.kind === 'wood').map((n) => ({ x: n.x, y: n.y })),
    LILIES: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => ({ x: n.x, y: n.y })),
    BOULDERS: nodes.filter((n) => n.kind === 'ore').map((n) => ({ x: n.x, y: n.y })),
    GATE_LAMPS: lamps('gate'),
    BOOTH_LAMPS: lamps('booth'),
    BOUGH_LAMPS: lamps('bough'),
    SHRINE_LAMPS: lamps('shrine'),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
  };
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 === x0) continue;
    if (y0 === y1) L.FLATS.push([x0, x1, y0]);
    else L.SLOPES.push({ x0, y0, x1, y1 });
  }
  // the stair: the hill's steepest slope (its stone steps, the gate tunnel over them)
  L.STAIR = [...L.SLOPES].sort((a, b) => Math.abs(b.y1 - b.y0) / (b.x1 - b.x0) - Math.abs(a.y1 - a.y0) / (a.x1 - a.x0))[0] ?? null;
  for (const k of ['GREATGATE', 'EXCHANGE', 'TREE', 'RESERVES']) if (L[k]) L[k] = { ...L[k], y: L[k].y ?? hillY(L, L[k].x) };
  L.MAPLES = L.MAPLES.map((m) => ({ ...m, y: m.y ?? hillY(L, m.x) }));
  // the Fox Shrine round its doorway, its two fox guardians either side
  const door = L.DOORS.find((d) => d.kind === 'shrine');
  L.SHRINE = door ? { x: door.x, y: door.y } : null;
  L.STATUES = L.SHRINE ? [-1, 1].map((s) => ({ x: L.SHRINE.x + s * SHRINE.guard, y: L.SHRINE.y, face: -s })) : [];
  lock(L, nodes);
  // the gate tunnel up the stair: a gate every GATE.gap along it, clear of its foot and its top
  L.GATES = [];
  if (L.STAIR) {
    const { x0, x1 } = L.STAIR;
    for (let x = x0 + GATE.inset; x <= x1 - GATE.inset + 0.5; x += GATE.gap) L.GATES.push({ x: Math.round(x), y: Math.round(hillY(L, x)) });
  }
  return L;
}

// The floors props may stand on: the hill's level stretches and the boughs.
export function floorsOf(L) {
  return [...L.FLATS.map(([a, b, y]) => [a, b, y]), ...L.BOUGHS.map((b) => [b.x0, b.x1, b.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the vines' feet and tops,
// the foxfire, the stair's foot and top, the gathering spots, the shrine and each other. The painters draw where it says;
// `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - (d.kind === 'shrine' ? SHRINE.half + 10 : DOOR_CLEAR), d.x + (d.kind === 'shrine' ? SHRINE.half + 10 : DOOR_CLEAR), d.y, `the ${d.id} doorway`);
  for (const s of L.STATUES) block(s.x - HALF.statue, s.x + HALF.statue, s.y, 'a fox guardian');
  for (const [x, t, b] of L.VINES) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a vine's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a vine's top");
  }
  if (L.FOXFIRE) for (const [a, b, y] of floors) if (y >= L.FOXFIRE.top && y <= L.FOXFIRE.bottom && L.FOXFIRE.x >= a && L.FOXFIRE.x <= b) block(L.FOXFIRE.x - L.FOXFIRE.w / 2 - 14, L.FOXFIRE.x + L.FOXFIRE.w / 2 + 14, y, 'the foxfire');
  if (L.STAIR) {
    block(L.STAIR.x0 - STAIR_CLEAR, L.STAIR.x0, L.STAIR.y0, "the stair's foot");
    block(L.STAIR.x1, L.STAIR.x1 + STAIR_CLEAR, L.STAIR.y1, "the stair's top");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  add('greatgate', L.GREATGATE, HALF.greatgate);
  add('exchange', L.EXCHANGE, HALF.exchange);
  add('tree', L.TREE, HALF.tree);
  add('reserves', L.RESERVES, HALF.reserves);
  L.MAPLES.forEach((m, i) => add(`maple${i}`, m, HALF.maple));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  for (const [k, id] of [['GREATGATE', 'greatgate'], ['EXCHANGE', 'exchange'], ['TREE', 'tree'], ['RESERVES', 'reserves']]) if (L[k]) L[k] = { ...L[k], x: x(id, L[k].x), y: y(id, L[k].y) };
  L.MAPLES = L.MAPLES.map((m, i) => ({ ...m, x: x(`maple${i}`, m.x), y: y(`maple${i}`, m.y) }));
}

// Each prop's half footprint on its floor (its piece's own width, pieces.js), and the lock's other sizes.
// (the Great Maple's is its trunk and the heart of its flare: its outer roots run under the foxfire's foot)
export const HALF = { greatgate: 100, exchange: 92, tree: 100, reserves: 54, maple: 34, statue: 30 };
// The Fox Shrine's sizes round its doorway: its plinth's half width, where its guardians and lanterns stand.
export const SHRINE = { half: 170, guard: 242, lamp: 132 };
// The great gate at the hill's foot: its posts' half spacing, its top beam's height, where its lanterns hang.
export const GREAT = { post: 52, h: 170, lamp: 68, drop: 56 };
// The gate tunnel up the stair: how tall each gate, how far apart, how far in from the stair's foot and top.
export const GATE = { h: 76, gap: 30, inset: 24 };
// The Great Maple: its trunk's half width at the boughs, where its vault door is (its middle, above the roots).
export const TREE = { trunk: 74, flare: 190, vault: 44, door: 32 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;
const STAIR_CLEAR = 40;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    if (d.kind === 'path') out.push({ x: d.x, y: d.y, name: 'the path back to the Twilight Ruins', x0: -40, x1: 60, signs: [[20, -118, 140, -84]], life: 'its signpost creaks; maple leaves drift down onto the path' });
    if (d.kind === 'road') out.push({ x: d.x, y: d.y, name: 'the road down to the Clockwork Carnival', x0: -60, x1: 40, signs: [[-150, -118, -20, -84]], life: 'its paper lanterns sway on their poles; far off, the fair’s lights twinkle and a little music drifts up' });
  }
  if (L.SHRINE) out.push({ x: L.SHRINE.x, y: L.SHRINE.y, name: 'the forgotten Fox Shrine', x0: -SHRINE.half, x1: SHRINE.half, life: "the paper zigzags on its sacred rope flutter; its lanterns are cold and cobwebbed until someone relights them, then they glow; the bells hang on its rope once someone brings them; the fox charm on its door stirs until the sanctum opens" });
  for (const s of L.STATUES) out.push({ x: s.x, y: s.y, name: 'a fox guardian', x0: -HALF.statue, x1: HALF.statue, life: 'its red bib flutters; a maple leaf settles on its head now and then' });
  if (L.GREATGATE) out.push({ x: L.GREATGATE.x, y: L.GREATGATE.y, name: 'the great gate at the foot of the hill', x0: -HALF.greatgate, x1: HALF.greatgate, life: 'its paper lanterns sway; the paper zigzags on its rope flutter; leaves drift through it' });
  if (L.EXCHANGE) out.push({ x: L.EXCHANGE.x, y: L.EXCHANGE.y, name: 'the exchange booth (1 gold = 1 leaf)', x0: -HALF.exchange, x1: HALF.exchange, signs: [[-66, -204, 66, -168]], life: 'a Kitsune Miko keeps the counter, her fox-fire wisps circling her; every few seconds a freshly sealed leaf lands on her stack with a little red pop (the stack is cleared when it gets tall); her lantern sways' });
  if (L.TREE) out.push({ x: L.TREE.x, y: L.TREE.y, name: 'the Great Maple, the foxes’ bank', x0: -HALF.tree, x1: HALF.tree, life: 'its crown breathes; the money (its leaves) keeps falling off it, spinning down; its vault door, a crack open, lets a leaf slip out now and then; its vines sway' });
  if (L.RESERVES) out.push({ x: L.RESERVES.x, y: L.RESERVES.y, name: 'the reserves (a heap of leaves)', x0: -HALF.reserves, x1: HALF.reserves, low: true, signs: [[30, -76, 70, -60]], life: 'a Nekomata sleeps on top, breathing, her tails curling; leaves land on the heap and it settles' });
  for (const m of L.MAPLES) out.push({ x: m.x, y: m.y, name: 'a maple', x0: -HALF.maple, x1: HALF.maple, life: 'its red leaves stir and a few spin down; its crown breathes' });
  return out;
}
export const xOf = (t) => t.x;
// (no blossom-tree crowns over the path: the Great Maple's crown stands over its boughs, the cherries and plums are
// things of their own, kept clear above)
export const treesOf = () => [];

// Where each kind of spot belongs: wild cherries on the hill's level ground, a mining rock on the foot or the plateau,
// night flowers and saplings on the Great Maple's boughs, the shrine plum on the summit.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const top = Math.min(...L.FLATS.map((f) => f[2]));
  for (const [a, b, y] of L.FLATS) {
    if (y === top) out.push({ kind: 'fruit', y, x0: a + 30, x1: b - 30, name: 'the shrine plum on the summit' });
    else {
      out.push({ kind: 'fruit', y, x0: a + 30, x1: b - 30, name: "a wild cherry on the hill's level ground" });
      out.push({ kind: 'ore', y, x0: a + 30, x1: b - 30, name: "a mining rock on the hill's level ground" });
    }
  }
  for (const b of L.BOUGHS) {
    out.push({ kind: 'herb', y: b.y, x0: b.x0 + 30, x1: b.x1 - 30, name: 'night flowers in the moss on a bough' });
    out.push({ kind: 'wood', y: b.y, x0: b.x0 + 30, x1: b.x1 - 30, name: 'a maple sapling sprouting from a bough' });
  }
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the dusk sky: violet to rose to gold, the sun going down in the west, the first stars', f: 0, life: 'the first stars twinkle on as night comes; the sun’s glow breathes; geese fly home in a soft line' },
  { name: "the far hills: the Ruins' last tower and its red gate to the west, the Tea Terraces' bush-rowed hills, the Clockwork Carnival's big wheel and tents to the east", f: 0.05, life: "steam drifts off the tea hills; the fair's wheel turns slowly, its lights twinkling on at dusk" },
  { name: 'the maple hills: autumn woods in red and gold, a small pagoda roof among them, a stream of red gates winding up a far hill', f: 0.13, life: 'the woods breathe; a few leaves drift down out of them; the far gates glow at night' },
  { name: 'the maples behind the hill’s foot: big soft crowns behind the floor', f: 0.27, life: 'the crowns sway slow and leaves drift down out of them' },
];

// The door rules (as the canyon's): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door on its floor crowds its doorway. tests/shrinepath.test.js holds
// them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
