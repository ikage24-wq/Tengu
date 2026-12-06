// Where everything in painted Windy Canyon stands, read from its map (data/maps.js canyon, and any layout edited in
// Tengu Studio laid over it), like the Glade's (render/glade/layout.js). Nothing here is a position of its own: the
// rock (the buttes, the spire, the Great Arch) and its shelves and the rope bridges are the map's platforms (by `art`);
// the ladders are its ropes; the bellows is its updraft; the forecast board, the souvenir stall, the windsock and the
// windmill are its `scenery`; the stall's lantern and the cave's glow are its lamps; the meadow chimes, the cave and the
// road are its doors.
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

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const one = (kind) => sc.find((s) => s.kind === kind) ?? null;
  const plats = (arts) => map.platforms.filter((p) => arts.includes(p.art));
  const nodes = map.nodes ?? [];
  const L = {
    GY, WIDTH: map.width, H: map.height,
    TERRAIN: map.terrain ?? [[0, GY], [map.width, GY]],
    // the rock, west to east: each from its top (the ledge) down to the riverbed
    ROCKS: plats(['butte', 'spire', 'arch']).map((p) => ({ kind: p.art, x0: p.x, x1: p.x + p.w, top: p.y })).sort((a, b) => a.x0 - b.x0),
    // the shelves jutting out of a rock face (`root`: the side that grows out of the rock)
    SHELVES: plats(['shelf']).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, root: p.root ?? 'left' })),
    BRIDGES: plats(['bridge']).map((p) => [p.x, p.x + p.w, p.y]),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    BELLOWS: (map.updrafts ?? []).filter((u) => u.kind === 'bellows').map((u) => ({ x: u.x, w: u.w, top: u.top, bottom: u.bottom })),
    FORECAST: one('forecast'),
    STALL: one('stall'),
    WINDSOCK: one('windsock'),
    WINDMILL: one('windmill'),
    STALL_LAMPS: (map.lamps ?? []).filter((l) => l.art === 'stall').map((l) => ({ x: l.x, y: l.y })),
    CAVE_LAMPS: (map.lamps ?? []).filter((l) => l.art === 'cave').map((l) => ({ x: l.x, y: l.y })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    // each gathering spot's own painted place, where the spot is (the ore seams are the gathering rocks themselves)
    PEARS: nodes.filter((n) => n.kind === 'fruit').map((n) => [n.x, n.y]),
  };
  // the arch: the opening under it (its feet are the rock either side)
  const arch = L.ROCKS.find((r) => r.kind === 'arch');
  L.ARCH = arch ? { ...arch, foot: ARCH_FOOT, inner: arch.top + ARCH_CROWN } : null;
  lock(L, nodes);
  return L;
}

// The floors props may stand on: the riverbed, the rock tops and the shelves (never the bridges' planks).
export function floorsOf(L) {
  return [[0, L.WIDTH, L.GY], ...L.ROCKS.map((r) => [r.x0, r.x1, r.top]), ...L.SHELVES.map((s) => [s.x0, s.x1, s.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ladders' feet, the
// gathering spots and each other. The bellows is the map's own updraft (the tests hold it where the lock would leave
// it, so the lift stays true); the painters draw where it says, `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a ladder's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a ladder's top");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  const props = [];
  for (const [i, b] of L.BELLOWS.entries()) props.push({ id: `bellows${i}`, x: b.x, half: HALF.bellows, y: b.bottom });
  if (L.STALL) props.push({ id: 'stall', x: L.STALL.x, half: HALF.stall, y: L.STALL.y ?? L.GY });
  if (L.FORECAST) props.push({ id: 'forecast', x: L.FORECAST.x, half: HALF.forecast, y: L.FORECAST.y ?? L.GY });
  if (L.WINDMILL) props.push({ id: 'windmill', x: L.WINDMILL.x, half: HALF.windmill, y: L.WINDMILL.y ?? L.GY });
  if (L.WINDSOCK) props.push({ id: 'windsock', x: L.WINDSOCK.x, half: HALF.windsock, y: L.WINDSOCK.y ?? L.GY });
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  L.BELLOWS = L.BELLOWS.map((b, i) => ({ ...b, x: x(`bellows${i}`, b.x) }));
  for (const k of ['STALL', 'FORECAST', 'WINDMILL', 'WINDSOCK']) {
    const id = k.toLowerCase();
    if (L[k]) L[k] = { ...L[k], x: x(id, L[k].x), y: y(id, L[k].y ?? L.GY) };
  }
}
// Each prop's half footprint on its floor (its piece's own width, pieces.js), and the lock's other sizes.
// (the bellows' half is its body and the Kids' room either side: they stand at its handles and headbutt them; the
// windmill's is its walking wheel, standing clear of the tower on the west)
export const HALF = { bellows: 96, stall: 92, forecast: 96, windmill: 112, windsock: 12 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;
// the arch's feet are this wide; its opening's crown is this far under its top
export const ARCH_FOOT = 120;
export const ARCH_CROWN = 170;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    if (d.kind === 'chimes') out.push({ x: d.x, y: d.y, name: 'the wind-chime gate to Petal Meadow', x0: -44, x1: 44, life: 'its chimes hang still; you brush them as you pass and they tinkle; the meadow shows through, its flowers nodding' });
    if (d.kind === 'cave') out.push({ x: d.x, y: d.y, name: 'the cave mouth to Rootwood Hollow', x0: -70, x1: 70, life: 'a teal glow breathes inside; roots round its rim twitch when the rock rumbles at night' });
    if (d.kind === 'road') out.push({ x: d.x, y: d.y, name: 'the road to Ember Crag', x0: -40, x1: 40, signs: [[-70, -80, 0, -46]], life: "the forge's warm glow flickers up the road; its sign's arrow creaks" });
  }
  for (const b of L.BELLOWS) out.push({ x: b.x, y: b.bottom, name: "the Kids' homemade bellows", x0: -HALF.bellows, x1: HALF.bellows, life: 'two Rockhound Kids headbutt its handles in turns; it squeezes and puffs your lift up the arch' });
  if (L.STALL) out.push({ x: L.STALL.x, y: L.STALL.y, name: 'the souvenir stall', x0: -HALF.stall, x1: HALF.stall, signs: [[-80, -40, 80, -4]], life: 'its awning flaps a little when the bellows puffs; now and then a jar of wind pops its cork' });
  if (L.FORECAST) out.push({ x: L.FORECAST.x, y: L.FORECAST.y, name: 'the wind forecast board', x0: -HALF.forecast, x1: HALF.forecast, signs: [[-90, -120, 90, -66]], life: 'its hanging NONE card swings and creaks' });
  if (L.WINDMILL) out.push({ x: L.WINDMILL.x, y: L.WINDMILL.y, name: 'the windmill', x0: -HALF.windmill, x1: HALF.windmill, life: 'a Rockhound Kid walks its wheel, and the sails turn as fast as he walks' });
  if (L.WINDSOCK) out.push({ x: L.WINDSOCK.x, y: L.WINDSOCK.y, name: 'the windsock', x0: -10, x1: 30, low: true, life: 'it hangs limp, twitching now and then; with the wind back it flies' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: the prickly pear on the riverbed or a rock top; ore seams in the open rock of the
// riverbed and the tops.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  out.push({ kind: 'fruit', y: L.GY, x0: 40, x1: L.WIDTH - 40, name: 'a prickly pear on the riverbed' });
  out.push({ kind: 'ore', y: L.GY, x0: 40, x1: L.WIDTH - 40, name: 'a seam in the riverbed' });
  for (const r of L.ROCKS) {
    out.push({ kind: 'ore', y: r.top, x0: r.x0 + 30, x1: r.x1 - 30, name: `a seam on the ${r.kind}'s top` });
    out.push({ kind: 'fruit', y: r.top, x0: r.x0 + 30, x1: r.x1 - 30, name: `a prickly pear on the ${r.kind}'s top` });
  }
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the warm sky, its clouds sitting still (no wind to push them)', f: 0, life: 'the sun shimmering; a hawk circling; with the wind back the clouds drift' },
  { name: "far mesas in the haze, Petal Meadow's green hills to the west, Ember Crag's forge chimney to the east", f: 0.06, life: "the forge's smoke rising dead straight up (no wind), leaning once the wind is back" },
  { name: 'middle buttes and hoodoos', f: 0.14, life: 'heat shimmer wavering over them' },
  { name: 'the near canyon wall behind the floors, sage and dry grass along its foot', f: 0.28, life: 'a tumbleweed sitting still, rocking when the bellows puffs; dust motes' },
];

// The door rules (as the glade's): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door crowds its doorway. tests/windycanyon.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
