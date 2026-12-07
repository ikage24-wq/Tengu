// Where everything in the painted Serpent Springs stands, read from its map (data/maps.js springs, and any layout edited
// in Tengu Studio laid over it), like the Crystal Cave's (render/crystalcave/layout.js). Nothing here is a position of
// its own: the ground and the fishing pool sunk in it are the map's terrain and water; the bathhouse's floors are its
// `deck` platforms (each names the room standing on it), its roof with the Grand Bath its `roof` platform (`basin`: the
// bath's stretch); the plank bridge behind the falls, the cliff's ledges and the snowy top are platforms too (by
// `art`); the bamboo ladders are its ropes; the leaky valve's steam is its updraft; the serpent standpipe, the falls,
// the front door, the desk, the tubs and the rest are its `scenery`; the doors are its portals; the lanterns its lamps.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.updrafts, map.lamps, map.portals, map.scenery, map.nodes]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The ground's height at x (its terrain line: the yard, the fishing pool's bed sunk in it).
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

// The sizes the layout plans round. A bath floor's slab, how far its tiled eave sticks out past the walls and how far
// that hangs; the corner posts' width. A cliff ledge's rock under its floor: how deep at its tip, how much deeper
// toward its wall. The plank bridge: its planks' depth, its rope rail's height. The Grand Bath: how far its back rim
// stands over the floor you wade on, where its water's surface is, its front lip. The serpent standpipe: how far it
// winds either side of its line, how high its neck rises over the roof before it bends to the bath. The props' half
// widths.
export const DECK = { deep: 16, eave: 64, drop: 34, post: 14 };
export const LEDGE = { tip: 40, grow: 0.2, most: 200 };
export const PLANK = { deep: 9, rail: 36 };
export const BATH = { back: -26, surf: -13, lip: 2 };
export const PIPE = { r: 9, wind: 15, wave: 0.0196, neck: 96 };
export const HALF = { sign: 22, frontdoor: 50, desk: 44, shop: 72, tub: 52, basket: 20, buckets: 24, cubbies: 40, pingpong: 60, staff: 34, scale: 22, sauna: 78, milk: 28, chimney: 30, trellis: 44, stone: 14 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const nodes = map.nodes ?? [];
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y });
  const w = map.water?.[0] ?? null;
  const roof = plat('roof')[0];
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 80,
    TERRAIN: T,
    FLATS: [],
    // the quiet hot pool you fish in: its water (x0..x1, the surface y) and its bed
    POOL: w ? { x0: w.x1, x1: w.x2, y: w.y, bed: Math.max(...T.filter(([x]) => x > w.x1 && x < w.x2).map((p) => p[1]), w.y) } : null,
    // the bathhouse's floors, bottom first (the room standing on each), and its roof: the Grand Bath (its basin b0..b1)
    DECKS: plat('deck').map((p) => ({ ...span(p), room: p.room })).sort((a, b) => b.y - a.y),
    ROOF: roof ? { ...span(roof), b0: roof.basin[0], b1: roof.basin[1] } : null,
    PLANKS: plat('plank').map(span),
    // the cliff's ledges, growing out of the east wall (`wall` 1), and the snowy top the falls pour off
    LEDGES: plat('ledge').map((p) => ({ ...span(p), wall: p.wall === 'west' ? -1 : 1, rose: Boolean(p.rose) })),
    TOPL: plat('top').map(span)[0] ?? null,
    JETTY: plat('jetty').map(span)[0] ?? null,
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    LIFT: (map.updrafts ?? []).find((u) => u.kind === 'boiler') ?? null,
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    PIPE: one('pipe'),
    FALLS: one('falls'),
    FRONTDOOR: one('frontdoor'), DESK: one('desk'), PRICES: one('prices'), SHOP: one('shop'),
    TUBS: all('tub'), BASKET: one('basket'), LINE: one('line'), BUCKETS: one('buckets'),
    CUBBIES: one('cubbies'), PINGPONG: one('pingpong'), STAFF: one('staff'),
    SCALE: one('scale'), SAUNA: one('sauna'), MILK: one('milk'),
    CHIMNEY: one('chimney'), TRAY: one('tray'), TRELLIS: one('trellis'),
    SIGNS: all('sign'),
    PAPER: (map.lamps ?? []).filter((l) => l.art === 'paper').map((l) => ({ x: l.x, y: l.y })),
    STONE: (map.lamps ?? []).filter((l) => l.art === 'stone').map((l) => ({ x: l.x, y: l.y })),
  };
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 !== x0 && y0 === y1) L.FLATS.push([x0, x1, y0]);
  }
  // the tower: its walls' span (the decks'), its rooms from the ground hall up (each from its floor to its ceiling,
  // the next floor up), the roof on top
  if (L.DECKS.length && L.ROOF) {
    const x0 = Math.min(...L.DECKS.map((d) => d.x0));
    const x1 = Math.max(...L.DECKS.map((d) => d.x1));
    const ys = [GY, ...L.DECKS.map((d) => d.y), L.ROOF.y];
    L.TOWER = { x0, x1, top: L.ROOF.y, w: x1 - x0 };
    L.ROOMS = ys.slice(0, -1).map((y, i) => ({ x0, x1, y, top: ys[i + 1], room: i === 0 ? 'hall' : L.DECKS[i - 1].room }));
  } else {
    L.TOWER = null;
    L.ROOMS = [];
  }
  L.TOP = Math.min(...floorsUp(L).map((f) => f.y), GY);
  // the falls: off the snowy top's west lip, all the way down to the ground (the plank bridge passes behind them)
  if (L.FALLS && L.TOPL) L.FALLS = { ...L.FALLS, x0: L.FALLS.x - L.FALLS.w / 2, x1: L.FALLS.x + L.FALLS.w / 2, top: L.TOPL.y, foot: GY };
  else L.FALLS = null;
  L.GROTTO = L.DOORS.find((d) => d.kind === 'grotto') ?? null;
  // the standpipe: from the ground up the tower's west wall, its neck over the roof, its head pouring into the bath's
  // west end
  if (L.PIPE && L.ROOF) L.PIPE = { ...L.PIPE, foot: GY, top: L.ROOF.y - PIPE.neck, pour: L.ROOF.b0 + 34 };
  else L.PIPE = null;
  const onFloorY = (o) => o && (o.y = o.y ?? groundY(L, o.x));
  for (const o of [L.FRONTDOOR, L.DESK, L.PRICES, L.SHOP, L.BASKET, L.LINE, L.BUCKETS, L.CUBBIES, L.PINGPONG, L.STAFF, L.SCALE, L.SAUNA, L.MILK, L.CHIMNEY, L.TRAY, L.TRELLIS, ...L.TUBS, ...L.SIGNS]) onFloorY(o);
  // the stone lanterns stand on the floor just under their glow
  L.STONE = L.STONE.map((l) => ({ ...l, foot: floorBelow(L, l.x, l.y) }));
  // (a ledge keeps its hanging drips clear of the ladders leaning on it)
  for (const f of [...L.LEDGES, ...(L.TOPL ? [L.TOPL] : [])]) f.clear = L.LADDERS.filter(([x, t]) => t === f.y && x >= f.x0 && x <= f.x1).map(([x]) => x - f.x0);
  lock(L, nodes, map);
  return L;
}

// Every floor you stand on above the ground, top surfaces only.
export function floorsUp(L) {
  return [...L.DECKS, ...(L.ROOF ? [L.ROOF] : []), ...L.PLANKS, ...L.LEDGES, ...(L.TOPL ? [L.TOPL] : [])];
}

// The floor right under (x, y), at or below it: a deck, the roof, a plank, a ledge, the pool's water, or the ground.
export function floorBelow(L, x, y) {
  let best = groundY(L, x);
  if (L.POOL && x > L.POOL.x0 && x < L.POOL.x1) best = Math.min(best, L.POOL.y);
  for (const f of floorsUp(L)) if (x >= f.x0 && x <= f.x1 && f.y >= y && f.y < best) best = f.y;
  return best;
}

// A cliff ledge's underside at x: as deep as LEDGE.tip at its tip, deeper toward its wall (an easing curve), so it
// reads as a shelf grown out of the cliff. (Its depth under the floor line.)
export function ledgeDeep(f, x) {
  const len = f.x1 - f.x0;
  const fromTip = (f.wall ?? 1) < 0 ? f.x1 - x : x - f.x0;
  const u = Math.max(0, Math.min(1, fromTip / Math.max(1, len)));
  return LEDGE.tip + Math.min(LEDGE.most, len * LEDGE.grow) * u * u * (3 - 2 * u);
}

// The standpipe's middle at height y (it winds up the wall like a serpent), and its neck's and head's line over the
// roof: up from the wall, bending east over the roof's west end and down to the bath (points, for the art and its
// steam).
export const pipeAt = (L, y) => L.PIPE.x + PIPE.wind * Math.sin((L.PIPE.foot - y) * PIPE.wave);
export function pipeNeck(L) {
  const P = L.PIPE;
  const x0 = pipeAt(L, L.ROOF.y);
  const top = P.top;
  const hx = P.pour;
  // (a round arch: up off the wall, over, and down to the head, which hangs a little way over the water)
  return [[x0, L.ROOF.y], [x0 + 2, top + 44], [x0 + 22, top + 10], [(x0 + hx) / 2, top - 6], [hx - 26, top + 8], [hx - 6, top + 34], [hx, top + 56]];
}

// The floors props may stand on: the dry ground (never the pool's bed), the decks, the roof, the ledges, the top.
export function floorsOf(L) {
  const dry = L.FLATS.filter(([a, b, y]) => !(L.POOL && a >= L.POOL.x0 - 2 && b <= L.POOL.x1 + 2 && y > L.POOL.y));
  return [...dry, ...floorsUp(L).map((f) => [f.x0, f.x1, f.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ladders' feet and
// tops, the steam lift's foot and top, the gathering spots, the fishing sign, the pool, the bath, the falls and each
// other. The painters draw where it says; `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a ladder's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a ladder's top");
  }
  if (L.LIFT) {
    const d = L.LIFT;
    block(d.x - d.w / 2 - 10, d.x + d.w / 2 + 10, d.bottom, "the steam lift's foot");
    block(d.x - d.w / 2 - 10, d.x + d.w / 2 + 10, floorBelow(L, d.x, d.top), "the steam lift's top");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  for (const f of SPOTS[map.id] ?? []) {
    block(f.x - 14, f.x + 14, f.y, 'the fishing spot');
    if (f.sign) block(f.sign.x - 16, f.sign.x + 16, f.sign.y, 'the fishing sign');
  }
  if (L.POOL) block(L.POOL.x0 - 10, L.POOL.x1 + 10, L.GY, 'the fishing pool');
  if (L.ROOF) block(L.ROOF.b0 - 6, L.ROOF.b1 + 6, L.ROOF.y, 'the Grand Bath');
  if (L.FALLS) block(L.FALLS.x0 - 8, L.FALLS.x1 + 8, L.GY, 'the falls');
  if (L.PIPE) block(L.PIPE.x - PIPE.wind - PIPE.r - 4, L.PIPE.x + PIPE.wind + PIPE.r + 4, L.GY, 'the standpipe');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  add('frontdoor', L.FRONTDOOR, HALF.frontdoor);
  add('shop', L.SHOP, HALF.shop);
  add('desk', L.DESK, HALF.desk);
  L.TUBS.forEach((t, i) => add(`tub${i}`, t, HALF.tub));
  add('sauna', L.SAUNA, HALF.sauna);
  add('pingpong', L.PINGPONG, HALF.pingpong);
  add('staff', L.STAFF, HALF.staff);
  add('cubbies', L.CUBBIES, HALF.cubbies);
  add('milk', L.MILK, HALF.milk);
  add('scale', L.SCALE, HALF.scale);
  add('basket', L.BASKET, HALF.basket);
  add('buckets', L.BUCKETS, HALF.buckets);
  add('chimney', L.CHIMNEY, HALF.chimney);
  add('trellis', L.TRELLIS, HALF.trellis);
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  L.STONE.forEach((s, i) => props.push({ id: `stone${i}`, x: s.x, half: HALF.stone, y: s.foot, pad: 2 }));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    if (!o) return o;
    const g = got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  for (const [k, id] of [['FRONTDOOR', 'frontdoor'], ['SHOP', 'shop'], ['DESK', 'desk'], ['SAUNA', 'sauna'], ['PINGPONG', 'pingpong'], ['STAFF', 'staff'], ['CUBBIES', 'cubbies'], ['MILK', 'milk'], ['SCALE', 'scale'], ['BASKET', 'basket'], ['BUCKETS', 'buckets'], ['CHIMNEY', 'chimney'], ['TRELLIS', 'trellis']]) L[k] = fix(id, L[k]);
  L.TUBS = L.TUBS.map((t, i) => fix(`tub${i}`, t));
  L.SIGNS = L.SIGNS.map((s, i) => fix(`sign${i}`, s));
  L.STONE = L.STONE.map((s, i) => {
    const g = got[`stone${i}`];
    return g && !g.why ? { ...s, x: g.x, foot: g.y } : s;
  });
}

// The ground things (on the floors), for the crowding and life checks.
const DOOR_THINGS = {
  cave: { name: "the Crystal Cave's tunnel", x0: -70, x1: 76, signs: [[36, -98, 150, -72]], life: 'the springs\' steam is drawn into its mouth in long curls (the warm draught leaving for the cave); its crystals glint; a cool lilac glow breathes inside' },
  peak: { name: 'the snowy road up to Frozen Peak', x0: -40, x1: 60, signs: [[-150, -98, -40, -72]], life: 'cold daylight breathes inside it; the signboard\'s icicles drip; its little pine sheds a pat of snow as you pass' },
  candy: { name: 'the pink sugar-rock arch to the Candy Volcano road', x0: -64, x1: 64, signs: [[-150, -98, -62, -72]], life: 'its sugar crystals twinkle in turn; a warm caramel glow breathes inside; soft sugar-pink motes of sweet air rise from its mouth' },
  grotto: { name: "the rose arch behind the falls: Lilith's Rose Grotto", x0: -52, x1: 52, signs: [], life: 'the falls pour in front of it; its roses glow rose-pink and breathe, petals drifting down (thick thorny roses across it until the story opens it; the springs\' stolen warmth runs to it, rose-pink, while they are cold)' },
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
  put(L.FRONTDOOR, HALF.frontdoor, "Grandma's front door, under Marlo's rent notices", 'one more notice slides down the pile now and then; the pinned ones lift at their corners when you pass; steam curls out round the door (after Spa Day the door stands open, the warm hall light breathing in it)');
  put(L.DESK, HALF.desk, 'the front desk and its bell', 'the bell rings itself with a little shiver when you pass ("ring for service"); a glint runs over its dome now and then');
  put(L.SHOP, HALF.shop, 'the gift shop', 'shut: its shutter rattles a touch as you pass and steam seeps through the slats; open after Spa Day: its lamp glows, breathing, and the things on its shelves twinkle in turn');
  L.TUBS.forEach((t) => put(t, HALF.tub, `the small bath No. ${t.n} behind its screen (OCCUPIED)`, 'steam pours up over the screen; soap bubbles drift up and pop; a splash leaps over the rim now and then; its OCCUPIED sign swings when you pass'));
  put(L.BASKET, HALF.basket, 'the clothes basket: veils, bangles, one pair of slippers (whose?)', 'its bangles glint, now one, now the other', { low: true });
  put(L.BUCKETS, HALF.buckets, 'the stack of bath buckets and stools', 'a drip swells on the top bucket, falls into the one below and rings there', { low: true });
  put(L.CUBBIES, HALF.cubbies, 'the shoe cubbies (empty: Lamias have no feet)', 'a glint runs along its polished top now and then (nothing else stirs: nobody has put a shoe in it for years)');
  put(L.PINGPONG, HALF.pingpong, 'the ping-pong table', 'the ball plays on by itself, over the net and back, a bounce each side; it leaps higher when you pass');
  put(L.STAFF, HALF.staff, 'the STAFF ONLY door (we are the staff now)', 'light breathes through its little window and under it; its sign swings when you pass');
  put(L.SCALE, HALF.scale, 'the weighing scale (it measures length)', 'its needle swings round and wobbles when you step by, then settles', { low: true });
  put(L.SAUNA, HALF.sauna, 'the sauna cabin', 'steam seeps out over its door in soft puffs; its little window fogs and clears; its coals glow, breathing');
  put(L.MILK, HALF.milk, 'the fruit milk cooler', 'its light hums and flickers; the bottles\' caps glint in turn; cold mist rolls off its foot');
  put(L.CHIMNEY, HALF.chimney, "the boiler's chimney", 'steam rises off it straight up in fat puffs; its fire glows in its little door, breathing; its cap glows warm at night');
  put(L.TRELLIS, HALF.trellis, "Lilith's rose trellis", 'its roses breathe rose-pink and shed petals straight down');
  for (const s of L.SIGNS) put(s, HALF.sign, SIGN_NAMES[s.say] ?? 'a sign', 'its board glints now and then; steam beads on it and a drop runs down', { low: true });
  for (const s of L.STONE) out.push({ x: s.x, y: s.foot, name: 'a mineral-stone lantern', x0: -HALF.stone, x1: HALF.stone, low: true, life: 'its flame flickers behind its paper; it glows warm at night' });
  return out;
}
const SIGN_NAMES = { valve: "Grandma's sign by the leaky valve: STEAM. DO NOT STAND HERE", grand: 'the GRAND BATH sign (residents only: that is us)' };
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: bamboo at the foot of the cave mountain's bluff (wood); lotus on the pool's bank and
// in the seeps on the cliff's ledges (fiber); steam ginger in the warm mist by the falls and on the ledges; a mining
// rock up on the snowy top and the ledges; fishing off the jetty.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const west = L.TOWER ? L.TOWER.x0 : L.WIDTH / 2;
  out.push({ kind: 'wood', y: L.GY, x0: 90, x1: west - 60, name: "a bamboo clump at the foot of the cave mountain's bluff" });
  if (L.POOL && L.FALLS) out.push({ kind: 'fiber', y: L.GY, x0: L.POOL.x1 + 10, x1: L.FALLS.x0 - 10, name: "lotus on the fishing pool's bank" });
  if (L.FALLS) out.push({ kind: 'herb', y: L.GY, x0: L.FALLS.x1 + 30, x1: L.WIDTH - 40, name: 'steam ginger in the warm mist by the falls' });
  for (const f of L.LEDGES) {
    out.push({ kind: 'fiber', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: "lotus in a seep on a cliff ledge" });
    out.push({ kind: 'herb', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'steam ginger on a warm cliff ledge' });
    out.push({ kind: 'ore', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'a mining rock on a cliff ledge' });
  }
  if (L.TOPL) out.push({ kind: 'ore', y: L.TOPL.y, x0: L.TOPL.x0 + 30, x1: L.TOPL.x1 - 30, name: 'a mining rock on the snowy top' });
  if (L.JETTY) out.push({ kind: 'fish', y: L.JETTY.y, x0: L.JETTY.x0 + 20, x1: L.JETTY.x1 - 6, name: "the jetty's end over the quiet hot pool" });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky and Frozen Peak: the great white mountain in the east, the Candy Volcano\'s pink cone beside it', f: 0, life: 'snow glitter twinkles on the Peak\'s slopes; the volcano puffs a pink sugar-steam ring now and then, rising straight up' },
  { name: 'the far valley: misty blue-green hills, far hot springs steaming among them, the cave mountain\'s lavender shoulder in the west', f: 0.05, life: 'thin columns of steam rise straight up off the far springs, each on its own slow beat; mist banks breathe between the hills' },
  { name: 'the middle slopes: bamboo groves and round pines, a far red bathhouse gate, a string of lanterns', f: 0.12, life: 'the lanterns glow at dusk, each on its own beat; a far little falls glints' },
  { name: 'the near rocks: warm mineral crags right behind the play floors, hung with ferns, steam seeping from their cracks', f: 0.26, life: 'steam seeps from the cracks and rises; drops fall from the ferns\' tips' },
];

// The door rules (as the cave's): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door on its floor crowds its doorway. tests/serpentsprings.test.js
// holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
