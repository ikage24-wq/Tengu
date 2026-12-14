// Where everything in the painted Crystal Cave stands, read from its map (data/maps.js cave, and any layout edited in
// Tengu Studio laid over it), like the Tea Terraces' (render/teaterraces/layout.js). Nothing here is a position of its
// own: the ground and the turtles' lake sunk in it are the map's terrain and water; the rock ledges growing out of the
// walls, the clear crystal bridges across the middle, the jetty and the crystal floe are its platforms (by `art`); the
// crystal ladders are its ropes; the draught is its updraft; the prism in the crack, the three mirrors, Prismaris's
// signs and the sun loungers are its `scenery`; the doors are its portals; the crystal clusters are its lamps. The sunbeam is
// worked out from them: from the prism down to each mirror in turn and on to the Dark Throne's door, each mirror tilted
// to bounce it on to the next, so whatever the studio moves, the beam follows.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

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

// The ground's height at x (its terrain line: the floor, the lake's bed sunk in it).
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

// The sizes the layout plans round. A ledge's rock under its floor: how deep it is at its tip, and how much deeper it
// grows toward its wall (a share of its length). A crystal bridge's slab. A mirror: how high its glass's middle stands
// over its floor, the glass's half length, its stand's half width. The prism's size. Where the beam goes into the Dark
// Throne's door (its round light window, over the floor). The props' half widths.
export const LEDGE = { tip: 46, grow: 0.16, most: 230 };
export const BRIDGE = { deep: 22 };
export const MIRROR = { h: 112, half: 52, foot: 46 };
export const PRISM = { r: 46 };
export const SLOT = 64;
export const HALF = { mirror: 50, sign: 32, loungers: 82, cluster: 20 };
// the crack in the roof over the Skylight Ledge: from a little west of the prism to a little east of the sky door
export const CRACK = { west: 90, east: 100 };
// the roof's underside, its height over the top floor (the roof runs along the top of the map)
export const ROOF = 150;
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => all(kind)[0] ?? null;
  const nodes = map.nodes ?? [];
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const w = map.water?.[0] ?? null;
  const L = {
    GY, WIDTH: map.width, H: map.height,
    TERRAIN: T,
    FLATS: [],
    // the turtles' lake: its water (x0..x1, the surface y) and its bed
    LAKE: w ? { x0: w.x1, x1: w.x2, y: w.y, bed: Math.max(...T.filter(([x]) => x > w.x1 && x < w.x2).map((p) => p[1]), w.y) } : null,
    // the rock ledges, each growing out of its wall (`wall` -1 west, 1 east)
    LEDGES: plat('ledge').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, wall: p.wall === 'east' ? 1 : -1 })),
    // the clear crystal bridges across the middle
    BRIDGES: plat('bridge').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y })),
    JETTY: plat('jetty').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y }))[0] ?? null,
    FLOES: plat('floe').map((p) => ({ x: p.x, w: p.w, y: p.y, drift: p.drift ?? null })),
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    DRAUGHT: (map.updrafts ?? []).find((u) => u.kind === 'draught') ?? null,
    PRISM: one('prism'),
    MIRRORS: all('mirror').map((m) => ({ ...m })).sort((a, b) => (a.n ?? 0) - (b.n ?? 0)),
    SIGNS: all('sign').map((s) => ({ ...s })),
    LOUNGERS: one('loungers'),
    CLUSTERS: (map.lamps ?? []).filter((l) => l.art === 'cluster').map((l) => ({ x: l.x, y: l.y, c: l.c })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
  };
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 !== x0 && y0 === y1) L.FLATS.push([x0, x1, y0]);
  }
  L.DARK = L.DOORS.find((d) => d.kind === 'darkthrone') ?? null;
  L.SKY = L.DOORS.find((d) => d.kind === 'crack') ?? null;
  L.TOP = Math.min(...[...L.LEDGES, ...L.BRIDGES].map((f) => f.y), GY);
  L.ROOF = L.TOP - ROOF;
  // the crack: over the prism and the sky door, open to the sky
  const cx = [L.PRISM?.x, L.SKY?.x].filter((v) => v != null);
  L.CRACK = cx.length ? { x0: Math.min(...cx) - CRACK.west, x1: Math.max(...cx) + CRACK.east } : null;
  L.LOUNGERS = L.LOUNGERS ? { ...L.LOUNGERS, y: L.LOUNGERS.y ?? L.TOP } : null;
  L.SIGNS = L.SIGNS.map((s) => ({ ...s, y: s.y ?? groundY(L, s.x) }));
  L.MIRRORS = L.MIRRORS.map((m) => ({ ...m, y: m.y ?? groundY(L, m.x) }));
  // the clusters stand at the walls' foot on the floor just under their glow
  L.CLUSTERS = L.CLUSTERS.map((c) => ({ ...c, foot: floorBelow(L, c.x, c.y) }));
  // (a ledge whose tip meets a bridge at its own height joins it square, no notch between them; its stalactites keep
  // clear of the ladders hanging off it, so no rung crosses one)
  for (const f of L.LEDGES) {
    f.join = L.BRIDGES.some((b) => b.y === f.y && (f.wall < 0 ? Math.abs(b.x0 - f.x1) <= 2 : Math.abs(b.x1 - f.x0) <= 2));
    f.clear = L.LADDERS.filter(([x, t]) => t === f.y && x >= f.x0 && x <= f.x1).map(([x]) => x - f.x0);
  }
  lock(L, nodes, map);
  L.BEAM = beamOf(L);
  return L;
}

// Every floor you stand on, top surfaces only: the rock ledges and the crystal bridges (the jetty and the floe are the
// lake's).
export const floorsUp = (L) => [...L.LEDGES, ...L.BRIDGES];

// The floor right under (x, y), at or below it: a ledge, a bridge, the lake's water, or the ground.
export function floorBelow(L, x, y) {
  let best = groundY(L, x);
  if (L.LAKE && x > L.LAKE.x0 && x < L.LAKE.x1) best = Math.min(best, L.LAKE.y);
  for (const f of floorsUp(L)) if (x >= f.x0 && x <= f.x1 && f.y >= y && f.y < best) best = f.y;
  return best;
}

// A rock ledge's underside at x: as deep as LEDGE.tip at its tip, deeper toward its wall (an easing curve), so it reads
// as a shelf grown out of the rock. (Its depth under the floor line.)
export function ledgeDeep(f, x) {
  const len = f.x1 - f.x0;
  const fromTip = f.wall < 0 ? f.x1 - x : x - f.x0;
  const u = Math.max(0, Math.min(1, fromTip / Math.max(1, len)));
  return LEDGE.tip + Math.min(LEDGE.most, len * LEDGE.grow) * u * u * (3 - 2 * u);
}

// The sunbeam: from the prism's lower facet down to each mirror's glass in turn (in their order, `n`), then to the Dark
// Throne's light window. Each mirror's tilt: its glass faces halfway between where the light comes from and where it
// goes. { pts: [[x, y], ...], segs: [{ a, b }], mirrors: [{ x, y, a }] } (`a` the glass's angle, its long axis).
function beamOf(L) {
  if (!L.PRISM || !L.MIRRORS.length || !L.DARK) return null;
  // (it leaves the prism through the middle of its lower west facet)
  const pts = [[L.PRISM.x - PRISM.r * 0.5, L.PRISM.y + PRISM.r * 0.2], ...L.MIRRORS.map((m) => [m.x, m.y - MIRROR.h]), [L.DARK.x, L.DARK.y - SLOT]];
  const segs = [];
  for (let i = 1; i < pts.length; i++) segs.push({ a: pts[i - 1], b: pts[i] });
  const tilt = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const u = norm(pts[i - 1][0] - x, pts[i - 1][1] - y);
    const v = norm(pts[i + 1][0] - x, pts[i + 1][1] - y);
    const n = norm(u[0] + v[0], u[1] + v[1]);
    // (the glass lies across its normal)
    tilt.push({ x, y, a: Math.atan2(n[1], n[0]) + Math.PI / 2, n });
  }
  return { pts, segs, mirrors: tilt };
}
const norm = (x, y) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
// The beam's height at x on a segment (null off it).
export function beamAt(s, x) {
  const [ax, ay] = s.a;
  const [bx, by] = s.b;
  if (x < Math.min(ax, bx) || x > Math.max(ax, bx) || ax === bx) return null;
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
}
// Where the beam crosses a floor's slab (a rock ledge's or a crystal bridge's): [{ seg, x, y, f }] for each floor whose
// rock (or crystal) it passes through. The checks hold that only the crystal bridges are ever crossed.
export function beamCrossings(L) {
  const out = [];
  if (!L.BEAM) return out;
  for (const s of L.BEAM.segs) {
    for (const f of [...L.LEDGES.map((q) => ({ ...q, kind: 'ledge' })), ...L.BRIDGES.map((q) => ({ ...q, kind: 'bridge' }))]) {
      const deep = (x) => (f.kind === 'ledge' ? ledgeDeep(f, x) : BRIDGE.deep);
      for (let x = Math.max(f.x0, Math.min(s.a[0], s.b[0])); x <= Math.min(f.x1, Math.max(s.a[0], s.b[0])); x += 4) {
        const y = beamAt(s, x);
        if (y == null) continue;
        // (the beam's own half width either side of its line)
        if (y > f.y - 10 && y < f.y + deep(x) + 10) {
          out.push({ seg: s, x, y, f });
          break;
        }
      }
    }
  }
  return out;
}

// The floors props may stand on: the dry ground (never the lake's bed), the rock ledges, the bridges.
export function floorsOf(L) {
  const dry = L.FLATS.filter(([a, b, y]) => !(L.LAKE && a >= L.LAKE.x0 - 2 && b <= L.LAKE.x1 + 2 && y > L.LAKE.y));
  return [...dry, ...L.LEDGES.map((f) => [f.x0, f.x1, f.y]), ...L.BRIDGES.map((f) => [f.x0, f.x1, f.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ladders' feet and
// tops, the draught's foot and top, the gathering spots, the fishing sign and each other. The mirrors first (the beam
// is planned round them), then the sun loungers, the signs and the crystal clusters. The painters draw where it says;
// `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.LADDERS) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a ladder's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a ladder's top");
  }
  if (L.DRAUGHT) {
    const d = L.DRAUGHT;
    block(d.x - d.w / 2 - 14, d.x + d.w / 2 + 14, d.bottom, "the draught's foot");
    block(d.x - d.w / 2 - 14, d.x + d.w / 2 + 14, floorBelow(L, d.x, d.top), "the draught's top");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  for (const f of SPOTS[map.id] ?? []) {
    block(f.x - 14, f.x + 14, f.y, 'the fishing spot');
    if (f.sign) block(f.sign.x - 16, f.sign.x + 16, f.sign.y, 'the fishing sign');
  }
  if (L.LAKE) block(L.LAKE.x0 - 10, L.LAKE.x1 + 10, L.GY, 'the lake');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  L.MIRRORS.forEach((m, i) => add(`mirror${i}`, m, HALF.mirror));
  add('loungers', L.LOUNGERS, HALF.loungers);
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  L.CLUSTERS.forEach((c, i) => props.push({ id: `cluster${i}`, x: c.x, half: HALF.cluster, y: c.foot, pad: 2 }));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  L.MIRRORS = L.MIRRORS.map((m, i) => ({ ...m, x: x(`mirror${i}`, m.x), y: y(`mirror${i}`, m.y) }));
  if (L.LOUNGERS) L.LOUNGERS = { ...L.LOUNGERS, x: x('loungers', L.LOUNGERS.x), y: y('loungers', L.LOUNGERS.y) };
  L.SIGNS = L.SIGNS.map((s, i) => ({ ...s, x: x(`sign${i}`, s.x), y: y(`sign${i}`, s.y) }));
  L.CLUSTERS = L.CLUSTERS.map((c, i) => ({ ...c, x: x(`cluster${i}`, c.x), foot: y(`cluster${i}`, c.foot) }));
}

// The ground things (on the floors), for the crowding and life checks.
const DOOR_THINGS = {
  road: { name: 'the tunnel back to the Tanuki Tea Terraces', x0: -60, x1: 90, signs: [[34, -100, 150, -74]], life: 'the tea\'s warm daylight breathes in the tunnel; tea flowers drift in on the draught and tumble out along the floor' },
  crack: { name: 'the rope ladder up through the crack to the Sky Garden', x0: -30, x1: 30, signs: [[14, -96, 96, -72]], life: 'the daylight pours down past it, dust turning in it; a Sky Garden petal drifts down through the crack now and then' },
  tunnel: { name: "the warm tunnel to Serpent Springs", x0: -70, x1: 60, signs: [[-170, -100, -64, -74]], life: 'warm steam curls out of it and rises up the wall; its warm glow breathes' },
  oldthrone: { name: 'the old Crystal Throne door', x0: -70, x1: 70, signs: [[-46, -168, 46, -148]], life: 'its crown\'s crystals glint in turn; dust drifts slowly past its shut doors' },
  darkthrone: { name: "Prismaris's Dark Throne door", x0: -58, x1: 58, signs: [[-40, -150, 40, -130]], life: 'the sunbeam pours into its round light window, which glows warm and spills light round the door (in Chapter 10 it is dark and something inside goes "ding" every hour; after it, a little star nightlight hangs by it, swaying)' },
};
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const t = DOOR_THINGS[d.kind];
    // (a door at the map's edge runs on into the wall there: it stands on the floor from the edge in)
    if (t) out.push({ x: d.x, y: d.y, ...t, foot: [Math.max(t.x0, -d.x), Math.min(t.x1, L.WIDTH - d.x)] });
  }
  for (const m of L.MIRRORS) out.push({ x: m.x, y: m.y, name: `Mirror No. ${m.n} on its swivel stand`, x0: -HALF.mirror, x1: HALF.mirror, life: 'the sunbeam strikes its glass and leaps on, sparkles bursting where it hits; a pool of its light lies round the stand' });
  if (L.LOUNGERS) out.push({ x: L.LOUNGERS.x, y: L.LOUNGERS.y, name: 'the Prism Scorpions’ sun loungers and parasol', x0: -HALF.loungers, x1: HALF.loungers, life: 'the daylight from the crack lies over them, dust motes turning in it; a Sky Garden petal drifts down now and then' });
  for (const s of L.SIGNS) out.push({ x: s.x, y: s.y, name: s.say === 'mind' ? 'the MIND THE BEAM sign' : 'the PLEASE DO NOT BLOCK THE LIGHT sign', x0: -HALF.sign, x1: HALF.sign, low: true, life: 'its crystal plaque glints now and then in the beam’s light' });
  for (const c of L.CLUSTERS) out.push({ x: c.x, y: c.foot, name: 'a glowing crystal cluster at the wall’s foot', x0: -HALF.cluster, x1: HALF.cluster, low: true, life: 'its crystals glow, breathing slow, each on its own beat; a glint runs up them' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: mining rocks and crystal truffles on the rock ledges and the cave's dry floor (the
// truffles in the damp under the ledges' lips), duskcaps on the lake shore, fishing off the jetty.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const f of L.LEDGES) {
    out.push({ kind: 'ore', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'a mining rock on a rock ledge' });
    out.push({ kind: 'herb', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'crystal truffles in the damp on a rock ledge' });
  }
  for (const [a, b, y] of L.FLATS) {
    if (y !== L.GY) continue;
    out.push({ kind: 'ore', y, x0: a + 30, x1: b - 30, name: "a mining rock on the cave's floor" });
    out.push({ kind: 'herb', y, x0: a + 30, x1: b - 30, name: 'crystal truffles and duskcaps on the lake shore and the cave floor' });
  }
  if (L.JETTY) out.push({ kind: 'fish', y: L.JETTY.y, x0: L.JETTY.x0 + 20, x1: L.JETTY.x1 - 6, name: 'the jetty’s end over the turtles’ lake' });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the deep cavern: dark blue-violet distance, far glowing crystal beds like a night sky underground', f: 0, life: 'the far crystal beds twinkle, each on its own beat; a slow glow breathes through the deep' },
  { name: 'the far grotto: tall pale rock pillars and hanging crystal curtains, a far underground waterfall', f: 0.06, life: 'the waterfall pours and its mist breathes; the curtains’ crystals glint' },
  { name: 'the back wall: rock buttresses seamed with crystal, glowcaps on their knobs', f: 0.14, life: 'beads of light run up the crystal seams; the glowcaps breathe' },
  { name: 'the near rock: stalactites and crystal clusters just behind the floors', f: 0.28, life: 'drips fall from the stalactites’ tips; the clusters glint' },
];

// The door rules (as the Tea's): every door stands on a floor with room either side (map-edge doors need it only on the
// inward side), nothing climbable or another door on its floor crowds its doorway. tests/crystalcave.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
