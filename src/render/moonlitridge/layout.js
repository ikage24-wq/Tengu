// Where everything in the painted Moonlit Ridge stands, read from its map (data/maps/ridge.js, and any layout edited in
// Tengu Studio laid over it). The rock itself is worked out from the same terraces (land.js).
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)

// half widths the painters and the checks share
export const HALF = { tent: 74, sign: 10, arch: 74, stewpost: 20, star: 112, sulk: 72, den: 104, pine: 46, post: 4, crumbs: 54 };
export const STRING_UP = 98; // how high over its terrace a lantern line hangs
export const DINNER = { lid: 0.5, step: 0.16, flare: 1.5, end: 9 }; // the dinner bell, in seconds after somebody jumps on the lid
export const DOOR_ROOM = 40;
export const DOOR_CLEAR = 60;

// the height of a run of points at x
export const lineY = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1);
  return pts[pts.length - 1][1];
};
const cache = new WeakMap();
const keyOf = (m) => JSON.stringify([m.width, m.height, m.groundY, m.terrain, m.platforms, m.ropes, (m.springs ?? []).map((s) => [s.x, s.y, s.up]), (m.ziplines ?? []).map((z) => [z.x1, z.y1, z.x2, z.y2, z.hang]), m.lamps, m.portals, m.scenery, m.nodes]);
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
  const sc = (map.scenery ?? []).map((s) => ({ ...s, y: s.y ?? GY }));
  const all = (kind) => sc.filter((s) => s.kind === kind);
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ ...p, x0: p.x, x1: p.x + p.w }));
  // a terrace: its level stretch, and the stairs that carry on from its ends
  const terraces = plat('street').map((p) => {
    const flat = (k) => (k && p.pts[k][1] === p.pts[k - 1][1] ? p.pts[k][0] - p.pts[k - 1][0] : 0); // (the longest level stretch)
    const i = p.pts.reduce((m, q, k) => (flat(k) > flat(m) ? k : m), 0);
    const [a, b] = [p.pts[i - 1], p.pts[i]];
    const stairs = p.pts.slice(1).flatMap((q, k) => (q[1] === p.pts[k][1] ? [] : [{ a: p.pts[k], b: q }]));
    return { x0: a[0], x1: b[0], y: a[1], stairs, pts: p.pts };
  });
  const top = plat('top')[0];
  const L = {
    GY, WIDTH: map.width, H: map.height,
    TERRACES: [...terraces, { x0: top.x0, x1: top.x1, y: top.y, stairs: [], top: true }].sort((a, b) => b.y - a.y),
    STAIRS: terraces.flatMap((t) => t.stairs).map(({ a, b }) => (a[1] > b[1] ? { foot: a, head: b } : { foot: b, head: a })).map(({ foot, head }) => ({ foot, head: [head[0], [...terraces, top].find((t) => Math.abs(t.y - head[1]) < 4).y] })), // (each ends 2 px proud of the floor it climbs to)
    BRIDGE: plat('bridge')[0], CRAG: plat('crag')[0], LID: plat('lid')[0], SPRING: map.springs[0], ZIP: map.ziplines[0],
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    ARCH: all('arch')[0], STALLS: all('stall'), TENTS: all('tent'), STRINGS: all('string'), SIGNS: all('sign'), RUG: all('rug')[0], CRUMBS: all('crumbs')[0],
    POST: all('stewpost')[0], STAR: all('star')[0], SULK: all('sulk')[0], DEN: all('den')[0], PINES: all('pine'),
    NODES: map.nodes ?? [],
  };
  L.TOP = L.TERRACES.at(-1);
  return L;
}

// Where light comes from: [x, y, reach, colour, strength]. The rock and the floors are painted with it lying on them, and
// the same list opens the night shade (index.js).
export function lightsOf(L, home = false) {
  const out = [];
  for (const s of L.STALLS) out.push([s.x, s.y - 40, 190, '#ff9a48', 0.9]);
  for (const t of L.TENTS) out.push([t.x, t.y - 22, 150, '#ff8f44', 0.8]);
  for (const q of L.STRINGS) for (const [x, y] of bulbs(q)) out.push([x, y + 14, 92, '#ffb056', 0.4]);
  out.push([L.STAR.x, L.STAR.y - 46, home ? 340 : 620, '#ffa84c', home ? 0.8 : 1.05]);
  out.push([L.DEN.x, L.DEN.y - 44, 260, '#ff8a44', 0.9]);
  out.push([L.SULK.x, L.SULK.y - 20, 150, '#ff9a58', 0.6]);
  out.push([L.ARCH.x, L.ARCH.y - 96, 170, '#ffb056', 0.75]);
  for (const d of L.DOORS) out.push([d.x, d.y - 34, 150, d.light, 0.5]);
  return out;
}
// where the lanterns hang on a line: [x, y] of each hook
export const STRING_GAP = 62;
export const stringAt = (s, u) => [s.x + (s.x2 - s.x) * u, s.y - STRING_UP + Math.sin(Math.PI * u) * Math.min(24, (s.x2 - s.x) * 0.04)];
export function bulbs(s) {
  const n = Math.max(2, Math.round((s.x2 - s.x) / STRING_GAP) - 1);
  return Array.from({ length: n }, (_, i) => stringAt(s, (i + 1) / (n + 1)));
}

const DOOR = {
  road: ['the way back down to Ember Crag, between two leaning stones', -58, 56, "the forges' light glows and fades beyond it, and warm sparks drift up through the gap"],
  steps: ['the first steps up to the Star Observatory', -60, 64, 'its lamp swings in the breeze; small lights climb the stair one after another'],
};
const SELLS = {
  stew: ['the stew stall', 'the lid rattles on the pot and lifts as you come by, and the ladle goes round'],
  buns: ['the bun stall', 'the basket lids hop open one after another as you pass, and steam rolls out'],
  lanterns: ['the lantern stall', 'each lantern lights as you go by it'],
  blankets: ['the blanket stall', 'the patchwork lifts and falls as you run past'],
  bows: ['the bow stall', 'every bowstring hums in turn when you brush past'],
  charms: ['the charm stall', 'the moons and stars spin on their threads'],
};
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  for (const d of L.DOORS) {
    const [name, x0, x1, life] = DOOR[d.kind];
    out.push({ x: d.x, y: d.y, name, x0, x1, life, foot: [Math.max(x0, -d.x), Math.min(x1, L.WIDTH - d.x)] });
  }
  for (const s of L.STALLS) put(s, s.w / 2, SELLS[s.sells][0], SELLS[s.sells][1]);
  for (const t of L.TENTS) put(t, HALF.tent, 'a tent with a lamp on inside', 'the lamp glows through the cloth, the flap stirs and the pennant flies');
  for (const s of L.SIGNS) put(s, HALF.sign, `a patched cloth sign: ${s.say.replace('|', ' ')}`, 'it swings on its two loops in the breeze, and when you brush past');
  for (const p of L.PINES) put(p, HALF.pine * p.s, 'a snowy pine', 'it bends in the breeze and lets a little snow slide off');
  put(L.POST, HALF.stewpost, 'the post the stew goes down the hill from', 'the next pot swings on its hook, waiting to go');
  put(L.STAR, HALF.star, "the fallen star, the pack's campfire", 'it glows and dims like an ember, two pots steam over it, and the marshmallows on their sticks toast when you come near');
  put(L.SULK, HALF.sulk, 'the one tent that wants nothing to do with it', 'its flap pulls shut when you come near, and opens a crack when you have gone');
  put(L.CRUMBS, HALF.crumbs, 'crates of star crumbs', 'the crumbs rattle the lid, and lift it to look out when you come by');
  put(L.DEN, HALF.den, "the den, and the pack's biggest stew pot in its mouth", 'the lid rattles on the steam, and throws whoever jumps on it up the street');
  return out;
}
// (the arch over the foot of the stair: its two posts stand wide of everyone, and the string posts are thin)
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const floorsOf = (L) => [[0, L.WIDTH, L.GY], ...L.TERRACES.map((t) => [t.x0, t.x1, t.y]), [L.CRAG.x0, L.CRAG.x1, L.CRAG.y], [L.LID.x0, L.LID.x1, L.LID.y]];

export function sourcesOf(map) {
  const L = layoutOf(map);
  const foot = L.STAIRS[0].foot[0];
  return [
    { kind: 'wood', y: L.GY, x0: 110, x1: foot - 60, name: 'the pines by the road' },
    { kind: 'herb', y: L.GY, x0: foot + 60, x1: L.DEN.x - 200, name: 'moon thyme at the foot of the rock' },
    { kind: 'night', y: L.GY, x0: foot + 60, x1: L.DEN.x - 200, name: 'night flowers in the shade of the rock' },
    { kind: 'ore', y: L.GY, x0: 1500, x1: L.DEN.x - 200, name: 'a mining rock at the foot of the hill' },
    ...L.TERRACES.filter((t) => !t.top).map((t) => ({ kind: 'ore', y: t.y, x0: t.x0 + 40, x1: t.x1 - 20, name: 'a seam in the rock behind the street' })),
    ...L.TERRACES.filter((t) => !t.top).map((t) => ({ kind: 'herb', y: t.y, x0: t.x0 + 20, x1: t.x1 - 20, name: 'moon thyme in the heather on the terrace' })),
  ];
}

export const BACK = [
  { name: 'the night sky: the stars that stopped, the moon, and the gap where one is missing', f: 0, life: 'the stars hang still and twinkle; at the dinner bell they swing round the moon and shooting stars fall' },
  { name: 'the far snowy range, the glow of Ember Crag at one end and the Observatory at the other', f: 0.05, life: "the forges' glow breathes; the Observatory's light turns across the sky" },
  { name: 'the long hill everybody comes over to get here', f: 0.12, life: 'a line of small lanterns comes over it toward the market, one after another' },
  { name: 'the near slope of pines', f: 0.24, life: 'mist climbs slowly through the trees' },
];
