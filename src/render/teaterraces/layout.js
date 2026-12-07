// Where everything on the painted Tanuki Tea Terraces stands, read from its map (data/maps.js tea, and any layout
// edited in Tengu Studio laid over it), like the Fox Shrine Path's (render/shrinepath/layout.js). Nothing here is a
// position of its own: the ground and the iced pond sunk in it are the map's terrain and water; the summit, the three
// pool terraces down the middle and the tea rows on the flanks are its platforms (by `art`); the ice cubes and the
// lemon slice on the pond too; the bamboo ladders are its ropes; the kettle lid is its spring; the hot pool's steam is
// its updraft; the teapot hut, Sencha's stall, the straw, the temperature signs and the stone lanterns are its
// `scenery`; the doors are its portals. The falls are worked out from them: the pour from the hut's spout down to the
// pool under it, and each pool's spill down to the next floor under it, so whatever the studio moves, the tea follows.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.springs, map.updrafts, map.lamps, map.portals, map.scenery, map.nodes, map.npcs]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The ground's height at x (its terrain line: the floor, the iced pond's bed sunk in it).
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

// The sizes of the pieces the layout plans round. The teapot hut: its belly's half width, its spout's tip (from the
// hut's foot), its door. The temperature signs' and lanterns' half widths. The terraces' stone risers under each floor.
// (its round window at `win`, its door's middle at `door`, the lid's rim at `lid`)
export const HUT = { half: 104, h: 196, spout: [172, -92], door: 20, win: [-40, -92], lid: -130 };
export const STALL = { half: 82, h: 118 };
export const HALF = { hut: 112, stall: 84, sign: 20, toro: 16, straw: 12 };
export const RISER = 64;
// how far the mountain reaches past a floor's end (its outer rim), and how far its riser leans back under it
export const RIM_OUT = 26;
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => all(kind)[0] ?? null;
  const nodes = map.nodes ?? [];
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y }));
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const w = map.water?.[0] ?? null;
  const L = {
    GY, WIDTH: map.width, H: map.height,
    TERRAIN: T,
    FLATS: [],
    // the iced pond: its water (x0..x1, the surface y) and its bed
    POND: w ? { x0: w.x1, x1: w.x2, y: w.y, bed: Math.max(...T.filter(([x]) => x > w.x1 && x < w.x2).map((p) => p[1]), w.y) } : null,
    SUMMIT: plat('summit').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y }))[0] ?? null,
    // the pool terraces down the middle, hottest at the top: each its pool (b0..b1) and the spot its tea spills from
    POOLS: plat('pool').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, temp: p.temp, b0: p.basin[0], b1: p.basin[1], spill: p.spill })).sort((a, b) => a.y - b.y),
    // the tea rows on the flanks
    ROWS: plat('rows').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, side: p.x + p.w / 2 < map.width / 2 ? -1 : 1 })),
    ICE: plat('ice').map((p) => ({ x: p.x + p.w / 2, w: p.w, y: p.y })),
    LEMONS: plat('lemon').map((p) => ({ x: p.x, w: p.w, y: p.y, drift: p.drift ?? null })),
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    LIDS: (map.springs ?? []).filter((s) => s.kind === 'lid').map((s) => ({ x: s.x, y: s.y, up: s.up })),
    STEAM: (map.updrafts ?? []).find((u) => u.kind === 'steam') ?? null,
    HUT: one('hut'),
    STALL: one('stall'),
    STRAW: one('straw'),
    SIGNS: all('sign').map((s) => ({ ...s })),
    TOROS: all('toro').map((s) => ({ ...s })),
    STALL_LAMPS: lamps('stall'),
    TORO_LAMPS: lamps('toro'),
    ROW_LAMPS: lamps('row'),
    HUT_LAMPS: lamps('hut'),
    CAVE_LAMPS: lamps('cave'),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    SENCHA: (map.npcs ?? []).find((n) => n.id === 'sencha') ?? null,
  };
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 !== x0 && y0 === y1) L.FLATS.push([x0, x1, y0]);
  }
  if (L.HUT) L.HUT = { ...L.HUT, y: L.HUT.y ?? L.SUMMIT?.y ?? GY };
  if (L.STALL) L.STALL = { ...L.STALL, y: L.STALL.y ?? groundY(L, L.STALL.x) };
  // (the straw's foot on the pond's bed right under it, where it's pushed in)
  if (L.STRAW) L.STRAW = { ...L.STRAW, y: L.STRAW.y ?? groundY(L, L.STRAW.x) };
  L.SIGNS = L.SIGNS.map((s) => ({ ...s, y: s.y ?? groundY(L, s.x) }));
  L.TOROS = L.TOROS.map((s) => ({ ...s, y: s.y ?? groundY(L, s.x) }));
  L.CAVE = L.DOORS.find((d) => d.kind === 'cave') ?? null;
  // (the falls once before the lock, so the signs keep clear of where the tea lands, and again after it, from the
  // hut where the lock left it)
  L.FALLS = falls(L);
  lock(L, nodes);
  L.FALLS = falls(L);
  L.SIL = silhouette(L);
  return L;
}

// Every floor you stand on, top surfaces only: the summit, the pool terraces, the tea rows (the pond's ice and lemon
// are the pond's, not the mountain's).
export const terracesOf = (L) => [...(L.SUMMIT ? [L.SUMMIT] : []), ...L.POOLS, ...L.ROWS];

// The floor right under (x, y), at or below it: a terrace, the pond's water, or the ground.
export function floorBelow(L, x, y) {
  let best = groundY(L, x);
  if (L.POND && x > L.POND.x0 && x < L.POND.x1) best = Math.min(best, L.POND.y);
  for (const f of terracesOf(L)) if (x >= f.x0 && x <= f.x1 && f.y > y && f.y < best) best = f.y;
  return best;
}

// The falls: the hut's pour from its spout's tip down into the pool under it, then each pool's spill down to whatever
// is under it (the next pool, the iced pond). Each { x, top, bottom, from, to, kind: 'pour' | 'spill' }, `to` the temp
// of the pool it lands in (or 'iced').
function falls(L) {
  const out = [];
  const landOn = (x, y) => {
    const b = floorBelow(L, x, y);
    const pool = L.POOLS.find((p) => p.y === b && x >= p.b0 && x <= p.b1);
    return { y: b, to: pool ? pool.temp : L.POND && b === L.POND.y ? 'iced' : null };
  };
  if (L.HUT) {
    const x = L.HUT.x + HUT.spout[0];
    const top = L.HUT.y + HUT.spout[1] + 6;
    const l = landOn(x, L.HUT.y);
    out.push({ x, top, bottom: l.y, from: 'hut', to: l.to, kind: 'pour' });
  }
  for (const p of L.POOLS) {
    if (p.spill == null) continue;
    const l = landOn(p.spill, p.y);
    out.push({ x: p.spill, top: p.y, bottom: l.y, from: p.temp, to: l.to, kind: 'spill' });
  }
  return out;
}

// The mountain's outline, west and east: from the summit down, out past each floor's outer end (its rim), down its
// riser, then down the bank to the next floor further out. Floors running off the map's edge (the cave road) carry
// the mountain to the edge there (the Crystal Cave's mountain takes it on). Each side a list of [x, y], top to bottom.
function silhouette(L) {
  const floors = terracesOf(L).sort((a, b) => a.y - b.y);
  const side = (s) => {
    const pts = [];
    let reach = null;
    for (const f of floors) {
      const end = s < 0 ? f.x0 - RIM_OUT : f.x1 + RIM_OUT;
      const edge = s < 0 ? end <= 0 : end >= L.WIDTH;
      const x = edge ? (s < 0 ? -60 : L.WIDTH + 60) : end;
      if (reach != null && (s < 0 ? x >= reach : x <= reach)) continue;
      // (a floor running off the map, the cave road: the mountain drops to it right past the floor above, and runs on
      // along it, so the road has sky over it)
      if (edge && pts.length) pts.push([pts[pts.length - 1][0] + s * 54, f.y]);
      pts.push([x, f.y], [x - s * 6, f.y + RISER]);
      reach = x;
    }
    const foot = s < 0 ? Math.min(reach ?? 0, 40) - 80 : Math.max(reach ?? L.WIDTH, L.WIDTH - 40) + 80;
    pts.push([foot, L.GY + 4]);
    return pts;
  };
  return { west: side(-1), east: side(1), top: L.SUMMIT ? L.SUMMIT.y : L.GY };
}

// The floors props may stand on: the dry ground (never the pond's bed), the summit, the tea rows.
export function floorsOf(L) {
  const dry = L.FLATS.filter(([a, b, y]) => !(L.POND && a >= L.POND.x0 - 2 && b <= L.POND.x1 + 2 && y > L.POND.y));
  return [...dry, ...(L.SUMMIT ? [[L.SUMMIT.x0, L.SUMMIT.x1, L.SUMMIT.y]] : []), ...L.ROWS.map((r) => [r.x0, r.x1, r.y]), ...L.POOLS.map((p) => [p.x0, p.x1, p.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ladders' feet and
// tops, the kettle lid, the steam's foot and top, the pond, the gathering spots, Sencha's spot and each other. The
// temperature signs stand in their pools (their posts in the shallow tea), so the pools are no block to them, only to
// the others. The painters draw where it says; `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a ladder's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a ladder's top");
  }
  for (const s of L.LIDS) block(s.x - 22, s.x + 22, s.y, 'the kettle lid');
  if (L.STEAM) {
    block(L.STEAM.x - L.STEAM.w / 2 - 14, L.STEAM.x + L.STEAM.w / 2 + 14, L.STEAM.bottom, "the steam's foot");
    if (L.SUMMIT) block(L.STEAM.x - L.STEAM.w / 2 - 14, L.STEAM.x + L.STEAM.w / 2 + 14, L.SUMMIT.y, "the steam's top");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  if (L.SENCHA) block(L.SENCHA.x - 24, L.SENCHA.x + 24, L.GY, "Sencha's spot");
  for (const f of L.FALLS ?? []) block(f.x - 30, f.x + 30, f.bottom, 'a fall landing');
  const signs = [];
  for (const [i, s] of L.SIGNS.entries()) signs.push({ id: `sign${i}`, x: s.x, half: HALF.sign, y: s.y });
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  add('hut', L.HUT, HALF.hut);
  add('stall', L.STALL, HALF.stall);
  L.TOROS.forEach((t, i) => add(`toro${i}`, t, HALF.toro));
  // (the pools' basins and the pond are blocks to the props, but not to the signs standing in them)
  const wet = [];
  for (const p of L.POOLS) wet.push({ x0: p.b0, x1: p.b1, y: p.y, why: 'a pool' });
  if (L.POND) wet.push({ x0: L.POND.x0 - 10, x1: L.POND.x1 + 10, y: L.GY, why: 'the iced pond' });
  const got = Object.fromEntries([...lockAll(props, floors, [...blocks, ...wet]), ...lockAll(signs, floors, blocks)].map((o) => [o.id, o]));
  L.LOCKS = [...props, ...signs].map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  for (const [k, id] of [['HUT', 'hut'], ['STALL', 'stall']]) if (L[k]) L[k] = { ...L[k], x: x(id, L[k].x), y: y(id, L[k].y) };
  L.TOROS = L.TOROS.map((t, i) => ({ ...t, x: x(`toro${i}`, t.x), y: y(`toro${i}`, t.y) }));
  L.SIGNS = L.SIGNS.map((s, i) => ({ ...s, x: x(`sign${i}`, s.x), y: y(`sign${i}`, s.y) }));
}

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    if (d.kind === 'road') out.push({ x: d.x, y: d.y, name: 'the road back to the Twilight Ruins', x0: -40, x1: 70, signs: [[10, -112, 150, -82]], life: 'the cold mist off the iced pond breathes along the road; tea flowers drift down past its sign' });
    if (d.kind === 'cave') out.push({ x: d.x, y: d.y, name: 'the road into the Crystal Cave', x0: -70, x1: 40, signs: [[-194, -104, -58, -78]], life: 'a cool blue glow breathes in its mouth and its cold breath rolls out along the floor; light runs up its crystals and sparkles off their tips; little crystal lights drift up its rock; a drip falls from its lip' });
  }
  if (L.HUT) out.push({ x: L.HUT.x, y: L.HUT.y, name: "the Grand Kettle's teapot hut", x0: -HALF.hut, x1: HALF.hut, life: 'tea pours from its spout without end; its lid lifts and tips with every snore, a puff of steam and a “z” each time (once he is awake, it only simmers and his window glows)' });
  if (L.STALL) out.push({ x: L.STALL.x, y: L.STALL.y, name: "Sencha's iced tea stall", x0: -HALF.stall, x1: HALF.stall, signs: [[-62, -112, 62, -84]], life: 'beads of cold sweat slide down its big jar and its cups and drip off the counter; bubbles rise through the jar; its ice glints; its paper lantern glows as dusk comes' });
  if (L.STRAW) out.push({ x: L.STRAW.x, y: L.STRAW.y, name: 'the giant bendy straw in the iced pond', x0: -HALF.straw, x1: HALF.straw, low: true, life: 'now and then it gives a long slurp: the tea climbs it, bubbles rise round its foot, a pop at its mouth' });
  for (const s of L.SIGNS) out.push({ x: s.x, y: s.y, name: `the ${s.temp} sign`, x0: -HALF.sign, x1: HALF.sign, low: true, life: s.temp === 'hot' ? 'its board steams and its little thermometer’s red bead creeps up and pops back' : s.temp === 'iced' ? 'frost sparkles on its board; its thermometer bead shivers at the bottom' : 'its thermometer bead rises and falls a little with the tea pouring in' });
  for (const t of L.TOROS) out.push({ x: t.x, y: t.y, name: 'a stone lantern by the iced pond', x0: -HALF.toro, x1: HALF.toro, life: 'mist curls round its foot; its flame flickers once dusk comes' });
  return out;
}
export const xOf = (t) => t.x;
// (no blossom-tree crowns over the terraces: the gathering spots' trees are things of their own, kept clear above)
export const treesOf = () => [];

// Where each kind of spot belongs: wild cherries and saplings on the tea rows, fiber in the rows' hedges, steam ginger
// on the high rows where the hot pool's steam drifts, the plum by the hut on the summit, night flowers and duskcaps in
// the mist by the iced pond, a mining rock at the Crystal Cave mountain's foot.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const top = L.ROWS.length ? Math.min(...L.ROWS.map((r) => r.y)) : null;
  for (const r of L.ROWS) {
    out.push({ kind: 'fruit', y: r.y, x0: r.x0 + 30, x1: r.x1 - 30, name: 'a wild cherry at the end of a tea row' });
    out.push({ kind: 'fiber', y: r.y, x0: r.x0 + 30, x1: r.x1 - 30, name: 'fiber from the tea rows’ hedges' });
    out.push({ kind: 'wood', y: r.y, x0: r.x0 + 30, x1: r.x1 - 30, name: 'a young bamboo at a tea row’s end' });
    if (r.y === top) out.push({ kind: 'herb', y: r.y, x0: r.x0 + 30, x1: r.x1 - 30, name: 'steam ginger on the high rows, in the hot pool’s steam' });
  }
  if (L.SUMMIT) out.push({ kind: 'fruit', y: L.SUMMIT.y, x0: L.SUMMIT.x0 + 30, x1: L.SUMMIT.x1 - 30, name: 'the old plum by the teapot hut' });
  for (const [a, b, y] of L.FLATS) {
    if (y !== L.GY) continue;
    out.push({ kind: 'herb', y, x0: a + 30, x1: b - 30, name: 'duskcaps in the mist by the iced pond' });
    out.push({ kind: 'night', y, x0: a + 30, x1: b - 30, name: 'night flowers in the mist by the iced pond' });
    if (L.CAVE && b >= L.WIDTH - 1) out.push({ kind: 'ore', y, x0: Math.max(a + 30, L.WIDTH - 520), x1: b - 40, name: "a mining rock at the Crystal Cave mountain's foot" });
  }
  // fishing from the iced pond's banks, right at its edge, or off an ice cube afloat on it (no monster wades out there)
  if (L.POND) for (const [x0, x1] of [[L.POND.x0 - 70, L.POND.x0 - 10], [L.POND.x1 + 10, L.POND.x1 + 70]]) out.push({ kind: 'fish', y: L.GY, x0, x1, name: 'the iced pond’s bank (fishing in iced tea)' });
  for (const c of L.ICE) out.push({ kind: 'fish', y: c.y, x0: c.x - c.w / 2 + 6, x1: c.x + c.w / 2 - 6, name: 'an ice cube afloat on the iced pond (fishing in iced tea)' });
  return out;
}

// The far view's layers, far to near. (No wind on the island since festival night: steam and smoke rise straight.)
export const BACK = [
  { name: 'the sky: warming as you climb, cool mint at the mist, peach in the middle, gold and rose at the top; a high sun', f: 0, life: 'small clouds breathe; a pair of cranes fly slow loops; the sun’s glow pulses' },
  { name: "the far hills: the Ruins' last tower west, the Crystal Cave's glittering peak east, far blue ridges", f: 0.05, life: 'the crystal peak glints; the far ridges’ mist breathes' },
  { name: 'the tea hills: rounded hills striped with tea rows, a far teahouse with its own little steam, a lake', f: 0.13, life: 'the teahouse’s steam rises; glints on the lake; a far picker’s straw hat works along a row on every hill' },
  { name: 'the near hills: soft tea hedges and bamboo behind the floor', f: 0.27, life: 'the bamboo breathes; leaf glints come and go' },
];

// The door rules (as the canyon's): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door on its floor crowds its doorway. tests/teaterraces.test.js holds
// them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
