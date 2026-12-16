// Where everything in the painted Frozen Peak stands, read from its map (data/maps/peak.js, and any layout edited in
// Tengu Studio laid over it). Nothing here is a position of its own: the beach, the stopped swell and the fishing hole
// are the map's terrain and water; a platform's `art` says what it is (a `foam` step of the great wave, a `block` or a
// `cube` of ice with something stopped in it, a `ledge`, the summer `room`'s floor, its `roof`, the sprinkler's `spray`,
// the `hammock`, the `summit`, the `cloud`); the hose, the kite's string, the strings of lights and the rocket trails are
// its ropes, the washing line its zip line, the hatch its spring; what stands about is its `scenery`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
// (where the hatch and the washing line are, never what the game notes on them while they're used: it's the same map
// with somebody on the line, and a new version of it paints the whole mountain again)
const still = (list, keys) => (list ?? []).map((o) => keys.map((k) => o[k]));
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.water, map.platforms, map.ropes, still(map.springs, ['x', 'y', 'up', 'w', 'art']), still(map.ziplines, ['x1', 'y1', 'x2', 'y2', 'hang']), map.lamps, map.portals, map.scenery, map.nodes]);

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

// The sizes the layout plans round. The summer room: how thick its rim of ice is, its floor's turf, how round its top
// corners. The warm pond: its back rim over the floor, its water, its front lip. The props' half widths.
export const ROOM = { rim: 26, turf: 14, arch: 70 };
export const POND = { back: -18, surf: -8, lip: 3 };
export const HALF = {
  sign: 30, castle: 26, lifeguard: 34, glass: 34, jug: 40, cart: 58, kiteflyer: 24, badminton: 86, paddling: 42, campfire: 84,
  sunset: 70, rockets: 46, chair: 34, lounger: 66, parasol: 30, flowers: 30, stall: 62, door: 34, lolly: 9, fox: 16, post: 12, hatch: 27,
};
const CLIMB_FOOT = 15;
const SPOT_HALF = 36;

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, art: p.art, ...(p.pts && { pts: p.pts }), ...(p.holds && { holds: p.holds }), ...(p.crest && { crest: true }) });
  const plat = (art) => map.platforms.filter((p) => p.art === art).map(span);
  const ropes = (art) => (map.ropes ?? []).filter((r) => r.art === art).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom }));
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y, c: l.c }));
  const w = (map.water ?? []).find((q) => q.kind === 'ice') ?? null;
  const room = map.platforms.find((p) => p.art === 'room');
  const cut = one('room');
  const r0 = room && cut ? Math.max(room.x, cut.x0) : room?.x;
  const r1 = room && cut ? Math.min(room.x + room.w, cut.x1) : room && room.x + room.w;
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 80,
    TERRAIN: T,
    FLATS: [],
    // the beach: from the map's edge to where the great wave breaks on it
    BEACH: one('wave') ? { x0: 0, x1: one('wave').x0 } : null,
    ICE: w ? { x0: w.x1, x1: w.x2, y: w.y } : null,
    HOLE: (SPOTS[map.id] ?? []).map((f) => ({ x: f.bx, y: f.by }))[0] ?? null,
    // the summer room's floor (the warm pond's stretch b0..b1 in it), and the two ledges its doors open on (`wall`: the
    // side the room is on)
    FLOOR: room ? { x0: r0, x1: r1, y: room.y, b0: room.basin[0], b1: room.basin[1] } : null,
    PORCH: !room ? [] : [{ x0: room.x, x1: r0, y: room.y, wall: 1 }, { x0: r1, x1: room.x + room.w, y: room.y, wall: -1 }].filter((p) => p.x1 > p.x0),
    LEDGES: plat('ledge'),
    FOAM: plat('foam'),
    CUBES: plat('cube'),
    BLOCKS: plat('block'),
    ROOF: plat('roof')[0] ?? null,
    SPRAY: plat('spray')[0] ?? null,
    HAMMOCK: plat('hammock')[0] ?? null,
    SUMMIT: plat('summit')[0] ?? null,
    CLOUD: plat('cloud')[0] ?? null,
    HOSE: ropes('hose')[0] ?? null,
    KITE: ropes('kite')[0] ?? null,
    LIGHTS: ropes('lights'),
    TRAILS: ropes('trail'),
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    HATCH: (map.springs ?? []).filter((s) => s.art === 'hatch').map((s) => ({ x: s.x, y: s.y, up: s.up }))[0] ?? null,
    LINE: (map.ziplines ?? [])[0] ? { ...map.ziplines[0] } : null,
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    MOUNT: one('mountain'),
    ROOM: cut,
    RDOORS: all('door'),
    WAVE: one('wave'),
    CHAIRS: all('chair'),
    SIGNS: all('sign'),
    SUN: one('sun'),
    PAPERS: lamps('paper'),
    LOLLIES: lamps('lolly'),
    P: {},
  };
  // (the props that stand one to a map, by kind)
  for (const k of ONES) L.P[k] = one(k);
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 === x0 || y0 !== y1) continue;
    const last = L.FLATS.at(-1);
    if (last && last[1] === x0 && last[2] === y0) last[1] = x1;
    else L.FLATS.push([x0, x1, y0]);
  }
  if (L.SUMMIT) {
    const p = map.platforms.find((q) => q.art === 'summit').pool;
    Object.assign(L.SUMMIT, { p0: p[0], p1: p[1] });
  }
  if (L.ROOM && L.FLOOR) L.ROOM = { ...L.ROOM, y: L.FLOOR.y, h: L.FLOOR.y - L.ROOM.top };
  else L.ROOM = null;
  L.RDOORS = L.RDOORS.map((d) => ({ ...d, y: L.FLOOR?.y ?? GY }));
  if (L.SUN && L.ROOM) L.SUN = { ...L.SUN, y: L.ROOM.top };
  L.TOP = Math.min(...floorsUp(L).map((f) => f.y), GY);
  const on = (o) => o && (o.y = o.y ?? groundY(L, o.x));
  for (const o of [...Object.values(L.P), ...L.CHAIRS, ...L.SIGNS]) on(o);
  L.LOLLIES = L.LOLLIES.map((l) => ({ ...l, foot: floorBelow(L, l.x, l.y) }));
  lock(L, map);
  return L;
}
const ONES = ['castle', 'lifeguard', 'glass', 'jug', 'cart', 'kiteflyer', 'badminton', 'paddling', 'campfire', 'sunset', 'rockets', 'parasol', 'flowers', 'stall', 'fox'];

// Every floor you stand on above the ground.
export function floorsUp(L) {
  return [...(L.FLOOR ? [L.FLOOR] : []), ...L.PORCH, ...L.LEDGES, ...L.FOAM, ...L.CUBES, ...L.BLOCKS, ...[L.ROOF, L.SPRAY, L.HAMMOCK, L.SUMMIT, L.CLOUD].filter(Boolean)];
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

// The floors props may stand on.
export function floorsOf(L) {
  const dry = L.FLATS.filter(([, , y]) => y <= L.GY);
  return [...dry, ...floorsUp(L).filter((f) => !f.pts).map((f) => [f.x0, f.x1, f.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the ways out, the climbs' feet and
// tops, the room's doors, the hatch, the washing line's posts, the gathering spots, the fishing hole, the warm pond, the
// mirror pool and each other. The painters draw where it says; `L.LOCKS` keeps what it did for the tests.
function lock(L, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} way out`);
  for (const d of L.RDOORS) block(d.x - HALF.door, d.x + HALF.door, d.y, "the summer room's door");
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a climb's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a climb's top");
  }
  if (L.HATCH) block(L.HATCH.x - HALF.hatch, L.HATCH.x + HALF.hatch, L.HATCH.y, 'the hatch');
  if (L.LINE) {
    block(L.LINE.x1 - HALF.post, L.LINE.x1 + HALF.post, L.LINE.y1 + L.LINE.hang, "the washing line's top post");
    block(L.LINE.x2 - HALF.post, L.LINE.x2 + HALF.post, L.LINE.y2 + L.LINE.hang, "the washing line's foot");
  }
  for (const n of map.nodes ?? []) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  if (L.ICE) block(L.ICE.x0 - 16, L.ICE.x1 + 16, L.GY, 'the fishing hole');
  if (L.FLOOR) block(L.FLOOR.b0 - 6, L.FLOOR.b1 + 6, L.FLOOR.y, 'the warm pond');
  if (L.SUMMIT) block(L.SUMMIT.p0 - 4, L.SUMMIT.p1 + 4, L.SUMMIT.y, 'the mirror pool');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y, pad: 2 });
  for (const k of ONES) add(k, L.P[k], HALF[k]);
  L.CHAIRS.forEach((c, i) => add(`chair${i}`, c, c.queen ? HALF.lounger : HALF.chair));
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  L.LOLLIES.forEach((s, i) => props.push({ id: `lolly${i}`, x: s.x, half: HALF.lolly, y: s.foot, pad: 2 }));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    const g = o && got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  for (const k of ONES) L.P[k] = fix(k, L.P[k]);
  L.CHAIRS = L.CHAIRS.map((c, i) => fix(`chair${i}`, c));
  L.SIGNS = L.SIGNS.map((s, i) => fix(`sign${i}`, s));
  L.LOLLIES = L.LOLLIES.map((s, i) => {
    const g = got[`lolly${i}`];
    return g && !g.why ? { ...s, x: g.x, foot: g.y } : s;
  });
}

// The ground things (on the floors), for the crowding and life checks. What each does stopped, and while the day runs.
const DOOR_THINGS = {
  springs: { name: 'the warm road down to Serpent Springs', x0: -40, x1: 62, signs: [[26, -112, 120, -88]], life: 'the springs\' steam breathes out of it and thins over the sand; its windbreak\'s canvas fills and sags in the warm draught' },
  sky: { name: 'the way up to the Sky Garden', x0: -54, x1: 54, signs: [[-50, -112, 50, -88]], life: 'slow curls of cloud climb through its ring and come apart; its streamers lift and settle' },
};
const PROP_THINGS = {
  castle: ['a sandcastle with its flag, stopped with the tide one wave away', 'its paper flag flaps while you stand by it and stops again as you go; the frost on its towers glints along them', { low: true }],
  lifeguard: ['the lifeguard, a snowman in his tall chair: NO MOVING', 'his head turns to keep an eye on you wherever you go; he puffs his whistle when you run past; his cap\'s brim lifts in the wind'],
  glass: ['the great glass the lemonade is being poured into', 'bubbles rise through it whenever it thaws, its straw turns round the rim, and the light in it breathes gold'],
  jug: ['the lemonade jug, stopped halfway through pouring', 'the light slides through the lemonade; the pour runs again while you stand by it or the day is on'],
  cart: ['the ice-cream cart, its jingle stopped in the air over it', 'the frozen notes turn on their spots; while the day runs they march off along the tune and its wheel of cones goes round'],
  kiteflyer: ['a snow child flying a kite, leaning back on the string', 'the child leans and gives with the string, the scarf lifting; the kite above swings as far as the string lets it'],
  badminton: ['two snowfolk at badminton, the shuttlecock stopped over the net', 'the net breathes in the wind; stand by them and the rally goes on, over and back, each swinging to meet it'],
  paddling: ['a snow child stopped in mid-leap over the paddling pool', 'the pool\'s light wobbles up the child\'s side; the leap finishes with a splash, and starts again, while the day runs', { low: true }],
  campfire: ['the campfire, its flames stopped like amber glass, two snowfolk sat well back with marshmallows', 'the light in the flames breathes; they lick up again, and the marshmallows turn, when you stand by it'],
  sunset: ['the sunset, kept in a slab, two snowfolk on the bench in front of it', 'its light ripples slowly on its little sea; while the day runs the sun goes down, nearly, and is put back'],
  rockets: ['a crate of rockets, a snowman with a lit match and one mitten in his ear', 'the fuse\'s spark crawls and sparkles; while the day runs it fizzes right along and a little rocket goes up'],
  parasol: ['the beach parasol by the warm pond', 'its scalloped edge ripples in the warm air and its shade sways over the grass'],
  flowers: ['sunflowers turned to the paper sun', 'their heads nod, each on its own beat, and turn after the sun'],
  stall: ['the snow-cone stall: SNOW CONES (warm)', 'its awning\'s scallops sway; steam curls off the cones; syrup drips off one and melts'],
};
const SIGN_NAMES = {
  summer: 'the sign at the foot: SUMMER, paused', swan: '10:02, A NICE SIT DOWN', splash: '10:06, CANNONBALL (nobody owned up)', hatch: 'SUNROOF, KEEP SHUT (it gets out)',
  match: '3:15, MATCH POINT (since last August)', fire: '8:10, CAMPFIRE (quite safe)', sunset: '7:42, THE SUNSET (do not finish)', bang: '9:00, FIREWORKS (stand well back, stay there)', star: 'THE TAIL STAR (look down)',
};
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const t = DOOR_THINGS[d.kind];
    if (t) out.push({ x: d.x, y: d.y, ...t, foot: [Math.max(t.x0, -d.x), Math.min(t.x1, L.WIDTH - d.x)] });
  }
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  for (const d of L.RDOORS) put(d, HALF.door, d.side < 0 ? 'the summer room\'s west door, shut: MEMBERS ONLY' : 'the summer room\'s east door, shut: MEMBERS ONLY', 'warm light leaks round its edges and breathes; the frost on it drips at the foot and grows back');
  for (const [k, [name, life, extra]] of Object.entries(PROP_THINGS)) put(L.P[k], HALF[k], name, life, extra);
  for (const c of L.CHAIRS) {
    if (c.queen) put(c, HALF.lounger, 'Lady Fubuki\'s sun lounger, by the warm pond', 'she lies out on it in her sunglasses, breathing slowly, now and then her raised foot\'s toes wiggling', { low: true });
    else put(c, HALF.chair, 'a deck chair in the summer room', 'its striped canvas breathes in the warm air and the towel on it stirs', { low: true });
  }
  for (const s of L.SIGNS) put(s, HALF.sign, SIGN_NAMES[s.say] ?? 'a sign cut from ice', 'the light slides through its slab from corner to corner, and a drip runs down its edge as you pass');
  for (const s of L.LOLLIES) out.push({ x: s.x, y: s.foot, name: 'an ice lolly stood in the snow with a light in it', x0: -HALF.lolly, x1: HALF.lolly, low: true, life: 'its light breathes slowly inside it; it drips, once, when you stand by it' });
  if (L.HATCH) out.push({ x: L.HATCH.x, y: L.HATCH.y, name: 'the sunroof\'s hatch', x0: -HALF.hatch, x1: HALF.hatch, low: true, life: 'it rattles with the warm air under it; jumped on, it bangs open and a broom comes up after a while and hooks it shut' });
  return out;
}
// (no trees: the snow peach is a gathering spot, drawn by its own painter)
export const TREE_REACH = 30;
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: rock the sea froze round at the foot and rock showing through the ice of the long
// ledges; a snow peach by the summer room's door, in the warmth that leaks out of it; fishing through the hole.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const b = L.BLOCKS.at(-1);
  if (b) out.push({ kind: 'ore', y: L.GY, x0: b.x1 + 60, x1: (L.ICE?.x0 ?? L.WIDTH) - 100, name: 'a rock the sea froze round' });
  for (const f of L.LEDGES) if (f.x1 - f.x0 > 300) out.push({ kind: 'ore', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'rock showing through the ice of a ledge' });
  for (const f of L.PORCH) out.push({ kind: 'fruit', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'a snow peach in the warmth that leaks from the summer room\'s door' });
  if (L.ICE) out.push({ kind: 'fish', y: L.ICE.y, x0: L.ICE.x0 + 10, x1: L.ICE.x1 - 10, name: 'the fishing hole cut in the sea\'s ice' });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky: the whole day at once, morning at the foot to night at the top, the Sky Garden\'s islands high over the summit', f: 0, life: 'the aurora folds slowly across the top of it; stars twinkle where it is night; the islands bob' },
  { name: 'the far sea: Serpent Springs\' steam in the west, the open water shining out beyond the ice', f: 0.05, life: 'the sun\'s path glitters on the open water; the springs\' steam leans and rises; a sail goes by' },
  { name: 'the far ice: tall bergs standing out at sea, each with its own colour in it', f: 0.12, life: 'light passes slowly through the bergs; snow smokes off their tops in the wind' },
  { name: 'the near ice: the mountain\'s own shoulders and the drifts behind them', f: 0.28, life: 'spindrift runs along the drifts\' crests; strings of holiday bunting swing between their poles' },
];

// The door rules (as the springs'): every way out stands on a floor with room either side (map-edge doors need it only
// on the inward side), nothing climbable or another door on its floor crowds its doorway. tests/frozenpeak.test.js
// holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
