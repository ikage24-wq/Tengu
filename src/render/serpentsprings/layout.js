// Where everything in the painted Serpent Springs stands, read from its map (data/maps/springs.js, and any layout edited
// in Tengu Studio laid over it). Nothing here is a position of its own.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { SPOTS } from '../../data/fishing.js';

// The sizes the painters and the checks share. A tile of the mosaic; a terrace's stone lip and the tiled face under it;
// the ground's; a pier's half width; the water in a bath over the floor you wade on, and its back rim; the serpent.
export const CELL = 6;
export const LIP = 9;
export const FACE = 66;
export const PIER = 42;
export const BATH = { surf: -12, rim: -20 };
export const BODY = 23; // half the serpent's thickness
export const HALF = { sign: 34, shoes: 42, wash: 34, kiosk: 62, scale: 17, sauna: 66, roller: 24, desk: 46, basket: 26, parasol: 24, grout: 46, trellis: 46, stone: 13, chimney: 24, snowlady: 34 };

// (every tile sits on the world's own sixes, so warmth colours whole tiles)
export const grid = (v) => Math.ceil(v / CELL) * CELL;

const cache = new WeakMap();
const keyOf = (m) => JSON.stringify([m.width, m.height, m.groundY, m.terrain, m.platforms, m.ropes, m.updrafts, m.springs, m.lamps, m.portals, m.scenery, m.nodes]);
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
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const plat = (...arts) => map.platforms.filter((p) => arts.includes(p.art)).map((p) => ({ ...p, x0: p.x, x1: p.x + p.w }));
  const L = {
    GY, WIDTH: map.width, H: map.height,
    BATHS: plat('bath').map((p) => ({ ...p, b0: p.basin?.[0], b1: p.basin?.[1] })),
    ROCKS: plat('rock'), SNOW: plat('snow')[0], BRIDGE: plat('bridge')[0], ROOF: plat('roof')[0], HUT: plat('hut')[0],
    POLES: plat('pole'), SHEETS: plat('sheet'), SOAPS: plat('soap'), STOOL: plat('stool')[0], PAIL: plat('pail')[0], TUB: plat('tub')[0],
    TAPS: (map.springs ?? []).filter((s) => s.art === 'tap').map((s) => ({ ...s, floor: 0 })),
    LADDERS: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LIFT: (map.updrafts ?? []).find((u) => u.kind === 'boiler') ?? null,
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    FOOT: one('footbath'), FALLS: one('falls'), PIERS: all('pier'), MURAL: one('mural'), SPILLS: all('spill'), BILLS: all('bill'),
    SIGNS: all('sign'), SHOES: one('shoes'), WASH: all('wash'), KIOSK: one('kiosk'), SCALE: one('scale'), SAUNA: one('sauna'),
    ROLLERS: all('roller'), DESK: one('desk'), BASKET: one('basket'), PARASOL: one('parasol'), HOUSE: one('bathhouse'),
    CHIMNEY: one('chimney'), DUCK: one('duck'), GROUT: one('grout'), TRELLIS: one('trellis'), SNOWLADY: one('snowlady'),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'stone').map((l) => ({ ...l, y: l.y + 36, glow: l.y })),
    NODES: map.nodes ?? [],
  };
  const B = (name) => L.BATHS.find((b) => b.name === name);
  L.GRAND = B('grand');
  L.OWN = B('own');
  L.HEAD = { x: L.MURAL.x - 66, y: L.MURAL.y }; // where his head is on the mural (its foot)
  L.TOP = L.SNOW.y;
  for (const t of L.TAPS) t.floor = Math.min(GY, ...L.BATHS.concat(L.ROOF).filter((b) => t.x >= b.x0 && t.x <= b.x1 && b.y > t.y).map((b) => b.y));
  // every bath you can wade: the terraces' basins and the foot bath sunk in the yard
  L.BASINS = [...L.BATHS.filter((b) => b.basin).map((b) => ({ x0: b.b0, x1: b.b1, y: b.y, fill: b.fill, name: b.name })), { x0: L.FOOT.x0, x1: L.FOOT.x1, y: GY, fill: 'hot', name: 'foot' }];
  // ---- the tiled walls: each a rectangle of tiles ({ x0, y0, x1, y1, kind }), the bill's lines and the serpent on them
  L.WALLS = [
    ...L.PIERS.map((p) => ({ x0: grid(p.x - PIER), x1: grid(p.x - PIER) + PIER * 2, y0: grid(p.top + LIP), y1: p.bottom, kind: 'pier' })),
    ...L.BATHS.map((b) => ({ x0: grid(b.x0 + 6), x1: grid(b.x1 - 6), y0: grid(b.y + LIP), y1: grid(b.y + LIP) + FACE, kind: 'face', name: b.name, y: b.y })),
    { x0: 0, x1: grid(L.WIDTH), y0: grid(GY + LIP), y1: grid(L.H + 60), kind: 'ground', y: GY },
    { x0: grid(L.MURAL.x - L.MURAL.w / 2), x1: grid(L.MURAL.x + L.MURAL.w / 2), y0: grid(L.MURAL.y - L.MURAL.h), y1: L.MURAL.y, kind: 'mural' },
  ];
  L.YARD = L.WALLS.find((w) => w.kind === 'ground');
  // his body: along the faces and up the piers, tail in the yard, up to the mural where his head is. It turns in the
  // middle of a face under the middle of a pier.
  const mid = (b) => b.y + LIP + FACE / 2;
  const P = L.PIERS;
  const gm = GY + LIP + 42;
  L.SPINE = [[L.FOOT.x0 - 10, gm], [P[0].x, gm], [P[0].x, mid(B('rinse'))], [P[1].x, mid(B('rinse'))], [P[1].x, mid(B('long'))], [P[2].x, mid(B('long'))], [P[2].x, mid(B('scrub'))], [P[3].x, mid(B('scrub'))], [P[3].x, mid(B('bubble'))], [P[4].x, mid(B('bubble'))], [P[4].x, mid(B('grand'))], [L.HEAD.x - 60, mid(B('grand'))], [L.HEAD.x - 60, L.HEAD.y - 62]];
  return L;
}

// Every floor you stand on above the ground that stands still.
export const floorsUp = (L) => [...L.BATHS, ...L.ROCKS, L.SNOW, L.BRIDGE, L.ROOF, L.HUT, ...L.POLES, ...L.SHEETS, ...L.SOAPS, L.STOOL, L.TUB].map((p) => ({ x0: p.x0, x1: p.x1, y: p.y }));

const DOOR = {
  cave: ["the Crystal Cave's tunnel", -60, 60, 'the springs\' steam is drawn into its mouth in long curls; its crystals glint; a lilac glow breathes inside'],
  peak: ['the snowy arch up to Frozen Peak', -48, 48, 'cold daylight breathes inside it; its icicles drip; snow drifts out of it'],
  candy: ['the pink sugar-rock arch to the Candy Volcano road', -50, 50, 'its sugar crystals twinkle in turn; a caramel glow breathes inside; pink motes rise from its mouth'],
  grotto: ["the rose arch behind the falls: Lilith's Rose Grotto", -52, 52, 'the falls pour in front of it; its roses breathe and drop petals; thorny roses fill it until the story opens it'],
};
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const [name, x0, x1, life] = DOOR[d.kind];
    out.push({ x: d.x, y: d.y, name, x0, x1, life, foot: [Math.max(x0, -d.x), Math.min(x1, L.WIDTH - d.x)] });
  }
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  for (const s of L.SIGNS) put(s, HALF.sign, `a sign of wet bath tiles: ${s.say.replace('|', ' ')}`, 'drops run down its wet tiles and a shine slides over them');
  put(L.SHOES, HALF.shoes, 'the shoe shelf (one pair of slippers, the rest empty: Lamias have no feet)', 'the slippers shuffle as you pass, hoping');
  for (const w of L.WASH) put(w, HALF.wash, 'a washing place: mirror, stool and bucket', 'its mirror is fogged; it clears where you stand and fogs again; its tap drips');
  put(L.KIOSK, HALF.kiosk, 'the milk stall', 'its bottles wobble in the ice as you pass; cold mist rolls off the counter; its paper lanterns breathe');
  put(L.SCALE, HALF.scale, 'the weighing scale (it measures length)', 'its needle swings round when you step by and settles');
  put(L.SAUNA, HALF.sauna, 'the sauna hut', 'steam pushes its door open a crack in slow breaths; its stones glow');
  for (const r of L.ROLLERS) put(r, HALF.roller, 'a giant scrubbing brush', 'it spins up when you run through and flings foam', { low: true });
  put(L.DESK, HALF.desk, "Grandma's desk, with the bell and the key board", 'the bell rings itself as you pass; the keys swing');
  put(L.BASKET, HALF.basket, 'the towel basket (it says 100 towels; there are none)', 'one tiny corner of towel pokes out, then hides');
  put(L.PARASOL, HALF.parasol, "Grandma's parasol over her own bath", 'it opens a little wider as you come and drips');
  put(L.GROUT, HALF.grout, 'the last of the tiles, a bucket of grout and a trowel', 'a tile slides off the stack now and then and hops back');
  put(L.TRELLIS, HALF.trellis, "Lilith's rose trellis", 'its roses breathe and drop petals straight down');
  put(L.SNOWLADY, HALF.snowlady, 'a snow Lamia in one of the hundred towels', 'her towel lifts in the draught from the door; her coal eyes blink; she leans to look at you');
  put(L.CHIMNEY, HALF.chimney, "the bathhouse's chimney", 'it puffs smoke rings, big ones when the hot water runs');
  for (const l of L.LAMPS) put(l, HALF.stone, 'a little stone lantern', 'its flame flickers and leans away as you pass', { low: true });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [{ kind: 'wood', y: L.GY, x0: 150, x1: L.PIERS[0].x - 300, name: 'bamboo by the tunnel' }, { kind: 'herb', y: L.GY, x0: L.FALLS.x + 180, x1: L.WIDTH - 40, name: 'steam ginger in the warm mist by the falls' }];
  for (const f of L.ROCKS) {
    out.push({ kind: 'fiber', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'lotus in a seep on the bare cliff' });
    out.push({ kind: 'herb', y: f.y, x0: f.x0 + 30, x1: f.x1 - 30, name: 'steam ginger on a warm cliff ledge' });
  }
  out.push({ kind: 'ore', y: L.SNOW.y, x0: L.SNOW.x0 + 60, x1: L.SNOW.x1 - 60, name: 'a mining rock up in the snow' });
  for (const s of SPOTS[map.id] ?? []) if (s.y === L.OWN.y) out.push({ kind: 'fish', y: L.OWN.y, x0: L.OWN.x0 + 30, x1: L.OWN.b0, name: "the side of Grandma's own bath" });
  return out;
}

export const BACK = [
  { name: 'the sky, the sun in the haze, Frozen Peak and the pink Candy Volcano', f: 0, life: 'the volcano puffs sugar rings; light breathes through the haze' },
  { name: 'the far valley full of springs', f: 0.05, life: 'a column of steam stands over every far spring, each on its own beat' },
  { name: 'the white terraces: basin under basin of turquoise water', f: 0.12, life: 'water runs from basin to basin and glints; big soap bubbles drift across' },
  { name: 'the near pillars and bamboo, soft in the steam', f: 0.24, life: 'steam banks slide past them; a bamboo fountain tips and fills' },
];
