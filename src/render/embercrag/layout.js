// Where everything in painted Ember Crag stands, read from its map (data/maps.js crag, and any layout edited in Tengu
// Studio laid over it), like Windy Canyon's (render/windycanyon/layout.js). Nothing here is a position of its own: the
// street and the Arena Plateau are the map's terrain; the dummies, the weapon rack, the Warrior Hall, Rowan's house, the
// arena, the sword, the hearth, Posy's board, the homes, Tora's Forge and the Great Forge are its `scenery`; the Hall's
// roof, the sword's rock and crossguard, the forge's terrace and chimney top are its platforms (by `art`); the ladders
// are its ropes; the lights are its lamps; the two roads are its doors; the stove, bench and capsule machine are the
// map's own places.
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

// Each thing's half footprint (its piece's own width, pieces.js) and how tall it stands (for the roof ledge).
export const HALF = { dummy: 24, rack: 40, hall: 150, rowan: 104, arena: 300, hearth: 60, board: 46, house: 86, tora: 106, forge: 200, stove: 28, bench: 50, gacha: 30 };
// The Hall's flat roof stands this far over the street (its ledge, the map's `roof` platform).
export const HALL_H = 240;
// The forge's dome rises this high; the chimney's top (its lookout) and the roof terrace are the map's platforms.
export const DOME_H = 330;

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y }));
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  // the flat stretches of the terrain (the street and the plateau): [x0, x1, y]
  const flats = [];
  for (let i = 1; i < T.length; i++) if (T[i][1] === T[i - 1][1] && T[i][0] > T[i - 1][0]) flats.push([T[i - 1][0], T[i][0], T[i][1]]);
  const plateau = flats.filter(([, , y]) => y < GY).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0] ?? null;
  // the floor under x (the terrain's height there)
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
  const put = (s) => (s ? { ...s, y: s.y ?? floorAt(s.x) } : null);
  const L = {
    GY, WIDTH: map.width, H: map.height, TERRAIN: T, FLATS: flats,
    PLATEAU: plateau ? { x0: plateau[0], x1: plateau[1], y: plateau[2] } : null,
    // the ramps up and down the plateau's step (where the terrain slopes)
    RAMPS: T.slice(1).map((p, i) => [T[i], p]).filter(([a, b]) => a[1] !== b[1]).map(([a, b]) => ({ x0: a[0], x1: b[0], y0: a[1], y1: b[1] })),
    DUMMIES: of('dummy').map(put),
    RACK: put(one('rack')),
    HALL: put(one('hall')),
    ROWAN: put(one('rowan')),
    ARENA: put(one('arena')),
    SWORD: put(one('sword')),
    HEARTH: put(one('hearth')),
    BOARD: put(one('board')),
    HOUSES: of('house').map(put),
    TORA: put(one('tora')),
    FORGE: put(one('forge')),
    ROOF: plat('roof')[0] ?? null,
    ROCK: plat('rock')[0] ?? null,
    GUARD: plat('guard')[0] ?? null,
    TERRACE: plat('terrace')[0] ?? null,
    CHIMNEY: plat('chimney')[0] ?? null,
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    STOVE: map.stove != null ? { x: map.stove, y: floorAt(map.stove) } : null,
    BENCH: map.bench != null ? { x: map.bench, y: floorAt(map.bench) } : null,
    GACHA: map.gacha != null ? { x: map.gacha, y: floorAt(map.gacha) } : null,
    PEOPLE: { brann: npcX('brann'), posy: npcX('posy'), tora: npcX('tora') },
    HOME: portal('swh_rowan')?.x ?? null,
    floorAt,
  };
  lock(L);
  return L;
}

// The floors props may stand on: the street and the plateau (each flat stretch of the terrain).
export function floorsOf(L) {
  return L.FLATS.map(([x0, x1, y]) => [x0, x1, y]);
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ladders' feet and
// each other. The painters draw where it says; `L.LOCKS` keeps what it did for the tests. (The sword stands on its own
// rock, the map's `rock` ledge; the hearth stands in front of that rock: those two and the working pieces are held where
// the map puts them, checked by the tests, not moved.)
function lock(L) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.LADDERS) {
    for (const y of [t, b]) block(x - CLIMB_FOOT, x + CLIMB_FOOT, y, "a ladder's end");
  }
  if (L.HOME != null) block(L.HOME - 20, L.HOME + 20, L.floorAt(L.HOME), "Rowan's door");
  for (const k of ['STOVE', 'BENCH', 'GACHA']) if (L[k]) block(L[k].x - HALF[k.toLowerCase()], L[k].x + HALF[k.toLowerCase()], L[k].y, `the ${k.toLowerCase()}`);
  if (L.HEARTH) block(L.HEARTH.x - HALF.hearth, L.HEARTH.x + HALF.hearth, L.HEARTH.y, 'the hearth');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y });
  L.DUMMIES.forEach((d, i) => add(`dummy${i}`, d, HALF.dummy));
  add('rack', L.RACK, HALF.rack);
  add('hall', L.HALL, HALF.hall);
  add('arena', L.ARENA, HALF.arena);
  add('board', L.BOARD, HALF.board);
  L.HOUSES.forEach((h, i) => add(`house${i}`, h, HALF.house));
  add('tora', L.TORA, HALF.tora);
  add('forge', L.FORGE, HALF.forge);
  // (Rowan's house is held on its door, the map's swh_rowan portal: the lock only checks it)
  add('rowan', L.ROWAN, HALF.rowan);
  const got = Object.fromEntries(lockAll(props, floors, blocks.filter((b) => !(L.ROWAN && b.why === "Rowan's door"))).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (o, id) => (o && got[id] && !got[id].why ? { ...o, x: got[id].x, y: got[id].y } : o);
  L.DUMMIES = L.DUMMIES.map((d, i) => fix(d, `dummy${i}`));
  L.HOUSES = L.HOUSES.map((h, i) => fix(h, `house${i}`));
  for (const k of ['RACK', 'HALL', 'ARENA', 'BOARD', 'TORA', 'FORGE']) L[k] = fix(L[k], k.toLowerCase());
}
const CLIMB_FOOT = 16;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  const t = (o, more) => o && out.push({ x: o.x, y: o.y, ...more });
  for (const d of L.DOORS) {
    if (d.kind === 'canyonroad') out.push({ x: d.x, y: d.y, name: 'the road down to Windy Canyon', x0: -40, x1: 40, signs: [[0, -100, 90, -60]], life: 'its sign creaks on its post; the canyon\'s haze shimmers down the road' });
    if (d.kind === 'ridgeroad') out.push({ x: d.x, y: d.y, name: 'the road to Moonlit Ridge', x0: -40, x1: 40, signs: [[-90, -100, 0, -60]], life: 'its lantern sways on its hook and glows violet at dusk; motes of moonlight drift up the road at night' });
  }
  L.DUMMIES.forEach((d) => t(d, { name: 'a training dummy', x0: -HALF.dummy, x1: HALF.dummy, life: 'it wobbles on its post when anyone walks by, and rocks back' }));
  t(L.RACK, { name: 'the weapon rack', x0: -HALF.rack, x1: HALF.rack, low: true, life: 'sun glints run up the steel blades and wink off the spear' });
  t(L.HALL, { name: 'the Warrior Hall (Brann)', x0: -HALF.hall, x1: HALF.hall, doors: [[-24, -82, 24, 0]], signs: [[-96, -154, 96, -126]], life: 'its banners breathe; the lantern by the door flickers at dusk; the empty hook over the door (Hearthguard hangs there once Brann has it back)' });
  t(L.ROWAN, { name: "Rowan's house", x0: -HALF.rowan, x1: HALF.rowan, doors: [[-26, -100, 26, 0]], signs: [[-50, -160, 50, -130]], life: 'the big knight\'s washing sways on the line; lit windows at dusk' });
  t(L.ARENA, { name: 'the sparring arena', x0: -HALF.arena, x1: HALF.arena, life: 'its pennants hang limp and twitch now and then (they fly once the wind is back); the braziers flicker' });
  t(L.HEARTH, { name: 'the emberhearth', x0: -HALF.hearth, x1: HALF.hearth, life: 'its fire dances; embers rise and wink out; the air over it shimmers' });
  t(L.BOARD, { name: "Posy's party board", x0: -HALF.board, x1: HALF.board, signs: [[-40, -150, 40, -122]], life: 'two loose notes lift and flutter now and then' });
  L.HOUSES.forEach((h) => t(h, { name: 'an adobe home', x0: -HALF.house, x1: HALF.house, doors: [[-20, -76, 20, 0]], life: 'a thin thread of chimney smoke; lit windows at dusk' }));
  t(L.TORA, { name: "Tora's Forge", x0: -HALF.tora, x1: HALF.tora, doors: [[8, -80, 56, 0]], signs: [[-60, -140, 92, -112]], life: 'the forge fire dances on its hearth; sparks hop off the anvil out front' });
  t(L.FORGE, { name: 'the Great Forge', x0: -HALF.forge, x1: HALF.forge + 150, life: 'its fire breathes low and its giant bellows hang slack, twitching (no wind); lit by the Geode Cores it burns high and gold; with the wind back the bellows heave and the fire roars' });
  t(L.STOVE, { name: 'the stove', x0: -HALF.stove, x1: HALF.stove, life: 'fire, the lid rattling, steam' });
  t(L.BENCH, { name: 'the craft bench', x0: -HALF.bench, x1: HALF.bench, life: 'its little anvil glints; a hammer rests' });
  t(L.GACHA, { name: 'the capsule machine', x0: -HALF.gacha, x1: HALF.gacha, life: 'its capsules tumble in the globe' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: the town's one copper seam in the open ground of the Training Yard, where the canyon
// road comes up (between the road's door and the first dummy).
export function sourcesOf(map) {
  const L = layoutOf(map);
  const road = L.DOORS.find((d) => d.kind === 'canyonroad');
  const first = Math.min(...L.DUMMIES.map((d) => d.x - HALF.dummy));
  return [{ kind: 'ore', y: L.GY, x0: (road?.x ?? 0) + DOOR_ROOM + 40, x1: first - 30, name: 'a copper seam in the Training Yard' }];
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the warm sky, its clouds sitting still (no wind)', f: 0, life: 'the sun shimmering; a hawk circling; with the wind back the clouds drift' },
  { name: "far red crags, Windy Canyon's mesas and windmill to the west, Moonlit Ridge's blue hills to the east", f: 0.05, life: "the canyon windmill's sails turning slowly; the ridge's moon glowing at dusk" },
  { name: 'middle buttes and the crag town\'s upper terraces', f: 0.14, life: 'heat shimmer over them; forge smoke rising straight up from a far chimney' },
  { name: 'the crag wall right behind the street, dry grass along its foot', f: 0.3, life: 'dust motes drifting; a tumbleweed rocking; lit windows dug into the wall at dusk' },
];

// The door rules: every door stands on a floor with room either side (map-edge doors need it only inward).
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
