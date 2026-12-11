// Where everything in the painted Frozen Peak stands, read from its map (data/maps.js peak, and any layout edited in
// Tengu Studio laid over it), like Serpent Springs' (render/serpentsprings/layout.js). Nothing here is a position of
// its own: the snowy foot and the ice-fishing pond sunk in it are the map's terrain and water; the summer room's floor
// is its `room` platform (`basin`: the warm pond); the door ledges and the blizzard
// ledges up both faces are `ledge` platforms (`wall`: the side the mountain is on); the flat summit is its `summit`
// (`pool`: the frozen mirror pool), the cloud step up to the Sky Garden its `cloud`; the ice ladders are its ropes; the
// mountain, the room cut into it, its doors and what stands in it are its `scenery`; the ways out its portals; the gem
// lamps and ice lanterns its lamps.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The ground's height at x (its terrain line: the foot, the pond's ice sunk in it).
export function groundY(L, x) {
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

// The sizes the layout plans round. A ledge's rock under its floor: how deep at its tip, how much deeper toward the
// mountain. The summer room: how thick its rock rim is round the cut, how deep its floor's turf, how round its top
// corners. The warm pond: its back rim over the floor you wade on, its water's surface, its front lip. The summit's ice cap: how deep. The props' half widths.
export const LEDGE = { tip: 34, grow: 0.22, most: 120 };
export const ROOM = { rim: 26, turf: 14, arch: 70 };
export const POND = { back: -18, surf: -8, lip: 3 };
export const CAP = { deep: 60 };
export const HALF = { sign: 24, luggage: 40, pine: 34, chair: 34, lounger: 66, parasol: 30, flowers: 30, stall: 62, door: 34, lantern: 12 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

// The mountain's two faces: where its side is at height y (its foot at the map's ground, its shoulders meeting the
// flat summit). A face is drawn with a soft wobble round this line (pieces.js), never past it by much.
export function faceX(L, side, y) {
  const M = L.MOUNT;
  const u = Math.max(0, Math.min(1, (L.GY - y) / (L.GY - M.top)));
  return side < 0 ? M.x0 + (M.t0 - M.x0) * u : M.x1 - (M.x1 - M.t1) * u;
}

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const nodes = map.nodes ?? [];
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y });
  const w = (map.water ?? []).find((q) => q.kind === 'ice') ?? null;
  const room = plat('room')[0];
  const summit = plat('summit')[0];
  // (the room's walk runs on out of both its doors: the room's own stretch is the `room` scenery's, the rest either
  // side are the door ledges, grown out of the mountain toward the room)
  const cut = one('room');
  const r0 = room && cut ? Math.max(room.x, cut.x0) : room?.x;
  const r1 = room && cut ? Math.min(room.x + room.w, cut.x1) : room && room.x + room.w;
  const doorLedges = !room ? [] : [
    ...(r0 > room.x ? [{ x0: room.x, x1: r0, y: room.y, wall: 1, door: true }] : []),
    ...(r1 < room.x + room.w ? [{ x0: r1, x1: room.x + room.w, y: room.y, wall: -1, door: true }] : []),
  ];
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 80,
    TERRAIN: T,
    FLATS: [],
    // the ice-fishing pond: its ice (x0..x1, its top y)
    ICE: w ? { x0: w.x1, x1: w.x2, y: w.y } : null,
    // the fishing hole cut in it (where the fishing spot's float sits)
    HOLE: (SPOTS[map.id] ?? []).map((f) => ({ x: f.bx, y: f.by }))[0] ?? null,
    // the summer room's floor (the warm pond's stretch b0..b1 in it)
    FLOOR: room ? { x0: r0, x1: r1, y: room.y, b0: room.basin[0], b1: room.basin[1] } : null,
    // the ledges, each growing out of the mountain on its `wall` side (1: the mountain is east of it): the door
    // ledges, then the blizzard ledges
    LEDGES: [...doorLedges, ...plat('ledge').map((p) => ({ ...span(p), wall: p.wall === 'west' ? -1 : 1 }))],
    SUMMIT: summit ? { ...span(summit), p0: summit.pool[0], p1: summit.pool[1] } : null,
    CLOUD: plat('cloud').map(span)[0] ?? null,
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    MOUNT: one('mountain'),
    ROOM: one('room'),
    RDOORS: all('door'),
    SIGNS: all('sign'),
    LUGGAGE: one('luggage'),
    PINES: all('pine'),
    CHAIRS: all('chair'),
    PARASOL: one('parasol'),
    FLOWERS: one('flowers'),
    STALL: one('stall'),
    SUN: one('sun'),
    RING: one('ring'),
    GEMS: (map.lamps ?? []).filter((l) => l.art === 'gem').map((l) => ({ x: l.x, y: l.y })),
    LANTERNS: (map.lamps ?? []).filter((l) => l.art === 'ice').map((l) => ({ x: l.x, y: l.y })),
  };
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 !== x0 && y0 === y1) L.FLATS.push([x0, x1, y0]);
  }
  // the mountain: its foot on the ground from x0 to x1, its flat top the summit's
  if (L.MOUNT && L.SUMMIT) L.MOUNT = { ...L.MOUNT, top: L.SUMMIT.y, t0: L.SUMMIT.x0, t1: L.SUMMIT.x1 };
  else L.MOUNT = null;
  // the summer room: the cut from its floor up to its ceiling, between its walls
  if (L.ROOM && L.FLOOR) L.ROOM = { ...L.ROOM, y: L.FLOOR.y, h: L.FLOOR.y - L.ROOM.top };
  else L.ROOM = null;
  // its doors stand in its walls, on its floor
  L.RDOORS = L.RDOORS.map((d) => ({ ...d, y: L.FLOOR?.y ?? GY }));
  if (L.SUN && L.ROOM) L.SUN = { ...L.SUN, y: L.ROOM.top };
  if (L.RING && L.FLOOR) L.RING = { ...L.RING, y: L.FLOOR.y };
  L.TOP = Math.min(...floorsUp(L).map((f) => f.y), GY);
  const onFloorY = (o) => o && (o.y = o.y ?? groundY(L, o.x));
  for (const o of [L.LUGGAGE, L.PARASOL, L.FLOWERS, L.STALL, ...L.PINES, ...L.CHAIRS, ...L.SIGNS]) onFloorY(o);
  // the ice lanterns stand on the floor just under their glow
  L.LANTERNS = L.LANTERNS.map((l) => ({ ...l, foot: floorBelow(L, l.x, l.y) }));
  lock(L, nodes, map);
  return L;
}

// Every floor you stand on above the ground, top surfaces only.
export function floorsUp(L) {
  return [...(L.FLOOR ? [L.FLOOR] : []), ...L.LEDGES, ...(L.SUMMIT ? [L.SUMMIT] : []), ...(L.CLOUD ? [L.CLOUD] : [])];
}

// The floor right under (x, y), at or below it.
export function floorBelow(L, x, y) {
  let best = groundY(L, x);
  for (const f of floorsUp(L)) if (x >= f.x0 && x <= f.x1 && f.y >= y && f.y < best) best = f.y;
  return best;
}

// A ledge's underside at x: as deep as LEDGE.tip at its tip, deeper toward the mountain (an easing curve), so it reads
// as a shelf grown out of the face. (Its depth under the floor line.)
export function ledgeDeep(f, x) {
  const len = f.x1 - f.x0;
  const fromTip = f.wall < 0 ? f.x1 - x : x - f.x0;
  const u = Math.max(0, Math.min(1, fromTip / Math.max(1, len)));
  return LEDGE.tip + Math.min(LEDGE.most, len * LEDGE.grow) * u * u * (3 - 2 * u);
}

// The floors props may stand on: the dry foot (never the pond's ice), the room's floor off the pond, the
// ledges, the summit off its pool.
export function floorsOf(L) {
  const dry = L.FLATS.filter(([a, b, y]) => !(L.ICE && a >= L.ICE.x0 - 2 && b <= L.ICE.x1 + 2 && y > L.GY));
  return [...dry, ...floorsUp(L).map((f) => [f.x0, f.x1, f.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the ways out, the ladders' feet and
// tops, the room's doors, the gathering spots, the fishing spot, the pond, the warm pond, the mirror pool and each
// other. The painters draw where it says; `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} way out`);
  for (const d of L.RDOORS) block(d.x - HALF.door - 14, d.x + HALF.door + 14, d.y, "the summer room's door");
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a ladder's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a ladder's top");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  for (const f of SPOTS[map.id] ?? []) block(f.x - 14, f.x + 14, f.y, 'the fishing spot');
  if (L.ICE) block(L.ICE.x0 - 16, L.ICE.x1 + 16, L.GY, 'the ice pond');
  if (L.FLOOR) block(L.FLOOR.b0 - 6, L.FLOOR.b1 + 6, L.FLOOR.y, 'the warm pond');
  if (L.SUMMIT) block(L.SUMMIT.p0 - 4, L.SUMMIT.p1 + 4, L.SUMMIT.y, 'the mirror pool');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  add('luggage', L.LUGGAGE, HALF.luggage);
  add('parasol', L.PARASOL, HALF.parasol);
  add('flowers', L.FLOWERS, HALF.flowers);
  add('stall', L.STALL, HALF.stall);
  L.PINES.forEach((p, i) => add(`pine${i}`, p, HALF.pine));
  L.CHAIRS.forEach((c, i) => add(`chair${i}`, c, c.queen ? HALF.lounger : HALF.chair));
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  L.LANTERNS.forEach((s, i) => props.push({ id: `lantern${i}`, x: s.x, half: HALF.lantern, y: s.foot, pad: 2 }));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    if (!o) return o;
    const g = got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  for (const [k, id] of [['LUGGAGE', 'luggage'], ['PARASOL', 'parasol'], ['FLOWERS', 'flowers'], ['STALL', 'stall']]) L[k] = fix(id, L[k]);
  L.PINES = L.PINES.map((p, i) => fix(`pine${i}`, p));
  L.CHAIRS = L.CHAIRS.map((c, i) => fix(`chair${i}`, c));
  L.SIGNS = L.SIGNS.map((s, i) => fix(`sign${i}`, s));
  L.LANTERNS = L.LANTERNS.map((s, i) => {
    const g = got[`lantern${i}`];
    return g && !g.why ? { ...s, x: g.x, foot: g.y } : s;
  });
}

// The ground things (on the floors), for the crowding and life checks.
const DOOR_THINGS = {
  springs: { name: 'the warm road down to Serpent Springs', x0: -40, x1: 64, signs: [[30, -98, 150, -72]], life: 'warm steam drifts out of it in soft curls and melts the snow at its mouth; its lantern glows warm; snowflakes turn to drops as they fall into its warm air' },
  sky: { name: 'the cloud step\'s way up to the Sky Garden', x0: -60, x1: 60, signs: [[-150, -98, -40, -72]], life: 'a soft column of cloud rises from it toward the Sky Garden; little cloud puffs drift up through it and fade; its glow breathes' },
};
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const t = DOOR_THINGS[d.kind];
    // (a door at the map's edge runs on into the wall there: it stands on the floor from the edge in)
    if (t) out.push({ x: d.x, y: d.y, ...t, foot: [Math.max(t.x0, -d.x), Math.min(t.x1, L.WIDTH - d.x)] });
  }
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  // (shut while the room is, data/maps.js peak `shut`)
  const shutAt = (d) => (map.shut ?? []).some((r) => Math.abs(r.y - d.y) < 4 && (Math.abs(d.x - r.x0) < 40 || Math.abs(d.x - r.x1) < 40));
  for (const d of L.RDOORS) {
    if (shutAt(d)) put(d, HALF.door, d.side < 0 ? 'the summer room\'s west door, shut: MEMBERS ONLY' : 'the summer room\'s east door, shut: MEMBERS ONLY', 'warm light leaks round its edges; its little board says MEMBERS ONLY; nobody gets in until they\'re let in');
    else put(d, HALF.door, d.side < 0 ? 'the summer room\'s west door (SUMMER. KEEP DOOR SHUT.), standing open' : 'the summer room\'s east door, standing open', 'warm light breathes out of it onto the snow; snowflakes blowing past melt to drops in its warm air; its door creaks a little shut and open again as you pass (nobody ever shuts it)');
  }
  put(L.LUGGAGE, HALF.luggage, 'the snow women\'s holiday luggage, stickered with SUMMER', 'snow settles on the cases and slides off the top one in a little pat; its tags flutter in the blizzard; the strap buckle glints', { low: true });
  for (const p of L.PINES) put(p, HALF.pine, 'a snowy pine at the mountain\'s foot', 'its boughs sway in the blizzard, each tier on its own beat; snow slides off a bough when you pass and it springs up', { tree: true });
  for (const c of L.CHAIRS) {
    if (c.queen) put(c, HALF.lounger, 'Lady Fubuki\'s sun lounger, by the warm pond', 'she lies out on it in her sunglasses, breathing slowly, now and then her raised foot\'s toes wiggling', { low: true });
    else put(c, HALF.chair, 'a deck chair in the summer room', 'its striped canvas breathes in the warm air; a towel on it flutters; it creaks and settles when you pass', { low: true });
  }
  put(L.PARASOL, HALF.parasol, 'the beach parasol by the warm pond', 'its scalloped edge ripples in the warm air; its fringe swings when you pass');
  put(L.FLOWERS, HALF.flowers, 'sunflowers turned to the gem sun', 'their heads nod, each on its own beat, always turned up to the gem sun; now and then a petal lets go and rocks down; they part and spring back as you pass');
  put(L.STALL, HALF.stall, 'the snow-cone stall: SNOW CONES (warm)', 'its awning\'s scallops sway; syrup drips off the cones and melts; steam curls off the cones (they are warm)');
  for (const s of L.SIGNS) put(s, HALF.sign, SIGN_NAMES[s.say] ?? 'a sign', s.say === 'summer' || s.say === 'winter' ? 'snow beads on its board and slides off; it rocks on its post in the blizzard' : 'its board rocks a little in the wind; snow beads on it and slides off', { low: true });
  for (const s of L.LANTERNS) out.push({ x: s.x, y: s.foot, name: 'an ice lantern', x0: -HALF.lantern, x1: HALF.lantern, low: true, life: 'its candle flickers inside the ice; it glows soft blue at night' });
  return out;
}
const SIGN_NAMES = {
  members: 'the sign at the foot: SUMMER, up (snow women only)',
  summer: 'the sign by the west door: SUMMER. KEEP DOOR SHUT.',
  winter: 'the sign by the east door: WINTER, this way (shut it behind you)',
  star: 'the summit sign: THE TAIL STAR (look down)',
};
// (a pine's boughs reach no wider than its own foot: nothing stands under them)
export const TREE_REACH = HALF.pine;
export const xOf = (t) => t.x;
export const treesOf = (map) => {
  const L = layoutOf(map);
  return L.PINES.map((p) => [p.x, 1]);
};

// Where each kind of spot belongs: mining rocks at the mountain's foot (its rock comes down to the snow there) and on
// the blizzard ledges' rock; a snow peach tree in the summer room's warm grass for fruit; fishing through the pond's ice.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.MOUNT) out.push({ kind: 'ore', y: L.GY, x0: L.MOUNT.x0 + 300, x1: (L.ICE?.x0 ?? L.MOUNT.x1) - 300, name: "a mining rock where the mountain's rock meets the snow" });
  for (const f of L.LEDGES) out.push({ kind: 'ore', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'a mining rock on a blizzard ledge' });
  if (L.FLOOR) out.push({ kind: 'fruit', y: L.FLOOR.y, x0: L.FLOOR.x0 + 60, x1: L.FLOOR.b0 - 60, name: "a snow peach tree growing in the summer room's warm grass" });
  if (L.ICE) out.push({ kind: 'fish', y: L.ICE.y, x0: L.ICE.x0 + 10, x1: L.ICE.x1 - 10, name: "the ice-fishing hole in the pond's ice" });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky: the Sky Garden\'s floating islands high over the summit, a pale winter sun', f: 0, life: 'the floating islands bob on their own slow beats; their little waterfalls glint; a cloud drifts past them' },
  { name: 'the far ranges: white peaks in a row, Serpent Springs\' steam rising in the far west', f: 0.05, life: 'snow glitter twinkles on the far peaks; the springs\' steam rises in slow soft columns' },
  { name: 'the middle slopes: snowy hills with pine woods, the Candy Volcano\'s pink cone peeping behind them', f: 0.12, life: 'snow plumes lift off the hilltops in the wind; the volcano puffs a pink sugar-steam ring now and then' },
  { name: 'the near drifts: deep snowdrifts and frosted pines right behind the foot', f: 0.26, life: 'spindrift whips off the drifts\' crests; the pines sway; snow falls past in the blizzard' },
];

// The door rules (as the springs'): every way out stands on a floor with room either side (map-edge doors need it only
// on the inward side), nothing climbable or another door on its floor crowds its doorway. tests/frozenpeak.test.js
// holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
