// Where everything in the painted Starfall Heights stands, read from its map (data/maps.js starfall, and any layout
// edited in Tengu Studio laid over it), like Frozen Peak's (render/frozenpeak/layout.js). Nothing here is a position of
// its own: the workshop's cloud floor is the map's ground; the moon is its `moon` scenery (its middle and radius), up
// on its `jack`s; the scaffold decks are its `deck` platforms, the boards across the moon's face its `board`s, the
// moon's flattened top its `crown`; the ladders are its ropes (the painter's ladder is `painter`); the hatch, the paint
// pots, the moon-paint puddle, the board, the net hook, the star lantern, the timber stack, the lambs' cradle and the
// Sky Whale's way over are its `scenery`; the ways out its portals; the work lamps its lamps.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The sizes the layout plans round. A deck's planks and the beam under them; a board's; the hatch's opening (over its
// sill, the board it opens onto); the props' half widths.
export const DECK = { plank: 12, beam: 10 };
export const HATCH = { w: 150, h: 132, frame: 14 };
export const HALF = { pots: 112, puddle: 128, board: 70, hook: 16, lantern: 16, timber: 70, jack: 74, door: 40 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

// The moon's rim at height y: [west x, east x] (null above or below it).
export function moonAt(L, y) {
  const M = L.MOON;
  if (!M) return null;
  const d = y - M.y;
  if (Math.abs(d) >= M.r) return null;
  const w = Math.sqrt(M.r * M.r - d * d);
  return [M.x - w, M.x + w];
}
// The moon's surface under x, its lower half (where a jack's saddle meets it).
export const moonUnder = (L, x) => L.MOON.y + Math.sqrt(Math.max(0, L.MOON.r * L.MOON.r - (x - L.MOON.x) ** 2));

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const nodes = map.nodes ?? [];
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y });
  const moon = one('moon');
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 80,
    // the cloud floor's line, and its flat stretches (the basin by the pier sunk a step below the rest)
    TERRAIN: map.terrain ?? [[0, GY], [map.width, GY]],
    FLATS: [],
    MOON: moon ? { x: moon.x, y: moon.y, r: moon.r, paint: moon.paint ?? 0.5 } : null,
    // the scaffold decks (each standing on its posts, down to the floor under its ends), the boards across the
    // moon's face, the crown
    DECKS: plat('deck').map(span),
    BOARDS: plat('board').map(span),
    CROWN: plat('crown').map(span)[0] ?? null,
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom, Boolean(r.painter)]),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    JACKS: all('jack'),
    HATCH: one('hatch'),
    POTS: one('pots'),
    PUDDLE: one('puddle'),
    BOARD: one('board'),
    HOOK: one('hook'),
    LANTERN: one('lantern'),
    TIMBER: one('timber'),
    CRADLE: one('cradle'),
    WHALE: one('whale'),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'bulb').map((l) => ({ x: l.x, y: l.y })),
  };
  for (let i = 1; i < L.TERRAIN.length; i++) {
    const [x0, y0] = L.TERRAIN[i - 1];
    const [x1, y1] = L.TERRAIN[i];
    if (x1 !== x0 && y0 === y1) L.FLATS.push([x0, x1, y0]);
  }
  // (the basin: the deepest flat, not one of the little steps down into it)
  const sunk = L.FLATS.filter((f) => f[2] > GY).sort((a, b) => b[2] - a[2] || b[1] - b[0] - (a[1] - a[0]))[0];
  L.BASIN = sunk ? { x0: sunk[0], x1: sunk[1], y: sunk[2] } : null;
  // the hatch stands open on the board at its height, over the moon's face
  if (L.HATCH) {
    const b = L.BOARDS.find((f) => L.HATCH.x > f.x0 && L.HATCH.x < f.x1 && (L.HATCH.y == null || f.y === L.HATCH.y)) ?? L.BOARDS[0];
    L.HATCH = b ? { ...L.HATCH, y: b.y } : null;
  }
  // the jacks stand on the floor, their saddles up under the moon
  if (L.MOON) L.JACKS = L.JACKS.map((j) => ({ ...j, y: GY, top: Math.round(moonUnder(L, j.x)) }));
  else L.JACKS = [];
  // the cradle hangs off the board over it, on two ropes, riding between its `top` and `bottom`
  if (L.CRADLE) {
    const over = L.BOARDS.filter((f) => f.y < L.CRADLE.top && L.CRADLE.x > f.x0 && L.CRADLE.x < f.x1).sort((a, b) => b.y - a.y)[0];
    L.CRADLE = over ? { ...L.CRADLE, from: over.y } : null;
  }
  L.TOP = Math.min(...floorsUp(L).map((f) => f.y), GY);
  for (const o of [L.POTS, L.PUDDLE, L.BOARD, L.TIMBER]) if (o) o.y = o.y ?? GY;
  for (const o of [L.HOOK, L.LANTERN]) if (o) o.y = o.y ?? L.CROWN?.y ?? GY;
  lock(L, nodes, map);
  return L;
}

// Every floor you stand on above the ground, top surfaces only.
export function floorsUp(L) {
  return [...L.DECKS, ...L.BOARDS, ...(L.CROWN ? [L.CROWN] : [])];
}

// The floor right under (x, y), at or below it.
export function floorBelow(L, x, y) {
  let best = L.GY;
  for (const f of floorsUp(L)) if (x >= f.x0 && x <= f.x1 && f.y >= y && f.y < best) best = f.y;
  return best;
}

// The floors props may stand on: the cloud floor, the decks, the boards, the crown.
export function floorsOf(L) {
  return [...L.FLATS, ...floorsUp(L).map((f) => [f.x0, f.x1, f.y])];
}

// A deck's or a board's posts: down from each end to the floor under it (a board's middle hangs off the moon on
// brackets instead). [x, top, bottom] each.
export const POST_IN = 16;
// (each moved in toward the floor's middle, a little at a time, until it is clear of every ladder beside it and of the
// doorways on the floor it stands on: a post hidden behind a ladder's rail, or standing in a doorway, is out of place)
const POST_CLEAR = 30;
export function postsOf(L, f) {
  return [[f.x0 + POST_IN, 1], [f.x1 - POST_IN, -1]].map(([x0, s]) => {
    for (let x = x0; s > 0 ? x < f.x0 + (f.x1 - f.x0) / 2 : x > f.x0 + (f.x1 - f.x0) / 2; x += s * 6) {
      const b = floorBelow(L, x, f.y + 1);
      const ladder = L.LADDERS.some(([lx, t, lb]) => Math.abs(lx - x) < POST_CLEAR && t < b && lb > f.y);
      const door = L.DOORS.some((d) => d.y === b && Math.abs(d.x - x) < DOOR_CLEAR + 20);
      if (!ladder && !door) return [x, f.y, b];
    }
    return [x0, f.y, floorBelow(L, x0, f.y + 1)];
  });
}
// A board's brackets: where it crosses the moon's face, bolted to it every so often.
export function bracketsOf(L, f) {
  const m = moonAt(L, f.y + 30);
  if (!m) return [];
  const out = [];
  const a = Math.max(f.x0 + 80, m[0] + 60);
  const b = Math.min(f.x1 - 80, m[1] - 60);
  const n = Math.max(1, Math.round((b - a) / 260));
  for (let i = 0; i <= n; i++) out.push(Math.round(a + ((b - a) * i) / n));
  // (none behind a ladder that stands on it or leans on it)
  return out.filter((x) => !L.LADDERS.some(([lx, t, bt]) => (t === f.y || bt === f.y) && Math.abs(lx - x) < 40));
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the ways out, the ladders' feet and
// tops, the jacks, the gathering spots, the fishing spot and each other. The painters draw where it says; `L.LOCKS`
// keeps what it did for the tests.
function lock(L, nodes, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} way out`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a ladder's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a ladder's top");
  }
  for (const j of L.JACKS) block(j.x - HALF.jack, j.x + HALF.jack, j.y, 'a jack');
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  for (const f of SPOTS[map.id] ?? []) block(Math.min(f.x, f.bx) - 24, Math.max(f.x, f.bx) + 24, f.y, 'the fishing spot');
  if (L.HATCH) block(L.HATCH.x - HATCH.w / 2 - 10, L.HATCH.x + HATCH.w / 2 + 10, L.HATCH.y, 'the hatch');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  add('puddle', L.PUDDLE, HALF.puddle);
  add('pots', L.POTS, HALF.pots);
  add('board', L.BOARD, HALF.board);
  add('timber', L.TIMBER, HALF.timber);
  add('hook', L.HOOK, HALF.hook);
  add('lantern', L.LANTERN, HALF.lantern);
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    if (!o) return o;
    const g = got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  for (const [k, id] of [['PUDDLE', 'puddle'], ['POTS', 'pots'], ['BOARD', 'board'], ['TIMBER', 'timber'], ['HOOK', 'hook'], ['LANTERN', 'lantern']]) L[k] = fix(id, L[k]);
}

// The ground things (on the floors), for the crowding and life checks.
const DOOR_THINGS = {
  garden: { name: 'the cloud stair down to the Sky Garden', x0: -40, x1: 90, signs: [[34, -104, 150, -78]], life: 'garden petals blow up the stair out of the Sky Garden and drift off over the floor; its lamp glows; the cloud steps breathe in and out' },
  pier: { name: 'the cloud gangway out to Cloudcatch Pier', x0: -90, x1: 40, signs: [[-150, -104, -34, -78]], life: 'its rope rails sway and creak; a little pier lamp at its post swings; a gull feather rocks past now and then on the sea air coming up it' },
  terrace: { name: "the moonlight stair up to the Moon Terrace", x0: -60, x1: 60, signs: [[-140, -104, -30, -78]], life: 'its moonlight steps shimmer upward one after another; until the terrace opens, soft bars of moonlight across it hum and pulse; then they are gone and the steps glow warm' },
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
  for (const j of L.JACKS) put(j, HALF.jack, 'a red bottle jack holding the moon up', 'its chrome ram glints; now and then it lets out a little hiss of air and settles a hair; its pump handle rocks in its socket when you pass');
  put(L.POTS, HALF.pots, 'the phase paint: pots of FULL, HALF, CRESCENT and NEW', 'the paint in each pot shines and slowly swirls; a drip runs down the side of NEW and gets wiped back; their lids rattle when you pass', { low: true });
  put(L.PUDDLE, HALF.puddle, 'a puddle of spilt moon paint', 'it glows softly and ripples when anything steps near; slow rings cross it; a drop falls into it now and then off the moon high above', { low: true });
  put(L.BOARD, HALF.board, 'the board: MOON: IN FOR REPAIRS. back by full. sorry about the dark nights', 'it rocks a little on its legs; its chalk words glow faintly at night; a corner of its notice flutters in the high air', { low: true });
  put(L.TIMBER, HALF.timber, 'the stack of scaffold timber', 'its loose top plank rocks when you pass; a rope round it sways; sawdust puffs off it now and then', { low: true });
  put(L.HOOK, HALF.hook, 'the net hook on the moon\'s crown (for the dream net)', 'its loop of rope swings in the high wind; a few dream motes drift up past it and catch on it for a moment', { low: true });
  put(L.LANTERN, HALF.lantern, 'the star lantern\'s post on the moon\'s crown', 'its little flame flickers and breathes; it glows warm at night; it turns a touch on its hook in the wind', { low: true });
  if (L.HATCH) put(L.HATCH, HATCH.w / 2, 'the moon\'s hatch, standing open: TEMPORARY BULB', 'its door rocks on its hinge; Twinkle\'s light breathes out of it over the board; the TEMPORARY BULB board under it swings on its strings', { low: true });
  return out;
}
// (no trees here)
export const TREE_REACH = 0;
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: moon rock knocked off in the repairs, lying on the floor under the moon; wood at
// the timber stack; star anise sprouting where the phase paint spilled by its pots; cloud cotton grown out of the
// cloud floor by the garden's stair; fishing in the little pool of night sky in the basin by the pier's gangway.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.MOON) out.push({ kind: 'ore', y: L.GY, x0: L.MOON.x - L.MOON.r, x1: L.MOON.x + L.MOON.r, name: 'moon rock knocked off in the repairs, on the floor under the moon' });
  if (L.TIMBER) out.push({ kind: 'wood', y: L.TIMBER.y, x0: L.TIMBER.x - 160, x1: L.TIMBER.x + 160, name: 'off-cuts by the stack of scaffold timber' });
  if (L.POTS) out.push({ kind: 'herb', y: L.POTS.y, x0: L.POTS.x - 300, x1: L.POTS.x + 300, name: 'star anise sprouting where the phase paint spilled' });
  const garden = L.DOORS.find((d) => d.kind === 'garden');
  if (garden) out.push({ kind: 'fiber', y: garden.y, x0: garden.x + 100, x1: garden.x + 360, name: 'cloud cotton grown out of the floor by the garden stair' });
  const pier = L.DOORS.find((d) => d.kind === 'pier');
  if (L.BASIN) out.push({ kind: 'fish', y: L.BASIN.y, x0: L.BASIN.x0, x1: L.BASIN.x1, name: 'the pool of night sky in the floor by the pier gangway' });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky: deep night blue, stars all over it, the Moon Terrace a little bright terrace floating high up in the east', f: 0, life: 'the stars twinkle each on its own beat; now and then one falls in a soft streak; the terrace\'s light breathes' },
  { name: 'the far sea of clouds, the Sky Garden\'s islands floating in the west, the star yard on it (spare stars hung out on lines, a crane holding a spare crescent)', f: 0.05, life: 'the cloud sea rolls slowly; the islands bob on their own beats; their little waterfalls glint; the hung stars swing on their strings and glow; the crescent turns on its hook' },
  { name: 'the middle cloud banks, Cloudcatch Pier\'s posts and its lighthouse in the east', f: 0.12, life: 'the lighthouse lamp turns and sweeps; the banks drift; pier lamps wink' },
  { name: 'the near cloud drifts behind the workshop floor, spare parts stacked on them: crates of stars, a coil of moon rope', f: 0.26, life: 'the drifts breathe and roll; a star in an open crate blinks awake and settles; wisps blow off the crests' },
];

// The door rules (as the peak's): every way out stands on a floor with room either side (map-edge doors need it only
// on the inward side), nothing climbable or another door on its floor crowds its doorway. tests/starfall.test.js holds
// them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
