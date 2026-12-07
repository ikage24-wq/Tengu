// Where everything in the painted Mochi Garden stands ("Mind the Edge", remade from scratch 2026-12-07;
// docs/remakes/mochi-garden.md), read from its map (world/garden.js gardenMap) and the garden's shape
// (world/garden-shape.js), so the painting, the map and the checks never drift apart. Nothing here is a position of
// its own: the bridge, the jetty, the Lookout, the glide board, the cloud steps and the Perch are the map's platforms
// (by `art`); the beanstalk is its rope; the net's bounce is its spring; the falls' spray is its updraft; the crater
// lake and the rain-cloud pool are its water; the Cloud Lift and the nursery are its doors.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (the garden has none: its crops are the vegetable bed)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { SKY, DOCK, ISLAND, NETS, LAKE, FALLS, POOL, BANK, RAINBOW, NEST, NURSERY, STALK } from '../../world/garden-shape.js';

const cache = new WeakMap();
// (a spring's last bounce, firedAt/firedX, is play, not the map's shape: left out, or every bounce would repaint it all)
const keyOf = (map) => JSON.stringify([map.width, map.terrain, map.platforms, map.ropes, (map.springs ?? []).map(({ firedAt, firedX, ...s }) => s), map.updrafts, map.water, map.portals, map.fixedLamps]);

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
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const one = (art) => plat(art)[0] ?? null;
  const span = (p) => (p ? { x0: p.x, x1: p.x + p.w, y: p.y } : null);
  const lake = map.water.find((w) => w.kind === 'skylake');
  const pool = map.water.find((w) => w.kind === 'cloudpool');
  const L = {
    WIDTH: map.width, H: map.height, TOP: SKY.TOP, RIM: SKY.RIM, NETY: SKY.NET,
    TERRAIN: map.terrain,
    DOCK: { x0: DOCK.x0, x1: DOCK.x1, y: SKY.TOP },
    BRIDGE: span(one('bridge')),
    JETTY: span(one('jetty')),
    LOOKOUT: span(one('lookout')),
    GLIDE: span(one('glide')),
    STEPS: plat('cloudstep').map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, drift: p.drift })),
    PERCH: span(one('perch')),
    STALK: (map.ropes ?? []).filter((r) => r.art === 'beanstalk').map((r) => ({ x: r.x, top: r.top, bottom: r.bottom }))[0] ?? null,
    NET: { x0: NETS.x0, x1: NETS.x1, spring: (map.springs ?? []).find((s) => s.kind === 'net') ?? null },
    SPRAY: (map.updrafts ?? []).find((u) => u.kind === 'spray') ?? null,
    ISLAND: { x0: ISLAND.x0, x1: ISLAND.x1 },
    LAKE: lake ? { x1: lake.x1, x2: lake.x2, y: lake.y, bed: LAKE.bed } : null,
    POOL: pool ? { x1: pool.x1, x2: pool.x2, y: pool.y, bed: POOL.bed } : null,
    FALLS: { x: FALLS.x, lip: FALLS.lip, foot: POOL.water },
    BANK: { x0: BANK.x0, x1: BANK.x1, y: SKY.RIM },
    RAINBOW,
    NEST,
    GATE: map.portals.find((p) => p.id === 'gate') ?? null,
    NURSERY: map.portals.find((p) => p.id === 'nursery')?.x ?? NURSERY,
    // the island's own painted things on its grass (west to east), each [x, half]: the edge's railing and sign, the
    // rim's little sign by the falls
    EDGE_SIGN: ISLAND.x0 + 22,
    RIM_SIGN: FALLS.x - 30,
    // the pinwheels stuck in the cloud bank, spinning in the wind off the edge (each [x, height])
    PINWHEELS: [[4170, 40], [4300, 30], [4470, 46], [4610, 34]],
  };
  // the island's underside: how deep it hangs under its grass at x (0 at its two ends' shoulders, deepest a little
  // east of its middle), and the Lookout's
  L.UNDER = { mid: (ISLAND.x0 + ISLAND.x1) / 2 + 160, depth: 470, side: SKY.RIM + 24 - SKY.TOP };
  return L;
}

// The island's underside at world x: from its side walls (straight down past where the net and the pool hook on) it
// rounds under, deepest a little east of its middle. (world y)
export function islandBottom(L, x) {
  const { x0, x1 } = L.ISLAND;
  const u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
  const m = (L.UNDER.mid - x0) / (x1 - x0);
  const v = u < m ? u / m : (1 - u) / (1 - m);
  return L.TOP + L.UNDER.side + (L.UNDER.depth - L.UNDER.side) * Math.sin((Math.PI / 2) * Math.min(1, v * 1.35)) ** 1.3;
}

// The floors props may stand on: the island's grass (not the lake), the dock, the Lookout, the cloud bank.
export function floorsOf(L) {
  return [[L.DOCK.x0, L.DOCK.x1, L.TOP], [L.ISLAND.x0, L.LAKE.x1, L.TOP], [L.LAKE.x2, L.ISLAND.x1, L.TOP], [L.LOOKOUT.x0, L.LOOKOUT.x1, L.LOOKOUT.y], [L.BANK.x0, L.BANK.x1, L.RIM], [L.PERCH.x0, L.PERCH.x1, L.PERCH.y]];
}

// The painted things on the floors (for the crowding and life checks). The garden's own movable pieces are the
// garden's (world/garden-layout.js), checked by Decorate's own rules.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.GATE) out.push({ x: L.GATE.x, y: L.TOP, name: 'the Cloud Lift (a balloon basket down to the Mochi Market)', x0: -40, x1: 40, life: 'its balloon bobs on its rope; the basket creaks and sways as you come; its bell swings' });
  out.push({ x: L.EDGE_SIGN, y: L.TOP, name: "the MIND THE EDGE sign and the island's railing", x0: -18, x1: 18, signs: [[-46, -66, 46, -38]], life: 'its little board swings on its hooks; the railing rope sags and lifts' });
  out.push({ x: L.STALK.x, y: L.TOP, name: 'the beanstalk', x0: -22, x1: 22, life: 'it sways the whole way up, its leaves breathe and dip when someone climbs past' });
  if (L.POOL) out.push({ x: (L.POOL.x1 + L.POOL.x2) / 2, y: L.POOL.y, name: "the pool's swim ring and beach ball", x0: -150, x1: 150, low: true, foot: [], life: 'they bob on the water and drift about, each in its own half of the pool; the ball rolls as it goes' });
  if (L.PERCH) out.push({ x: L.PERCH.x0 + (L.PERCH.x1 - L.PERCH.x0) / 2, y: L.PERCH.y, name: "the Perch's TOP pennant and its bunting", x0: -100, x1: 100, low: true, life: 'the pennant swings out from its pole in the high wind; the bunting sags and lifts, every little flag flapping' });
  for (const [x, h] of L.PINWHEELS) out.push({ x, y: L.RIM, name: 'a pinwheel in the cloud bank', x0: -12, x1: 12, low: true, life: `it spins in the wind off the edge, faster in the gusts (${h} px tall)` });
  out.push({ x: L.RIM_SIGN, y: L.TOP, name: "the rim's sign by the falls", x0: -8, x1: 8, signs: [[-36, -52, 36, -32]], life: 'the spill runs past its post; its board twitches in the spray' });
  out.push({ x: (L.NEST.x0 + L.NEST.x1) / 2, y: L.TOP, name: 'the egg nest', x0: -(L.NEST.x1 - L.NEST.x0) / 2, x1: (L.NEST.x1 - L.NEST.x0) / 2, low: true, life: 'eggs rock in it now and then; its straw lifts' });
  if (L.LOOKOUT) {
    const y = L.LOOKOUT.y;
    out.push({ x: L.LOOKOUT.x0 + 150, y, name: 'the telescope', x0: -14, x1: 14, life: 'it turns slowly to look about, now at the Market, now at the sky' });
    out.push({ x: L.LOOKOUT.x0 + 330, y, name: 'the bench and its kites', x0: -30, x1: 30, life: "two kites tied to its arm fly and dip on their strings" });
    out.push({ x: L.LOOKOUT.x1 - 150, y, name: 'the windsock', x0: -6, x1: 30, low: true, life: 'it fills and flops in the high wind' });
    out.push({ x: L.LOOKOUT.x1 - 44, y, name: 'the REALLY MIND THIS EDGE sign', x0: -10, x1: 10, signs: [[-40, -62, 40, -36]], life: 'its board swings on its hooks in the wind up here' });
  }
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
// Where each kind of spot belongs: fishing off the jetty's end over the lake (nothing is gathered in the garden).
export function sourcesOf(map) {
  const L = layoutOf(map);
  return L.JETTY ? [{ kind: 'fish', y: L.JETTY.y, x0: L.JETTY.x0 + 30, x1: L.JETTY.x1 - 6, name: "the jetty's end over the lake" }] : [];
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the open sky, the sun, round clouds', f: 0, life: 'the clouds drift by at their own speeds; stars and a big soft moon at night' },
  { name: 'far floating islets, their little falls, the Mochi Stadium on its own islet, the Market far below', f: 0.05, life: "the islets' falls shimmer; the stadium's pennants flutter; the Market's lanterns glow at dusk" },
  { name: 'the cloud sea below, with balloons rising out of it', f: 0.14, life: 'the cloud sea rolls slowly; a balloon or two drifts up and away' },
  { name: 'big near clouds drifting under and past the island, and up past the Lookout and the Perch', f: 0.3, life: 'they drift past and breathe, each at its own speed; drizzle under the rain-cloud; cloud fluff drifting across the dock and the bank' },
];

// The door rules (as the other painted maps'): every door stands on a floor with room either side (the map's west edge
// door needs it only on its inward side).
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
export { STALK };
