// Where everything on the painted Fox Shrine Path stands, read from its map (data/maps.js shrine, and any layout edited
// in Tengu Studio laid over it), like Twilight Ruins' (render/twilightruins/layout.js). Nothing here is a position of
// its own: the three rows up the hill's face and the summit are the map's platforms (by `art`), and the hill is stepped
// up their west ends; the steep shrine stairs at the turns are its ladders; the foxes' foxfire is its updraft; the
// great gate, the pilgrim's three camps, the pilgrim and the maples are its `scenery`; the Fox Shrine stands round its
// doorway (the `sanctum` door), its guardians and lanterns either side of it; the gathering spots draw their own cherry
// trees, plum tree, young maples, flowers and mining rock (render/gathering.js), so nothing is painted under them and the
// tunnels and props keep clear of them; the gate's lanterns, the campfire, the hut's window, the carnival road's lanterns
// and the shrine's lanterns are its lamps.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.updrafts]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The rows up the hill's face, bottom to top.
export const ROWS = ['row1', 'row2', 'row3'];

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const one = (kind) => sc.find((s) => s.kind === kind) ?? null;
  const plat = (art) => map.platforms.find((p) => p.art === art) ?? null;
  const nodes = map.nodes ?? [];
  const box = (p) => (p ? { x0: p.x, x1: p.x + p.w, top: p.y } : null);
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y }));
  const fruit = (id) => nodes.filter((n) => n.kind === 'fruit' && n.pool?.[id]).map((n) => ({ x: n.x, y: n.y }));
  const L = {
    GY, WIDTH: map.width, H: map.height,
    ROW1: box(plat('row1')),
    ROW2: box(plat('row2')),
    ROW3: box(plat('row3')),
    SUMMIT: box(plat('summit')),
    FOXFIRE: (map.updrafts ?? []).find((u) => u.kind === 'foxfire') ?? null,
    STAIRS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    GREATGATE: one('greatgate'),
    CAMP1: one('camp1'),
    CAMP3: one('camp3'),
    CAMP7: one('camp7'),
    PILGRIM: one('pilgrim'),
    MAPLES: sc.filter((s) => s.kind === 'maple').map((s) => ({ ...s, y: s.y ?? GY, s: s.s ?? 1 })),
    CHERRIES: fruit('cherry'),
    PLUMS: fruit('shrine_plum'),
    BOUGHS: nodes.filter((n) => n.kind === 'wood').map((n) => ({ x: n.x, y: n.y })),
    LILIES: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => ({ x: n.x, y: n.y })),
    BOULDERS: nodes.filter((n) => n.kind === 'ore').map((n) => ({ x: n.x, y: n.y })),
    GATE_LAMPS: lamps('gate'),
    CAMPFIRES: lamps('campfire'),
    HUT_LAMPS: lamps('hut'),
    ROAD_LAMPS: lamps('road'),
    SHRINE_LAMPS: lamps('shrine'),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
  };
  L.GREATGATE &&= { ...L.GREATGATE, y: L.GREATGATE.y ?? GY };
  // the Fox Shrine round its doorway, its two fox guardians either side
  const door = L.DOORS.find((d) => d.kind === 'shrine');
  L.SHRINE = door ? { x: door.x, y: door.y } : null;
  L.STATUES = L.SHRINE ? [-1, 1].map((s) => ({ x: L.SHRINE.x + s * SHRINE.guard, y: L.SHRINE.y, face: -s })) : [];
  // the hill's outline, stepped: up each row's west end (a steep dry-stone end, never a slope you could walk up), along
  // the row to the next one's end, and so on to the summit, then on to the east edge
  const tips = [L.ROW1, L.ROW2, L.ROW3, L.SUMMIT].filter(Boolean);
  L.HILL = [];
  for (const [i, r] of tips.entries()) L.HILL.push([r.x0, i ? tips[i - 1].top : GY], [r.x0, r.top]);
  if (tips.length) L.HILL.push([L.WIDTH + 40, tips[tips.length - 1].top]);
  lock(L, nodes);
  // his chalk arrow on the hill face over his first camp's row, west of the camp: THIS WAY, curling right round back to
  // where it started (footprints on a path seen side-on would only be specks)
  L.CHALK = L.CAMP1 ? { x: L.CAMP1.x - HALF.camp1 - 150, y: L.CAMP1.y } : null;
  L.TUNNELS = tunnelsOf(L);
  // the pilgrim's round: along his row between whatever stops him (a stair, the foxfire, a camp)
  if (L.PILGRIM) L.PACE = paceOf(L, L.PILGRIM);
  return L;
}

// The floors props may stand on: the hill's foot, the rows, the summit.
export function floorsOf(L) {
  return [[0, L.WIDTH, L.GY], ...[L.ROW1, L.ROW2, L.ROW3, L.SUMMIT].filter(Boolean).map((r) => [r.x0, r.x1, r.top])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the stairs' feet and
// tops, the foxfire, the gathering spots, the shrine and each other. The painters draw where it says; `L.LOCKS` keeps
// what it did for the tests.
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - (d.kind === 'shrine' ? SHRINE.half + 10 : DOOR_CLEAR), d.x + (d.kind === 'shrine' ? SHRINE.half + 10 : DOOR_CLEAR), d.y, `the ${d.id} doorway`);
  for (const s of L.STATUES) block(s.x - HALF.statue, s.x + HALF.statue, s.y, 'a fox guardian');
  for (const [x, t, b] of L.STAIRS) {
    block(x - STAIR_FOOT, x + STAIR_FOOT, b, "a stair's foot");
    block(x - STAIR_FOOT, x + STAIR_FOOT, t, "a stair's top");
  }
  if (L.FOXFIRE) for (const [, , y] of floors) if (y >= L.FOXFIRE.top && y <= L.FOXFIRE.bottom) block(L.FOXFIRE.x - L.FOXFIRE.w / 2 - 14, L.FOXFIRE.x + L.FOXFIRE.w / 2 + 14, y, 'the foxfire');
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y ?? L.GY });
  add('greatgate', L.GREATGATE, HALF.greatgate);
  add('camp1', L.CAMP1, HALF.camp1);
  add('camp3', L.CAMP3, HALF.camp3);
  add('camp7', L.CAMP7, HALF.camp7);
  L.MAPLES.forEach((m, i) => add(`maple${i}`, m, HALF.maple));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  for (const k of ['GREATGATE', 'CAMP1', 'CAMP3', 'CAMP7']) {
    const id = k.toLowerCase();
    if (L[k]) L[k] = { ...L[k], x: x(id, L[k].x), y: y(id, L[k].y ?? L.GY) };
  }
  L.MAPLES = L.MAPLES.map((m, i) => ({ ...m, x: x(`maple${i}`, m.x), y: y(`maple${i}`, m.y) }));
}

// The tunnels of red gates along the rows: every stretch of a row clear of its stairs, the foxfire, the camps, the
// trees and the gathering spots, long enough to be a tunnel, the long ones kept to a run with open path either side.
function tunnelsOf(L) {
  const out = [];
  for (const k of ROWS) {
    const r = L[k.toUpperCase()];
    if (!r) continue;
    const busy = [];
    const on = (x0, x1, y) => Math.abs(y - r.top) < 2 && busy.push([x0, x1]);
    for (const [x, t, b] of L.STAIRS) {
      on(x - 54, x + 54, t);
      on(x - 54, x + 54, b);
    }
    if (L.FOXFIRE) on(L.FOXFIRE.x - 70, L.FOXFIRE.x + 70, r.top);
    for (const c of ['CAMP1', 'CAMP3', 'CAMP7']) if (L[c]) on(L[c].x - HALF[c.toLowerCase()] - 40, L[c].x + HALF[c.toLowerCase()] + 40, L[c].y);
    for (const m of L.MAPLES) on(m.x - 110 * m.s, m.x + 110 * m.s, m.y);
    for (const t of [...L.CHERRIES, ...L.BOUGHS, ...L.LILIES]) on(t.x - 90, t.x + 90, t.y);
    if (L.CHALK) on(L.CHALK.x - 120, L.CHALK.x + 120, L.CHALK.y);
    busy.sort((a, b) => a[0] - b[0]);
    let x = r.x0 + 40;
    const free = [];
    for (const [a, b] of busy) {
      if (a > x) free.push([x, a]);
      x = Math.max(x, b);
    }
    if (r.x1 - 30 > x) free.push([x, r.x1 - 30]);
    for (const [a, b] of free) {
      if (b - a < TUNNEL.min) continue;
      const len = Math.min(b - a - 2 * TUNNEL.inset, TUNNEL.max);
      const mid = (a + b) / 2;
      out.push({ row: k, y: r.top, x0: Math.round(mid - len / 2), x1: Math.round(mid + len / 2) });
    }
  }
  return out;
}
// Where the pilgrim walks his round: his row, between the nearest stair or foxfire either side of him (clear of them).
function paceOf(L, p) {
  const r = [L.ROW1, L.ROW2, L.ROW3, L.SUMMIT].find((q) => q && Math.abs(q.top - p.y) < 2) ?? { x0: 0, x1: L.WIDTH, top: L.GY };
  let a = r.x0 + 40;
  let b = r.x1 - 40;
  const stops = [...L.STAIRS.filter(([, t, bt]) => Math.abs(t - r.top) < 2 || Math.abs(bt - r.top) < 2).map(([x]) => x), ...(L.FOXFIRE ? [L.FOXFIRE.x] : [])];
  for (const x of stops) {
    if (x < p.x) a = Math.max(a, x + 60);
    else b = Math.min(b, x - 60);
  }
  return { y: r.top, x0: a, x1: b };
}

// Each prop's half footprint on its floor (its piece's own width, pieces.js), and the lock's other sizes.
export const HALF = { greatgate: 100, camp1: 70, camp3: 86, camp7: 136, maple: 34, statue: 30 };
// The Fox Shrine's sizes round its doorway: its plinth's half width, where its guardians and lanterns stand.
export const SHRINE = { half: 170, guard: 250, lamp: 132 };
// The great gate at the hill's foot: its posts' half spacing, its top beam's height, where its lanterns hang (x either
// side, how far below the top beam's top).
export const GREAT = { post: 52, h: 170, lamp: 68, drop: 56 };
// A gate in the tunnels: how tall, how far apart; the shortest stretch that gets a tunnel, its inset, its longest run.
export const TUNNEL = { h: 76, gap: 24, min: 260, inset: 26, max: 620 };
const STAIR_FOOT = 34;
const SPOT_HALF = 36;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    if (d.kind === 'path') out.push({ x: d.x, y: d.y, name: 'the path back to the Twilight Ruins', x0: -40, x1: 60, signs: [[20, -118, 140, -84]], life: 'its signpost creaks; maple leaves blow along the path' });
    if (d.kind === 'road') out.push({ x: d.x, y: d.y, name: 'the road down to the Clockwork Carnival', x0: -60, x1: 40, signs: [[-150, -118, -20, -84]], life: 'its paper lanterns sway on their poles; far off, the fair’s lights twinkle and a little music drifts up' });
  }
  if (L.SHRINE) out.push({ x: L.SHRINE.x, y: L.SHRINE.y, name: 'the forgotten Fox Shrine', x0: -SHRINE.half, x1: SHRINE.half, life: "the paper zigzags on its sacred rope flutter; its lanterns are cold and cobwebbed until someone relights them, then they glow; the bells hang on its rope once someone brings them; the fox charm on its door stirs until the sanctum opens" });
  for (const s of L.STATUES) out.push({ x: s.x, y: s.y, name: 'a fox guardian', x0: -HALF.statue, x1: HALF.statue, life: 'its red bib flutters in the breeze; moss creeps up its plinth' });
  if (L.GREATGATE) out.push({ x: L.GREATGATE.x, y: L.GREATGATE.y, name: 'the great gate at the foot of the hill', x0: -HALF.greatgate, x1: HALF.greatgate, life: "a Nekomata lounges on its top beam wearing the pilgrim's hat, her ears poking through two holes she bit in it, licking a paw, her two tails swishing; its paper lanterns sway; the paper zigzags on its rope flutter" });
  if (L.CAMP1) out.push({ x: L.CAMP1.x, y: L.CAMP1.y, name: "the pilgrim's first camp (day 1)", x0: -HALF.camp1, x1: HALF.camp1, low: true, life: 'a tidy bedroll, his teacup steaming beside it; the bedroll’s strap flutters' });
  if (L.CAMP3) out.push({ x: L.CAMP3.x, y: L.CAMP3.y, name: "the pilgrim's third camp (day 3)", x0: -HALF.camp3, x1: HALF.camp3, life: 'his campfire crackles and smokes under a bubbling pot; his socks sway on a line tied between two gates' });
  if (L.CAMP7) out.push({ x: L.CAMP7.x, y: L.CAMP7.y, name: "the pilgrim's seventh camp (day 7): a hut", x0: -HALF.camp7, x1: HALF.camp7, life: 'smoke curls from its little chimney; its window glows at dusk; the pumpkin vines’ curls sway; a scarecrow flaps its sleeves' });
  if (L.PILGRIM) out.push({ x: L.PILGRIM.x, y: L.PILGRIM.y, name: 'the lost pilgrim', x0: -24, x1: 24, life: 'he walks his round with his enormous pack, stops, turns his map round (it was upside down), scratches his head, sighs, and sets off again the way he came' });
  for (const m of L.MAPLES) out.push({ x: m.x, y: m.y, name: 'a maple', x0: -HALF.maple, x1: HALF.maple, life: 'its red leaves stir and a few spin down; its crown sways' });
  return out;
}
export const xOf = (t) => t.x;
// (no blossom-tree crowns over the path: its maples, cherries and plums are things of their own, kept clear above)
export const treesOf = () => [];

// Where each kind of spot belongs: wild cherries at the hill's foot and up the rows, young maples on the rows, the night
// flowers on the rows' quiet ends, the shrine plum on the summit, a mining rock at the hill's foot.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const on = (r, kind, name) => r && out.push({ kind, y: r.top, x0: r.x0 + 30, x1: r.x1 - 30, name });
  out.push({ kind: 'fruit', y: L.GY, x0: 40, x1: L.WIDTH - 40, name: "a wild cherry at the hill's foot" });
  for (const k of ROWS) on(L[k.toUpperCase()], 'fruit', 'a wild cherry up the rows');
  for (const k of ROWS) on(L[k.toUpperCase()], 'wood', "a young maple up the rows");
  for (const k of ROWS) on(L[k.toUpperCase()], 'herb', 'night flowers in a quiet corner of the rows');
  on(L.SUMMIT, 'fruit', 'the shrine plum on the summit');
  out.push({ kind: 'ore', y: L.GY, x0: 40, x1: L.WIDTH - 40, name: "a mining rock at the hill's foot" });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the dusk sky: violet to rose to gold, the sun going down in the west, the first stars', f: 0, life: 'the first stars twinkle on as night comes; the sun’s glow breathes; geese fly home in a soft line' },
  { name: "the far hills: the Ruins' last tower and its red gate to the west, the Tea Terraces' striped hills, the Clockwork Carnival's big wheel and tents to the east", f: 0.05, life: "steam drifts off the tea hills; the fair's wheel turns slowly, its lights twinkling on at dusk" },
  { name: 'the maple hills: autumn woods in red and gold, a small pagoda roof among them, a stream of red gates winding up a far hill', f: 0.13, life: 'the woods sway; a few leaves lift off on the wind; the far gates glow at night' },
  { name: 'the maples behind the hill’s foot: big soft crowns behind the floor', f: 0.27, life: 'the crowns sway slow and leaves drift down out of them' },
];

// The door rules (as the ruins'): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door on its floor crowds its doorway. tests/shrinepath.test.js holds
// them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
