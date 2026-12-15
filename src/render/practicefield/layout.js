// Where everything on the painted Practice Field stands, read from its map (data/maps/trainfield.js, and any layout edited
// in Tengu Studio laid over it), and how each thing lives.
//   layoutOf(map)  what the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the things standing on its floors, for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit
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
    BOUGHS: ledges('bough'), ROOST: ledges('roost')[0], TOP: ledges('top')[0], DEN: ledges('den')[0],
    ROPE: map.ropes[0], LINE: map.ziplines[0],
    DOJO: at('dojogate'), TARGET: at('target'), MAT: at('mat'), DUMMY: at('dummy'), TREE: at('tree'), SWING: at('swing'), TOWER: at('tower'), CRATE: at('crate'),
    GATES: map.portals.filter((p) => p.art),
    YARD: [300, 840], // Kuro's raked sand
  };
  L.JAR = { x: L.TOWER, y: 640 }; // the honey jar's middle, hung from the crown over the cubs' tower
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
  const on = (x) => groundY(L, x);
  return [
    { x: L.GATES[0].x, y: L.GY, name: 'the bamboo gate to Dawnlight Beach', x0: -42, x1: 42, signs: [[-30, -108, 30, -88]], life: 'the beach shows through it, its sea glittering; its tassels swing as you pass' },
    { x: L.DOJO, y: L.GY, name: "Kuro's dojo gate", x0: -46, x1: 46, signs: [[-28, -82, 28, -58]], life: 'two lanterns sway as you walk under; the arrow in its beam still quivers' },
    { x: L.TARGET, y: L.GY, name: 'the target nobody has hit', x0: -30, x1: 30, signs: [[-26, -20, 26, -2]], life: 'it rocks on its legs as you pass; the arrows all round it tremble' },
    { x: L.MAT, y: L.GY, name: "the crash mat at the end of Kuro's line", x0: -34, x1: 34, low: true, life: 'it puffs straw when you land on it or run over it' },
    { x: L.DUMMY, y: L.GY, name: 'the dummy in its pot helmet', x0: -24, x1: 24, life: 'it wobbles on its post when you pass, and its helmet rattles' },
    { x: L.TREE, y: on(L.TREE), name: 'the great blossom tree', x0: -56, x1: 56, life: 'its crown breathes, petals fall straight down, its long strands part round you' },
    { x: L.SWING, y: on(L.SWING), name: 'the swing', x0: -24, x1: 24, low: true, foot: [], // (it hangs: it stands on nothing)
      life: 'it rocks, and swings when you brush by' },
    { x: L.TOWER, y: on(L.TOWER), name: "the cubs' tower of dojo things, under the honey jar", x0: -28, x1: 28, life: 'it teeters; the jar turns on its rope and drips honey into the pot on top' },
    { x: L.DEN.x + L.DEN.w / 2, y: L.GY, name: "the cubs' den in its hollow log", x0: -84, x1: 84, life: 'honey runs down it; a stolen flag twitches; its door glows' },
    { x: L.CRATE, y: L.GY, name: 'the crate the next honey jar came in', x0: -46, x1: 46, life: 'it rocks and puffs straw as you pass; the jar on its side rolls, the last of its honey still running' },
    { x: L.GATES[1].x, y: L.GY, name: 'the bamboo gate to Sunny Dock', x0: -42, x1: 42, signs: [[-26, -108, 26, -88]], life: 'the dock shows through it, its lighthouse turning; its tassels swing as you pass' },
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

export function sourcesOf(map) {
  const L = layoutOf(map);
  return [
    { kind: 'herb', y: L.GY, x0: 130, x1: 200, name: 'clover inside the gate' },
    { kind: 'fiber', y: L.GY, x0: 210, x1: 280, name: 'cotton along the bamboo' },
    { kind: 'wood', y: L.GY, x0: 1440, x1: 1520, name: 'the tree where the meadow starts' },
  ];
}

export const BACK = [
  { name: 'a clear morning sky, the sun up over the isle', f: 0, life: 'the sun breathes light' },
  { name: 'tall white clouds standing over the sea', f: 0.05, life: 'they hardly move: there is no wind' },
  { name: "the sea, the beach's rock arch to the west and Sunny Dock's lighthouse to the east", f: 0.1, life: 'the glitter runs on the swell; the lamp turns' },
  { name: 'the isle: soft hills with blossom trees along them', f: 0.24, life: 'a thread of smoke goes straight up from a little house' },
  { name: 'bamboo behind the dojo, sunflowers behind the meadow', f: 0.5, life: 'the bamboo leaves stir; the sunflowers nod after you' },
];
