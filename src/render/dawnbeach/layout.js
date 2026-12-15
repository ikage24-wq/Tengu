// Where everything on painted Dawnlight Beach stands, read from its map (data/maps/dawnbeach.js, and any layout edited in
// Tengu Studio laid over it), and how each thing lives.
//   layoutOf(map)  what the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the things standing on its floors, for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit
//   BACK           the far view's layers (back.js paints them)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.platforms, map.ropes, map.water, map.portals, map.scenery]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit;
  const one = (kind) => (map.scenery ?? []).find((s) => s.kind === kind) ?? null;
  const ledge = (art) => map.platforms.find((p) => p.art === art);
  const GY = map.groundY;
  const top = ledge('headland');
  const L = {
    key, GY, W: map.width, H: map.height,
    TERRAIN: map.terrain,
    JETTY: ledge('jetty'), DECK: ledge('deck'), NEST: ledge('nest'), LOOKOUT: ledge('lookout'),
    SHELVES: map.platforms.filter((p) => p.art === 'shelf'),
    TOP: top,
    SEA: map.water[0], TIDE: map.water[1], POOL: map.water[2],
    ROPE: map.ropes[0], NET: map.ropes[1], LADDER: map.ropes[2],
    BOAT: one('boat')?.x, CASTLE: one('castle')?.x, CAMP: one('camp')?.x, TALLY: one('tally')?.x, TURTLE: one('turtle')?.x,
    PALMS: map.scenery.filter((s) => s.kind === 'palm'), LOG: one('log')?.x,
    SOCK: one('windsock'), POST: one('post'),
    GATE: map.portals.find((p) => p.art),
    // the grotto: the hollow through the headland's foot, and the skylight over its pool
    GROTTO: { x0: top.x + 30, x1: map.width + 60, roof: 586 },
    // the crabs' road: from the boat's split side over the dune to the castle's gate
    ROAD: [one('boat')?.x + 118, one('castle')?.x - 62],
  };
  cache.set(map, L);
  return L;
}
// the ground's height at x
export function groundY(L, x) {
  const t = L.TERRAIN;
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0] || 1);
  return t[t.length - 1][1];
}

export function thingsOf(map) {
  const L = layoutOf(map);
  return [
    { x: L.BOAT, y: L.GY, name: 'your boat, full of fluff', x0: -120, x1: 120, life: 'the fluff breathes and puffs out of her split side; the sail hangs dead still; a gull dozes on the boom and shuffles off when you come' },
    { x: L.CASTLE, y: L.GY, name: "the crabs' castle", x0: -62, x1: 62, life: 'crabs carry your fluff to it over the dune, one on the wall waves them in; its king ducks behind the wall when you come close; its windows glow at night' },
    { x: L.TALLY, y: L.GY, name: "Kuro's board of days with no wind", x0: -24, x1: 24, signs: [[-24, -60, 24, -20]], life: 'a shell for every day; it rocks as you pass' },
    { x: L.CAMP, y: L.GY, name: "Kuro's camp: the palms, the hammock, the fire", x0: -62, x1: 36, life: 'the fire flickers and the pot bubbles over; the hammock rocks; the palms breathe' },
    { x: L.TURTLE, y: L.GY, name: 'the old turtle in the grotto', x0: -46, x1: 46, life: 'it breathes in its sleep, and opens an eye when you come' },
    { x: L.SOCK.x, y: L.SOCK.y, name: 'the limp windsock', x0: -8, x1: 14, low: true, life: 'it hangs dead straight, and lifts a little when you brush past' },
    { x: L.LOOKOUT.x + L.LOOKOUT.w / 2, y: L.TOP.y, name: "Kuro's lookout", x0: -50, x1: 50, life: 'shells on strings tick together as you climb; the spyglass glints' },
    { x: L.POST.x, y: L.POST.y, name: 'the driftwood signpost', x0: -22, x1: 22, signs: [[-22, -66, 22, -30]], life: 'its boards creak as you pass' },
    { x: L.GATE.x, y: L.GATE.y, name: 'the whale-rib arch to the Practice Field', x0: -42, x1: 42, life: 'the meadow shows through it, its grass nodding, petals drifting out over the rock; its shells sway' },
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

export function sourcesOf(map) {
  const L = layoutOf(map);
  return [
    { kind: 'herb', y: 764, x0: 956, x1: 1026, name: 'kelp the tide left over the dune' },
    { kind: 'wood', y: L.TOP.y, x0: 2040, x1: 2090, name: 'the tree on the headland' },
  ];
}

export const BACK = [
  { name: 'the dawn: the sun just up, its light fanned over the clouds', f: 0, life: 'the sun breathes light; a line of pelicans goes over' },
  { name: 'towers of morning cloud, and the mainland: Sprout Village on its hill, Sunny Dock and its lighthouse', f: 0.05, life: "the lighthouse's lamp turns" },
  { name: 'the sea, the light on it', f: 0.12, life: 'the glitter runs on the swell; two sailboats sit becalmed' },
  { name: 'an islet of palms and a rock arch', f: 0.24, life: 'surf breathes round their feet' },
  { name: 'the shallows', f: 0.45, life: 'the waves roll in, one behind another, and break' },
];
