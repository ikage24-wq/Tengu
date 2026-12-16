// Where everything on painted Sunny Dock stands, read from its map (data/maps/dock.js, and any layout edited in Tengu
// Studio laid over it), and how each thing lives.
//   layoutOf(map)  what the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the things standing on its floors, for the crowding and life checks
//   BACK           the far view's layers (back.js paints them)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.platforms, map.ropes, map.ziplines, map.portals, map.scenery]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit;
  const at = (kind) => (map.scenery ?? []).find((s) => s.kind === kind)?.x ?? 0;
  const ledges = (art) => map.platforms.filter((p) => p.art === art);
  const L = {
    key, GY: map.groundY, W: map.width, H: map.height, TERRAIN: map.terrain,
    CABIN: ledges('cabin')[0], SPAR: ledges('spar')[0], NESTS: ledges('nest'), BRIDGE: ledges('bridge')[0],
    STEPS: ledges('step'), GALLERY: ledges('gallery')[0],
    NET: map.ropes[0], ROPE: map.ropes[1], LINE: map.ziplines[0],
    BOARD: at('board'), WASH: at('washboat'), GARDEN: at('garden'), WHEELS: at('pinwheels'), LIGHT: at('lighthouse'), LUGGAGE: at('luggage'), FERRY: at('ferry'),
    GATE: map.portals.find((p) => p.id === 'west'), BOARDING: map.portals.find((p) => p.id === 'boat'),
    PIER: 284,        // where the bank ends and the pier begins
    SEA: map.groundY + 22, // the water's top, seen from the side under the pier
    BED: map.groundY + 116, // the sand on the bottom
    LINEUP: map.groundY - 5, // where the boats behind the pier sit in the water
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
// Kuro's pinwheels: [x, how high the stick is, its size, which look], thickest round Kuro
export const WHEELS = (L) => [
  [346, 34, 0.8, 0], [520, 44, 0.9, 1], [640, 36, 0.8, 2], [950, 40, 0.85, 0], [1226, 38, 0.8, 1],
  ...[[-98, 46, 0.95, 2], [-74, 66, 1.15, 0], [-46, 40, 0.8, 1], [44, 48, 0.9, 1], [70, 74, 1.3, 2], [98, 44, 0.85, 0], [124, 60, 1.05, 1]].map(([dx, ...r]) => [L.WHEELS + dx, ...r]),
  [1556, 40, 0.85, 2], [1830, 42, 0.9, 1], [2010, 38, 0.8, 0],
];

export function thingsOf(map) {
  const L = layoutOf(map);
  const y = L.GY;
  return [
    { x: L.GATE.x, y: L.GATE.y, name: 'the gate of oars to the Practice Field', x0: -42, x1: 42, signs: [[-28, -112, 28, -88]], life: 'the field shows through it, its sunflowers nodding; its floats swing as you pass' },
    { x: L.BOARD, y, name: 'the board of sailings', x0: -38, x1: 38, signs: [[-36, -96, 36, -18]], life: 'its boards creak on their ropes as you pass; the lamp beside NOW blinks' },
    { x: L.WASH, y, name: 'the washing boat', x0: -128, x1: 128, low: true, foot: [], life: 'soap bubbles go straight up, the stovepipe smokes, the washing swings when you cross over it' },
    { x: L.GARDEN, y, name: 'the garden boat', x0: -118, x1: 124, low: true, foot: [], life: "the hammock is still swinging from whoever got out of it, and swings harder as you run by; the straw hat swings on its post" },
    { x: L.WHEELS, y, name: "Kuro's pinwheels", x0: -110, x1: 134, low: true, foot: [], life: 'they stand dead still, and spin when you run by; once the breeze is back they all turn' },
    { x: L.LIGHT, y, name: 'the lighthouse', x0: -62, x1: 62, low: true, foot: [], life: 'its lamp turns; the great pinwheel on its roof waits for the wind' },
    { x: L.LUGGAGE, y, name: 'the luggage for the ferry', x0: -40, x1: 40, life: 'your fluff puffs out of its sack as you pass' },
    { x: L.BOARDING.x, y, name: "the ferry's boarding arch", x0: -38, x1: 38, signs: [[-34, -128, 34, -104]], life: 'its lamps chase each other up the gangway' },
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const sourcesOf = () => [];

export const BACK = [
  { name: 'a high summer sky, the sun up', f: 0, life: 'the sun breathes light' },
  { name: 'tall clouds, and the same clouds upside down in the still sea', f: 0.04, life: 'the picture in the water shivers now and then' },
  { name: 'Sprout Village on its hill over the water, its great windmill still', f: 0.07, life: 'smoke goes straight up from its chimneys; its windows light at night' },
  { name: 'the isle you came from: the headland with its arch, and the great blossom tree', f: 0.16, life: 'petals drift off the tree' },
  { name: 'the bay, smooth as glass, sailboats stuck in it', f: 0.3, life: 'rings open round the boats; the glitter runs' },
];
