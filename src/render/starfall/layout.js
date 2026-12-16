// Where everything in the painted Starfall Heights stands, read from its map (data/maps/starfall.js, and any layout edited
// in Tengu Studio laid over it). Nothing here is a position of its own: a platform's `art` says what it is (an old moon:
// `half`, `boat`, `dome`, `sliver`; the stand's `ring` and the `arc` over the moon; the sorting office's `cabinet`,
// `shelf`, `drawer`; the `deck`, the `net`, the `board` over the pool, the painter's `cradle`); the chains are its ropes,
// the pedal and the net its springs; what stands about is its `scenery`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
// (never what the game notes on the pedal while it's used: it's the same map with somebody on it)
const still = (list, keys) => (list ?? []).map((o) => keys.map((k) => o[k]));
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.water, map.platforms, map.ropes, still(map.springs, ['x', 'y', 'up', 'w', 'art']), map.lamps, map.portals, map.scenery, map.nodes]);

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

// The props' half widths, as the layout plans round them.
export const HALF = {
  sign: 30, hatch: 46, dent: 46, buckets: 30, puddle: 56, tickets: 32, desk: 40, jars: 42, scope: 26, hook: 15, lantern: 13,
  foot: 120, pedal: 34,
};
// How far outside the moon's rim the stand's ring of brass runs (its outer edge is the arc you walk).
export const BAND = { out: 40, thick: 20 };
const CLIMB_FOOT = 15;
const SPOT_HALF = 36;
const ONES = ['dent', 'buckets', 'puddle', 'tickets', 'desk', 'jars', 'scope', 'hook', 'lantern'];

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, art: p.art, ...(p.pts && { pts: p.pts }) });
  const plat = (...arts) => map.platforms.filter((p) => arts.includes(p.art)).map(span);
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y, c: l.c }));
  const spring = (art) => (map.springs ?? []).filter((s) => s.art === art).map((s) => ({ x: s.x, y: s.y, up: s.up, w: s.w }))[0] ?? null;
  const w = (map.water ?? [])[0] ?? null;
  const cradle = map.platforms.find((p) => p.art === 'cradle') ?? null;
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 100,
    TERRAIN: T,
    FLATS: [],
    POOL: w ? { x0: w.x1, x1: w.x2, y: w.y } : null,
    FISH: (SPOTS[map.id] ?? []).map((f) => ({ x: f.x, y: f.y, bx: f.bx }))[0] ?? null,
    MOON: one('moon'),
    FOOT: one('foot'),
    HATCH: one('hatch'),
    WHALE: one('whale'),
    PAINTER: one('painter'),
    POLISH: one('polish'),
    OLD: plat('half', 'boat', 'dome', 'sliver'),
    RING: plat('ring')[0] ?? null,
    ARC: plat('arc')[0] ?? null,
    SHELVES: plat('shelf'),
    DRAWERS: plat('drawer'),
    CABINET: plat('cabinet')[0] ?? null,
    DECK: plat('deck')[0] ?? null,
    NET: plat('net')[0] ?? null,
    BOARD: plat('board')[0] ?? null,
    CRADLE: cradle ? { ...span(cradle), lift: cradle.lift, p: cradle } : null,
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    PEDAL: ((q) => q && { ...q, y: map.groundY, top: q.y })(spring('pedal')),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    SIGNS: all('sign'),
    WORKLAMPS: lamps('work'),
    LITTLE: lamps('lamp'),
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
  for (const o of [...Object.values(L.P), ...L.SIGNS, L.FOOT, L.HATCH]) on(o);
  // each old moon hangs as deep as a real one that wide, or as there's room for over the next floor down; one that's come
  // down lies half sunk in the dust
  for (const f of L.OLD) {
    const below = floorBelow(L, (f.x0 + f.x1) / 2, f.y + 40, f);
    const half = (f.x1 - f.x0) / 2;
    f.sunk = f.art === 'half' && below === GY && GY - f.y < 120;
    f.deep = f.art === 'sliver' ? 24 : f.sunk ? half : Math.max(54, Math.min(half * (f.art === 'half' ? 1 : 0.5), below - f.y - 66));
  }
  // the chest of drawers: the wall the shelves and the pulled-out drawers come out of, between the two rows of shelves
  const west = L.SHELVES.filter((s) => L.SHELVES.some((q) => q.x0 > s.x1));
  const east = L.SHELVES.filter((s) => !west.includes(s));
  L.CHEST = west.length && east.length ? { x0: Math.max(...west.map((s) => s.x1)) - 14, x1: Math.min(...east.map((s) => s.x0)) + 44, top: L.DECK ? L.DECK.y + 40 : L.TOP, bottom: GY } : null;
  for (const d of L.DRAWERS) d.tray = !(L.CHEST && d.x1 > L.CHEST.x0 && d.x0 < L.CHEST.x1);
  lock(L, map);
  return L;
}

// Every floor you stand on above the ground.
export function floorsUp(L) {
  return [...L.OLD, ...L.SHELVES, ...L.DRAWERS, ...[L.RING, L.ARC, L.CABINET, L.DECK, L.NET, L.BOARD, L.CRADLE].filter(Boolean)];
}
// The floor right under (x, y), at or below it.
export function floorBelow(L, x, y, but = null) {
  let best = groundY(L, x);
  for (const f of floorsUp(L)) {
    if (f === but) continue;
    const fy = f.pts ? lineY(f.pts, x) : f.y;
    if (x >= f.x0 && x <= f.x1 && fy >= y && fy < best) best = fy;
  }
  return best;
}
// The moon's rim at a height: [west, east], or null over or under it.
export function moonAt(L, y, out = 0) {
  const O = L.MOON;
  const r = O ? O.r + out : 0;
  if (!O || Math.abs(y - O.y) >= r) return null;
  const h = Math.sqrt(r * r - (y - O.y) ** 2);
  return [O.x - h, O.x + h];
}

// The floors props may stand on (a floor that follows a line lends its flat stretches).
export function floorsOf(L) {
  const flat = (f) => (f.pts ? f.pts.slice(1).flatMap(([x, y], i) => (y === f.pts[i][1] ? [[f.pts[i][0], x, y]] : [])) : [[f.x0, f.x1, f.y]]);
  return [...L.FLATS.filter(([, , y]) => y <= L.GY + 30), ...floorsUp(L).filter((f) => f !== L.CRADLE).flatMap(flat)];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the ways out, the climbs' feet and tops,
// the pedal, the lamp house, the gathering spots, the pool and each other. The painters draw where it says; `L.LOCKS`
// keeps what it did for the tests.
function lock(L, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} way out`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a climb's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a climb's top");
  }
  if (L.PEDAL) block(L.PEDAL.x - HALF.pedal, L.PEDAL.x + HALF.pedal, L.PEDAL.y, 'the pedal');
  if (L.HATCH) block(L.HATCH.x - HALF.hatch, L.HATCH.x + HALF.hatch, L.HATCH.y, 'the lamp house');
  if (L.FOOT) block(L.FOOT.x - HALF.foot, L.FOOT.x + HALF.foot, L.FOOT.y, "the stand's foot");
  for (const n of map.nodes ?? []) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  if (L.POOL) block(L.POOL.x0 - 10, L.POOL.x1 + 10, L.GY, 'the pool');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y, pad: 2 });
  for (const k of ONES) add(k, L.P[k], HALF[k]);
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    const g = o && got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  for (const k of ONES) L.P[k] = fix(k, L.P[k]);
  L.SIGNS = L.SIGNS.map((s, i) => fix(`sign${i}`, s));
}

// The ground things (on the floors), for the crowding and life checks: what each does, and when the moon's turned.
const DOOR_THINGS = {
  garden: { name: "the way back to the Sky Garden, an arch the garden's bindweed has got to first", x0: -50, x1: 50, signs: [[-50, -126, 50, -98]], life: 'its flowers turn to the moon and open wide when it comes round to full' },
  pier: { name: "the way on to Cloudcatch Pier, a gangway under a boat's lantern", x0: -50, x1: 52, signs: [[-50, -126, 50, -98]], life: 'its lantern swings with the swell and the rope creaks and slackens' },
  terrace: { name: 'the gate of the Moon Terrace, a ring of pale stone', x0: -48, x1: 48, signs: [[-50, -126, 50, -98]], life: 'bars of moonlight cross it till the terrace opens; then its light only breathes' },
};
const PROP_THINGS = {
  dent: ['the dent Twinkle left, with a ribbon round it', 'its ribbon lifts in the wind and the last of the sparkle in it glows and fades'],
  buckets: ['pots of moon paint, LIGHT and DARK', 'a drop runs down a pot and hangs; the brushes rock when you pass'],
  puddle: ['a puddle of spilt night under the moon', 'drops fall into it off the wet side and rings go out; the stars in it wink'],
  tickets: ["tonight's board: what the moon's supposed to be", 'its card flips over when the moon comes round to full, and back'],
  desk: ['the sorting desk, its scales out', 'the scales tip one way and the other as a new star goes in the pan'],
  jars: ['stars in jars, sorted by how bright', 'each one hops now and then to see out; all of them glow when the moon is full'],
  scope: ['the telescope they check the sky against', 'it follows you a little way, then swings back to the moon'],
  hook: ["the hook on the crown, where Celeste's dream net goes", 'its ring swings in the wind, and the net breathes once it is hung'],
  lantern: ['a lantern on the crown', 'it swings in the wind and its flame leans'],
};
const SIGN_NAMES = { repairs: 'MOON CLOSED, REPAIRS', pedal: 'TURNS MOON', landing: 'STARS LAND HERE', half: 'OLD MOONS', drop: 'STARS ONLY' };
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const t = DOOR_THINGS[d.kind];
    if (t) out.push({ x: d.x, y: d.y, ...t, foot: [Math.max(t.x0, -d.x), Math.min(t.x1, L.WIDTH - d.x)] });
  }
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  for (const [k, [name, life]] of Object.entries(PROP_THINGS)) put(L.P[k], HALF[k], name, life, ['dent', 'puddle'].includes(k) ? { low: true } : {});
  for (const s of L.SIGNS) put(s, HALF.sign, `a board lettered in starlight: ${SIGN_NAMES[s.say]}`, 'it swings on its hooks when you brush by; its letters light one star at a time');
  put(L.HATCH, HALF.hatch, 'the lamp house the moon is lit from, its door open and Twinkle in it', "Twinkle's light breathes out of it over the moon; it blazes when the moon comes round to full");
  put(L.FOOT, HALF.foot, "the foot of the moon's stand, its great wheel on it", 'its wheel turns when the pedal is trodden, and ticks back a tooth at a time');
  put(L.PEDAL, HALF.pedal, 'the pedal that turns the moon', 'it goes down under you and throws you up to the ring, and the whole moon rolls round through every phase', { low: true });
  return out;
}
export const TREE_REACH = 34;
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: cotton and wood out on the moondust; moon rock off the old moons; star anise on the
// sorting office's shelves, among the jars; fishing in the pool of night sky, off its board.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const [x0, x1, y] of L.FLATS) if (y === L.GY) for (const kind of ['fiber', 'wood']) out.push({ kind, y, x0, x1, name: 'the moondust' });
  for (const f of L.OLD) if (f.art !== 'sliver') out.push({ kind: 'ore', y: f.pts ? Math.min(...f.pts.map((p) => p[1])) : f.y, x0: f.x0 + 20, x1: f.x1 - 20, name: 'an old moon, all rock' });
  for (const f of L.SHELVES) out.push({ kind: 'herb', y: f.y, x0: f.x0 + 20, x1: f.x1 - 20, name: "a shelf of the sorting office, the anise drying on it" });
  if (L.BOARD) out.push({ kind: 'fish', y: L.BOARD.y, x0: L.BOARD.x0, x1: L.BOARD.x1, name: 'the board out over the pool of night sky' });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky: rose at the foot, deep blue over the crown, the stars out', f: 0, life: 'the stars wink; one lets go now and then and falls slowly, its light trailing; all of it pales when the moon is full' },
  { name: 'the great river of stars, right across it', f: 0.02, life: 'its light runs slowly along it' },
  { name: 'older moons, years of them, hanging off into the distance', f: 0.06, life: 'each turns a little on its thread; they all brighten when the moon is full' },
  { name: 'the neighbours: the Sky Garden in its bottle and Cloudcatch Pier\'s light, a long way off over the cloud', f: 0.08, life: "they ride up and down on the air; the pier's light comes round" },
  { name: 'the far moondust: dunes and old craters, stars lying where they fell', f: 0.2, life: 'the fallen stars glow and dim one after another; the dunes turn silver when the moon is full' },
];

// The door rules: every way out stands on a floor with room either side (map-edge doors need it only on the inward side),
// nothing climbable or another door on its floor crowds its doorway. tests/starfall.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
