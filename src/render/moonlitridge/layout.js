// Where everything in painted Moonlit Ridge stands, read from its map (data/maps.js ridge, and any layout edited in
// Tengu Studio laid over it), like Windy Canyon's (render/windycanyon/layout.js). Nothing here is a position of its
// own: the den hill, the tor and Howling Rock are the map's platforms (by `art`), the moon gate's lintel too; the ropes
// are its ropes; the moonbeam through the gate is its updraft; the den, the crater, the pines, the marshmallow sign and
// the bucket of toasting sticks are its `scenery`; the crater's warmth, the den's glow and the path lantern are its
// lamps; the Ember Crag road and the Observatory path are its doors; the moon thyme patches and the foxfire lilies are
// drawn where its herb spots are.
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

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const one = (kind) => sc.find((s) => s.kind === kind) ?? null;
  const plat = (art) => map.platforms.find((p) => p.art === art) ?? null;
  const nodes = map.nodes ?? [];
  const box = (p) => (p ? { x0: p.x, x1: p.x + p.w, top: p.y } : null);
  const L = {
    GY, WIDTH: map.width, H: map.height,
    // the den hill (its top the shelf), the tor beside Howling Rock, Howling Rock itself (its crown the summit)
    HILL: box(plat('hill')),
    TOR: box(plat('tor')),
    PEAK: box(plat('peak')),
    // the moon gate: its lintel (a ledge you ride the moonbeam up onto) and the beam under it
    LINTEL: box(plat('lintel')),
    BEAM: (map.updrafts ?? []).find((u) => u.kind === 'wisplight') ?? null,
    ROPES: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    DEN: one('den'),
    CRATER: one('crater'),
    SIGN: one('sign'),
    BUCKET: one('bucket'),
    PINES: sc.filter((s) => s.kind === 'pine').map((s) => ({ ...s, y: s.y ?? GY })),
    CRATER_LAMPS: (map.lamps ?? []).filter((l) => l.art === 'crater').map((l) => ({ x: l.x, y: l.y })),
    DEN_LAMPS: (map.lamps ?? []).filter((l) => l.art === 'den').map((l) => ({ x: l.x, y: l.y })),
    PATH_LAMPS: (map.lamps ?? []).filter((l) => l.art === 'lantern').map((l) => ({ x: l.x, y: l.y })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    // each herb spot's own painted patch: moon thyme, and the foxfire lilies that open at night
    THYME: nodes.filter((n) => n.kind === 'herb' && !n.night).map((n) => [n.x, n.y]),
    LILIES: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => [n.x, n.y]),
  };
  lock(L, nodes);
  return L;
}

// The floors props may stand on: the ground, the hill's top, the tor's top, the crown (never the lintel).
export function floorsOf(L) {
  return [[0, L.WIDTH, L.GY], ...[L.HILL, L.TOR, L.PEAK].filter(Boolean).map((r) => [r.x0, r.x1, r.top])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ropes' feet and
// tops, the moonbeam, the gathering spots and each other. The painters draw where it says; `L.LOCKS` keeps what it did
// for the tests.
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.ROPES) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a rope's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a rope's top");
  }
  if (L.BEAM) block(L.BEAM.x - L.BEAM.w / 2 - 10, L.BEAM.x + L.BEAM.w / 2 + 10, L.BEAM.bottom, 'the moonbeam');
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y ?? L.GY });
  add('den', L.DEN, HALF.den);
  add('crater', L.CRATER, HALF.crater);
  add('sign', L.SIGN, HALF.sign);
  add('bucket', L.BUCKET, HALF.bucket);
  L.PINES.forEach((p, i) => add(`pine${i}`, p, HALF.pine * (p.s ?? 1)));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  for (const k of ['DEN', 'CRATER', 'SIGN', 'BUCKET']) {
    const id = k.toLowerCase();
    if (L[k]) L[k] = { ...L[k], x: x(id, L[k].x), y: y(id, L[k].y ?? L.GY) };
  }
  L.PINES = L.PINES.map((p, i) => ({ ...p, x: x(`pine${i}`, p.x), y: y(`pine${i}`, p.y) }));
}
// Each prop's half footprint on its floor (its piece's own width, pieces.js), and the lock's other sizes.
// (the crater's half is its rim and the ring of sleeping wolves round it; a pine's is its lowest boughs at s = 1)
export const HALF = { den: 120, crater: 200, sign: 76, bucket: 20, pine: 44 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;
// where the sleeping pack lies round the crater: [dx from its middle, size, facing]; nearest the rim curl tightest
export const PACK = [[-176, 0.95, 1], [-116, 0.85, 1], [116, 0.9, -1], [176, 1, -1]];

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    if (d.kind === 'road') out.push({ x: d.x, y: d.y, name: 'the road down to Ember Crag', x0: -40, x1: 60, signs: [[-20, -120, 110, -84]], life: "the crag's forge glows warm far down the road; frost glitters on its sign" });
    if (d.kind === 'path') out.push({ x: d.x, y: d.y, name: 'the path up to the Observatory', x0: -60, x1: 40, signs: [[-120, -120, 10, -84]], life: 'its lantern sways and breathes; the Observatory’s slit of light winks far above' });
  }
  if (L.LINTEL) out.push({ x: (L.LINTEL.x0 + L.LINTEL.x1) / 2, y: L.GY, name: 'the moon gate', x0: -150, x1: 150, life: 'the moonbeam rises between its stones, motes spiralling up; rime on its lintel glitters; it lifts you onto the lintel' });
  if (L.DEN) out.push({ x: L.DEN.x, y: L.DEN.y, name: 'the wolf den', x0: -HALF.den, x1: HALF.den, life: 'empty but for one sulky wolf hugging a hot-water bottle, breathing slow, one ear flicking at you as you pass' });
  if (L.CRATER) out.push({ x: L.CRATER.x, y: L.CRATER.y, name: "the fallen star's crater", x0: -HALF.crater, x1: HALF.crater, life: 'it glows like an oven and breathes heat; the pack sleeps curled round it, their sides rising and falling; flowers sway in its warm ring' });
  if (L.SIGN) out.push({ x: L.SIGN.x, y: L.SIGN.y, name: 'the marshmallow sign', x0: -HALF.sign, x1: HALF.sign, signs: [[-70, -132, 70, -62]], life: 'its board creaks on its posts; frost glints on its letters' });
  if (L.BUCKET) out.push({ x: L.BUCKET.x, y: L.BUCKET.y, name: 'the bucket of toasting sticks', x0: -HALF.bucket, x1: HALF.bucket, low: true, life: 'the sticks rattle when a wolf snores; a marshmallow on one wobbles' });
  for (const p of L.PINES) out.push({ x: p.x, y: p.y, name: 'a frosted pine', x0: -HALF.pine * (p.s ?? 1), x1: HALF.pine * (p.s ?? 1), tree: true, life: 'its boughs sway slow; rime drifts off them and glitters; they dip as you brush past' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: moon thyme and foxfire lilies on the open ground, the hill's top and the tor; wood
// beside a pine's foot; ore in the open rock of the hill, the tor and the crown.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  out.push({ kind: 'herb', y: L.GY, x0: 40, x1: L.WIDTH - 40, name: 'a herb patch on the meadow' });
  for (const [r, name] of [[L.HILL, "the den hill's top"], [L.TOR, "the tor's top"], [L.PEAK, "Howling Rock's crown"]]) {
    if (!r) continue;
    out.push({ kind: 'herb', y: r.top, x0: r.x0 + 30, x1: r.x1 - 30, name: `a herb patch on ${name}` });
    out.push({ kind: 'ore', y: r.top, x0: r.x0 + 30, x1: r.x1 - 30, name: `a seam on ${name}` });
  }
  for (const p of L.PINES) {
    const half = HALF.pine * (p.s ?? 1) + 60;
    out.push({ kind: 'wood', y: p.y, x0: p.x - half, x1: p.x + half, name: 'a pine’s fallen boughs' });
  }
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the night sky, its stars standing perfectly still, the big moon, and the gap where the fallen star was', f: 0, life: 'the stars twinkle in place; the moon’s halo breathes; after the star goes home a new one winks on in the gap' },
  { name: "snowy peaks far off, Ember Crag's red mesas and its sword to the west, the Observatory's dome to the east", f: 0.05, life: "the forge's warm glow on the crag; the Observatory's slit of light and its telescope slowly turning" },
  { name: 'middle hills of frosted pines', f: 0.13, life: 'mist drifting through the pines; frost glinting on the boughs' },
  { name: 'the near slope behind the floors, rime grass and rocks along its foot', f: 0.27, life: 'rime motes drifting down; the grass stiff with frost swaying a little' },
];

// The door rules (as the canyon's): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door crowds its doorway. tests/moonlitridge.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
