// Where everything in painted Moonleaf Grove stands, read from its map (data/maps.js grove, and any layout edited in
// Tengu Studio laid over it), like Ember Crag's (render/embercrag/layout.js). Nothing here is a position of its own:
// Lantern Lane, the Moon Tree's lap (the plaza, up its two great roots) and the Rune Garden are the map's terrain; the
// Moon Tree, its homes, Nim's Spells, Yuzu's and Celeste's houses, the Mage Tower, the Starchime Tower, the moon dial,
// Posy's board and the candle signs are its `scenery`; the boughs, the crown, the tower's balcony and deck are its
// platforms (by `art`); the ropes and ladders are its ropes; the lights are its lamps; the woods road and the root gate
// are its doors; the stove, bench and capsule machine are the map's own places; the chanterelles and duskcaps are drawn
// where its herb spots are.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.stove, map.bench, map.gacha, map.npcs]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// How big each thing is drawn next to the small heroes, against the size its piece is built at (pieces.js): the player,
// 2026-12-06, "stuff feel too high for the small players ... not climbs just other stuff". The climbs (the boughs, the
// crown, the tower's balcony and deck) keep their heights; the homes, shops, signs and the Mage Tower shrink.
export const SIZE = { treehome: 0.76, caphome: 0.74, nim: 0.7, yuzu: 0.72, dial: 0.76, board: 0.72, stove: 0.82, bench: 0.86, mage: 0.64, celeste: 0.72, crossing: 0.72, lost: 0.8, gacha: 0.86, woodsroad: 0.8, rootgate: 0.8, stararch: 0.86 };
// A thing's box (or point) in its piece's built units, at its drawn size.
export const sized = (k, v) => v.map((n) => n * (SIZE[k] ?? 1));
// Each thing's half footprint on its floor (its piece's own width, pieces.js, at its drawn size).
const BUILT = { tree: 150, treehome: 74, caphome: 70, nim: 96, yuzu: 92, celeste: 90, mage: 92, starchime: 64, dial: 40, board: 44, crossing: 36, lost: 40, stove: 30, bench: 52, gacha: 30 };
export const HALF = Object.fromEntries(Object.entries(BUILT).map(([k, v]) => [k, Math.round(v * (SIZE[k] ?? 1))]));
// The Moon Tree's trunk: how wide it stands where Fawnelle hides behind it (world/fawnelle.js peeks round its edge),
// and the height its crown spreads at over the plaza.
export const TRUNK_HALF = 62;
// The Starchime Tower's height over its floor is its top deck (the map's `deck` platform); its balcony the `balcony`.

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y }));
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  // the flat stretches of the terrain (Lantern Lane, the plaza in the tree's lap, the Rune Garden): [x0, x1, y]
  const flats = [];
  for (let i = 1; i < T.length; i++) if (T[i][1] === T[i - 1][1] && T[i][0] > T[i - 1][0]) flats.push([T[i - 1][0], T[i][0], T[i][1]]);
  const lap = flats.filter(([, , y]) => y < GY).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0] ?? null;
  const floorAt = (x) => {
    for (let i = 1; i < T.length; i++) if (x >= T[i - 1][0] && x <= T[i][0]) {
      const [x0, y0] = T[i - 1];
      const [x1, y1] = T[i];
      return x1 === x0 ? y1 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
    return GY;
  };
  const portal = (id) => map.portals.find((p) => p.id === id);
  const npcX = (id) => map.npcs.find((n) => n.id === id)?.x;
  const nodes = map.nodes ?? [];
  // (a thing up on a ledge says so with its own y; otherwise it stands on the terrain)
  const put = (s) => (s ? { ...s, y: s.y ?? floorAt(s.x) } : null);
  const L = {
    GY, WIDTH: map.width, H: map.height, TERRAIN: T, FLATS: flats,
    LAP: lap ? { x0: lap[0], x1: lap[1], y: lap[2] } : null,
    // the two great roots you walk up into the tree's lap (where the terrain slopes)
    ROOTS: T.slice(1).map((p, i) => [T[i], p]).filter(([a, b]) => a[1] !== b[1]).map(([a, b]) => ({ x0: a[0], x1: b[0], y0: a[1], y1: b[1] })),
    TREE: put(one('moontree')),
    TREEHOME: put(one('treehome')),
    CAPHOME: put(one('caphome')),
    NIM: put(one('nimshop')),
    YUZU: put(one('yuzu')),
    CELESTE: put(one('celeste')),
    MAGE: put(one('magetower')),
    STARCHIME: put(one('starchime')),
    DIAL: put(one('moondial')),
    BOARD: put(one('board')),
    CROSSING: put(one('crossing')),
    LOST: put(one('lostfound')),
    BOUGHS: plat('bough'),
    CROWN: plat('crown')[0] ?? null,
    BALCONY: plat('balcony')[0] ?? null,
    DECK: plat('deck')[0] ?? null,
    ROPES: (map.ropes ?? []).filter((r) => !r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    STOVE: map.stove != null ? { x: map.stove, y: floorAt(map.stove) } : null,
    BENCH: map.bench != null ? { x: map.bench, y: floorAt(map.bench) } : null,
    GACHA: map.gacha != null ? { x: map.gacha, y: floorAt(map.gacha) } : null,
    PEOPLE: { nim: npcX('nim'), posy: npcX('posy'), elowen: npcX('elowen'), fawnelle: npcX('fawnelle') },
    HOMES: { yuzu: portal('swh_yuzu')?.x ?? null, celeste: portal('swh_celeste')?.x ?? null },
    // each herb spot's own painted patch: chanterelles round a root's foot by day, duskcaps in the rune ring at night
    CHANTERELLES: nodes.filter((n) => n.kind === 'herb' && !n.night).map((n) => [n.x, n.y]),
    DUSKCAPS: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => [n.x, n.y]),
    floorAt,
  };
  lock(L, nodes);
  return L;
}

// The floors props may stand on: each flat stretch of the terrain, and the boughs (the homes up in the tree).
export function floorsOf(L) {
  return [...L.FLATS.map(([x0, x1, y]) => [x0, x1, y]), ...L.BOUGHS.map((b) => [b.x0, b.x1, b.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the climbs' feet and
// tops, the gathering spots and each other. The painters draw where it says; `L.LOCKS` keeps what it did for the tests.
// (The Moon Tree and the Starchime Tower are held where the map puts them, their ledges built round them, and the two
// sweethearts' houses are held on their doors: the lock only checks those.)
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of [...L.ROPES, ...L.LADDERS]) for (const y of [t, b]) block(x - CLIMB_FOOT, x + CLIMB_FOOT, y, "a climb's end");
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  for (const k of ['STOVE', 'BENCH', 'GACHA']) if (L[k]) block(L[k].x - HALF[k.toLowerCase()], L[k].x + HALF[k.toLowerCase()], L[k].y, `the ${k.toLowerCase()}`);
  if (L.TREE) block(L.TREE.x - HALF.tree, L.TREE.x + HALF.tree, L.TREE.y, 'the Moon Tree');
  if (L.STARCHIME) block(L.STARCHIME.x - HALF.starchime, L.STARCHIME.x + HALF.starchime, L.STARCHIME.y, 'the Starchime Tower');
  for (const [k, x] of Object.entries(L.HOMES)) if (x != null) block(x - 24, x + 24, L.floorAt(x), `${k}'s door`);
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  add('treehome', L.TREEHOME, HALF.treehome);
  add('caphome', L.CAPHOME, HALF.caphome);
  add('nim', L.NIM, HALF.nim);
  add('mage', L.MAGE, HALF.mage);
  add('dial', L.DIAL, HALF.dial);
  add('board', L.BOARD, HALF.board);
  add('crossing', L.CROSSING, HALF.crossing);
  add('lost', L.LOST, HALF.lost);
  // (held on their doors, checked only)
  add('yuzu', L.YUZU, HALF.yuzu);
  add('celeste', L.CELESTE, HALF.celeste);
  const held = new Set(['yuzu', 'celeste']);
  const got = Object.fromEntries(lockAll(props, floors, blocks.filter((b) => !/'s door$/.test(b.why))).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (o, id) => (o && !held.has(id) && got[id] && !got[id].why ? { ...o, x: got[id].x, y: got[id].y } : o);
  for (const [k, id] of [['TREEHOME', 'treehome'], ['CAPHOME', 'caphome'], ['NIM', 'nim'], ['MAGE', 'mage'], ['DIAL', 'dial'], ['BOARD', 'board'], ['CROSSING', 'crossing'], ['LOST', 'lost']]) L[k] = fix(L[k], id);
}
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  const t = (o, more) => o && out.push({ x: o.x, y: o.y, ...more });
  for (const d of L.DOORS) {
    if (d.kind === 'woodsroad') out.push({ x: d.x, y: d.y, name: 'the road back to Mossy Woods', x0: -40 * SIZE.woodsroad, x1: 40 * SIZE.woodsroad, signs: [sized('woodsroad', [0, -104, 96, -66])], life: 'a candle has settled on its signpost for the night and bobs off again; moss glows faintly on the post' });
    if (d.kind === 'rootgate') out.push({ x: d.x, y: d.y, name: 'the root gate to the Twilight Ruins', x0: -56 * SIZE.rootgate, x1: 56 * SIZE.rootgate, signs: [sized('rootgate', [-100, -150, 0, -112])], life: 'its glowcaps breathe light; dusk motes drift out of the arch' });
  }
  t(L.TREE, { name: 'the Moon Tree', x0: -HALF.tree, x1: HALF.tree, tree: true, life: 'its crown sways slow; its leaves glint silver; the loose candles crowd under its boughs and drift; its lanterns swing' });
  t(L.TREEHOME, { name: 'the tree home on the west bough', x0: -HALF.treehome, x1: HALF.treehome, doors: [sized('treehome', [-16, -62, 16, 0])], life: 'candles have settled on its roof like a birthday cake, bobbing; lit window at dusk' });
  t(L.CAPHOME, { name: 'the glowcap home on the east bough', x0: -HALF.caphome, x1: HALF.caphome, doors: [sized('caphome', [-16, -60, 16, 0])], life: 'its cap glows and breathes; spores of light drift off it at night' });
  t(L.NIM, { name: "Nim's Spells", x0: -HALF.nim, x1: HALF.nim, doors: [sized('nim', [-18, -70, 18, 0])], signs: [sized('nim', [-60, -168, 60, -138])], life: 'potions bubble in the window; her candle net sways on its hook; a candle peeks out of the chimney' });
  t(L.YUZU, { name: "Yuzu's house", x0: -HALF.yuzu, x1: HALF.yuzu, doors: [sized('yuzu', [-20, -74, 20, 0])], signs: [sized('yuzu', [-46, -186, 46, -160])], life: 'its paper lanterns sway; its fox-tail windchime swings; lit at dusk' });
  t(L.CELESTE, { name: "Celeste's house", x0: -HALF.celeste, x1: HALF.celeste, doors: [sized('celeste', [-20, -74, 20, 0])], signs: [sized('celeste', [-46, -200, 46, -174])], life: 'the little telescope on its roof turns slowly; a nightcap flag droops; lit at dusk' });
  t(L.MAGE, { name: 'the Mage Tower (Elowen)', x0: -HALF.mage, x1: HALF.mage, doors: [sized('mage', [-22, -84, 22, 0])], signs: [sized('mage', [-70, -136, 70, -108])], life: 'water pours from its spout and rings round its moat basin; its rune window glows' });
  t(L.STARCHIME, { name: 'the Starchime Tower', x0: -HALF.starchime, x1: HALF.starchime, doors: [[-20, -74, 20, 0]], life: 'its crystal chimes hang still (no wind) and twinkle; its crown crystal glows' });
  t(L.DIAL, { name: 'the moon dial', x0: -HALF.dial, x1: HALF.dial, life: 'the moon crystal floats over the rune stone, turning and breathing light' });
  t(L.BOARD, { name: "Posy's party board", x0: -HALF.board, x1: HALF.board, signs: [sized('board', [-40, -150, 40, -122])], life: 'a candle bobs by and reads the notes' });
  t(L.CROSSING, { name: 'the CANDLE CROSSING sign', x0: -HALF.crossing, x1: HALF.crossing, signs: [sized('crossing', [-34, -126, 34, -84])], life: 'it wobbles when a candle bumps it' });
  t(L.LOST, { name: "Nim's lost-and-found board", x0: -HALF.lost, x1: HALF.lost, signs: [sized('lost', [-38, -122, 38, -72])], life: 'its notes flutter as candles drift past' });
  t(L.STOVE, { name: 'the stove', x0: -HALF.stove, x1: HALF.stove, life: 'fire, the kettle rattling, steam' });
  t(L.BENCH, { name: 'the craft bench', x0: -HALF.bench, x1: HALF.bench, life: 'a candle hovers over it as a work light' });
  t(L.GACHA, { name: 'the capsule machine', x0: -HALF.gacha, x1: HALF.gacha, life: 'its capsules tumble in the globe' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: chanterelles in the moss at the west root's foot on Lantern Lane, duskcaps in the
// Rune Garden's rune ring.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const west = L.ROOTS.find((r) => r.y1 < r.y0);
  if (west) out.push({ kind: 'herb', y: west.y0, x0: west.x0 - 90, x1: west.x0 - 10, name: "chanterelles in the moss at the west root's foot" });
  if (L.MAGE && L.CELESTE) out.push({ kind: 'herb', night: true, y: L.GY, x0: L.CELESTE.x + HALF.celeste + 30, x1: (L.GACHA?.x ?? L.WIDTH) - HALF.gacha - 30, name: "the Rune Garden's rune ring" });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the soft night sky, the moon, a few stray candles drifted high', f: 0, life: 'stars twinkle; the moon’s halo breathes; stray candles bob far up' },
  { name: "far blue hills, Mossy Woods' green to the west, the Observatory's dome on its hill to the east", f: 0.05, life: "the Observatory's slit of light; its telescope slowly turning" },
  { name: 'the moonlit wood: tall pale trunks with lanterns hung in their crowns', f: 0.14, life: 'the lanterns sway and glow; mist drifts between the trunks' },
  { name: 'the near hedge of glowing ferns and toadstools right behind the floor', f: 0.3, life: 'the ferns sway; the toadstools breathe light; fireflies of candle-sparks drift' },
];

// The door rules: every door stands on a floor with room either side (map-edge doors need it only inward).
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
