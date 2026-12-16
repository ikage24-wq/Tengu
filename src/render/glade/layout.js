// Where everything in painted Whispering Glade stands, read from its map (data/maps.js glade, and any layout edited in
// Tengu Studio laid over it), like Mossy Woods' (render/slowmoss/layout.js). Nothing here is a position of its own: the
// seat rows, the stalls, the orchestra pit and the stage are the map's terrain; the stage tree, the box office, the
// billboard, the tissue boxes and the lawn's flowers are its `scenery`; the dress circle, the curtain catwalk, the royal
// box and the billboard's top are its platforms (by `art`); the bell-pull, the curtain cords, the sandbag rope and the
// billboard's ladder are its ropes; the fog machine is its updraft; the footlights and the lantern are its lamps; the
// arch and the backstage door are its doors; the pit's water is its water.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering and fishing spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { rng } from '../sproutvillage/ground.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.updrafts]);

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
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => [p.x, p.x + p.w, p.y]);
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const pit = (map.water ?? []).find((w) => w.kind === 'pond');
  const nodes = map.nodes ?? [];
  // the flat stretches of the terrain, west to east: [x0, x1, y]
  const flats = [];
  for (let i = 1; i < T.length; i++) if (T[i][1] === T[i - 1][1] && T[i][0] > T[i - 1][0]) flats.push([T[i - 1][0], T[i][0], T[i][1]]);
  const pitX = pit ? (pit.x1 + pit.x2) / 2 : map.width / 2;
  // the seats: every raised stretch west of the pit (the first, the highest, is the back row); the stage: the raised
  // stretch east of it; the stalls and the lawn: the floor either side
  const seats = flats.filter(([a, b, y]) => y < GY && b <= pitX);
  const stage = flats.find(([a, b, y]) => y < GY && a >= pitX) ?? null;
  const floors = flats.filter(([, , y]) => y === GY);
  const tree = one('stagetree');
  const L = {
    GY, WIDTH: map.width, H: map.height,
    TERRAIN: T,
    SEATS: seats,
    STAGE: stage,
    STALLS: floors.filter(([, b]) => b <= pitX),
    LAWN: floors.filter(([a]) => a >= pitX && (!stage || a >= stage[1])),
    PIT: pit ? { x1: pit.x1, x2: pit.x2, water: pit.y, bed: Math.max(...T.filter(([x]) => x > pit.x1 && x < pit.x2).map(([, y]) => y), GY) } : null,
    TREE: tree ? { x: tree.x, top: tree.top ?? (stage ? stage[2] - 320 : GY - 400) } : null,
    BALCONY: plat('balcony')[0] ?? null,
    RAIL: plat('rail')[0] ?? null,
    BOX: plat('box')[0] ?? null,
    BOARDTOP: plat('billboard')[0] ?? null,
    CORDS: (map.ropes ?? []).filter((r) => !r.ladder).map((r) => [r.x, r.top, r.bottom]),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => [r.x, r.top, r.bottom]),
    FOG: (map.updrafts ?? []).filter((u) => u.kind === 'fog').map((u) => ({ x: u.x, w: u.w, top: u.top, bottom: u.bottom })),
    BOXOFFICE: one('boxoffice'),
    BILLBOARD: one('billboard'),
    TISSUES: of('tissues').map((s) => s.x),
    FLOWERS: of('flowers').map((s) => s.x),
    FOOTLIGHTS: (map.lamps ?? []).filter((l) => l.art === 'footlight').map((l) => ({ x: l.x, y: l.y })),
    LANTERNS: (map.lamps ?? []).filter((l) => l.art === 'lantern').map((l) => ({ x: l.x, y: l.y })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    // each gathering spot's own painted place, where the spot is
    BERRIES: nodes.filter((n) => n.kind === 'fruit').map((n) => [n.x, n.y]),
    SILK: nodes.filter((n) => n.kind === 'fiber').map((n) => [n.x, n.y]),
    HIVES: nodes.filter((n) => n.kind === 'honey').map((n) => [n.x, n.y]),
    BELLS: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => [n.x, n.y]),
  };
  lock(L, nodes, SPOTS[map.id] ?? []);
  return L;
}

// The auto lock (render/lock.js; the player 2026-12-06: "Need to build a merge and auto lock and a lot a lot of
// placement fixes so it doesnt happen again"): every prop stands wholly on its floor, clear of the doorways, the climbs'
// feet, the dress circle's posts, the billboard's legs, the stage tree's roots, the stage's toes, the pit's bank and
// the gathering spots, and of each other. The painters draw where it says; `L.LOCKS` keeps what it did for the tests.
// The stage's toes first: each foot reaches out over its floor at most STAGE_TOE, never over the pit's bank stones.
function lock(L, nodes, fishing = []) {
  const S = L.STAGE;
  L.TOES = S ? [Math.max(STAGE_TOE_MIN, Math.min(STAGE_TOE, S[0] - (L.PIT && L.PIT.x2 < S[0] ? L.PIT.x2 + PIT_BANK + LOCK_ROOM : -Infinity))), STAGE_TOE] : [0, 0];
  const floors = [...L.SEATS, ...(S ? [S] : []), ...L.STALLS, ...L.LAWN];
  const ground = (x) => {
    let best = null;
    for (const f of floors) if (x >= f[0] && x <= f[1] && (!best || f[2] > best[2])) best = f;
    return best ? best[2] : L.GY;
  };
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, , b] of [...L.CORDS, ...L.LADDERS]) block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a climb's foot");
  if (L.BALCONY) for (const x of [L.BALCONY[0] + POST_IN, L.BALCONY[1] - POST_IN]) block(x - POST_FOOT, x + POST_FOOT, ground(x), "the dress circle's post");
  if (L.BILLBOARD) for (const dx of [-BOARD_LEGS, BOARD_LEGS]) block(L.BILLBOARD.x + dx - POST_FOOT, L.BILLBOARD.x + dx + POST_FOOT, ground(L.BILLBOARD.x + dx), "the billboard's leg");
  if (L.TREE && S) block(L.TREE.x - ROOT_REACH, L.TREE.x + ROOT_REACH, S[2], "the stage tree's roots");
  if (S) {
    block(S[0] - L.TOES[0], S[0], ground(S[0] - 1), "the stage's west toe");
    block(S[1], S[1] + L.TOES[1], ground(S[1] + 1), "the stage's east toe");
  }
  if (L.PIT) {
    block(L.PIT.x1 - PIT_BANK, L.PIT.x1, L.GY, "the pit's bank");
    block(L.PIT.x2, L.PIT.x2 + PIT_BANK, L.GY, "the pit's bank");
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  // a fishing spot: where you stand, and its little sign behind you (render/fishing.js: 18 px back, 24 wide)
  for (const s of fishing) block(Math.min(s.x, s.x - s.face * 18) - FISH_SIGN, Math.max(s.x, s.x - s.face * 18) + FISH_SIGN, s.y, 'a fishing spot and its sign');
  // the props, most important first (the fog machine and the lamps are the map's own data: the tests hold them where the
  // lock would leave them, so the mist and the lights stay true)
  const props = [];
  if (L.BOXOFFICE) props.push({ id: 'boxoffice', x: L.BOXOFFICE.x, half: HALF.boxoffice });
  for (const [i, f] of L.FOG.entries()) props.push({ id: `fog${i}`, x: f.x + FOG_MID, half: HALF.fog, y: f.bottom });
  for (const [i, f] of L.FOOTLIGHTS.entries()) props.push({ id: `foot${i}`, x: f.x, half: HALF.footlight });
  for (const [i, l] of L.LANTERNS.entries()) props.push({ id: `lantern${i}`, x: l.x - LANTERN_MID, half: HALF.lantern });
  for (const [i, x] of L.TISSUES.entries()) props.push({ id: `tissues${i}`, x, half: HALF.tissues });
  for (const [i, x] of L.FLOWERS.entries()) props.push({ id: `flowers${i}`, x, half: HALF.flowers });
  // the flower chairs along each seat row (a seeded spacing; one that won't fit near its place is left out)
  const r = rng(61);
  const want = [];
  for (const [a, b, y] of L.SEATS) for (let x = a + 34; x < b - 22; x += 56 + r() * 16) want.push({ x: Math.round(x), y });
  for (const [i, c] of want.entries()) props.push({ id: `chair${i}`, x: c.x, half: HALF.chair, pad: CHAIR_GAP, y: c.y, most: CHAIR_SLIDE });
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  if (L.BOXOFFICE) L.BOXOFFICE = { ...L.BOXOFFICE, x: x('boxoffice', L.BOXOFFICE.x) };
  L.FOG = L.FOG.map((f, i) => ({ ...f, x: x(`fog${i}`, f.x + FOG_MID) - FOG_MID }));
  L.FOOTLIGHTS = L.FOOTLIGHTS.map((f, i) => ({ ...f, x: x(`foot${i}`, f.x) }));
  L.LANTERNS = L.LANTERNS.map((l, i) => ({ ...l, x: x(`lantern${i}`, l.x - LANTERN_MID) + LANTERN_MID }));
  L.TISSUES = L.TISSUES.map((t, i) => x(`tissues${i}`, t));
  L.FLOWERS = L.FLOWERS.map((t, i) => x(`flowers${i}`, t));
  L.CHAIRS = want.flatMap((c, i) => (got[`chair${i}`] && !got[`chair${i}`].why ? [{ x: got[`chair${i}`].x, y: c.y, seed: c.x }] : []));
}
// Each prop's half footprint on its floor (its piece's own width, pieces.js), and the lock's other sizes.
export const HALF = { boxoffice: 56, fog: 28, footlight: 10, lantern: 19, tissues: 14, flowers: 44, chair: 22 };
const LOCK_ROOM = 6;
const CLIMB_FOOT = 16;
const POST_FOOT = 14;
const SPOT_HALF = 36;
const FISH_SIGN = 14;
const CHAIR_SLIDE = 30;
// (the chairs of a row stand close, like seats: a hair apart)
const CHAIR_GAP = 4;
// the fog machine's body is centred this far east of its nozzle (the mist's x); the lantern (its post 20 px west of its
// lamp, the bell hanging under the lamp) is centred this far west of its lamp
const FOG_MID = 2;
const LANTERN_MID = 9;
// the stage's feet: how far a toe reaches out over the floor at most and at least, and how far the pit's bank stones
// reach from the water's edge onto the floor (pieces.js pitPiece)
export const STAGE_TOE = 56;
export const STAGE_TOE_MIN = 12;
export const PIT_BANK = 26;
// the stage tree's roots reach this far either side of its middle on the stage (pieces.js trunkPiece)
export const ROOT_REACH = 96;
// the dress circle's posts stand this far in from its ends; the billboard's legs this far either side of its middle
export const POST_IN = 60;
export const BOARD_LEGS = 90;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  const on = (x) => {
    for (const [a, b, y] of [...L.SEATS, ...(L.STAGE ? [L.STAGE] : []), ...L.STALLS, ...L.LAWN]) if (x >= a && x <= b) return y;
    return L.GY;
  };
  for (const d of L.DOORS) {
    if (d.kind === 'arch') out.push({ x: d.x, y: d.y, name: 'the leafy arch to Mossy Woods', x0: -44, x1: 44, life: 'its hanging leaves sway; its bluebells brighten as you come' });
    // (the backstage door in the stage tree's roots is part of the tree: counted with it, below)
    if (d.kind === 'backstage' && !(L.TREE && Math.abs(d.x - L.TREE.x) < TREE_TRUNK)) out.push({ x: d.x, y: d.y, name: "the backstage door to Sylvana's Bower", x0: -40, x1: 40, life: 'a warm light breathes behind it' });
  }
  if (L.TREE) out.push({ x: L.TREE.x, y: on(L.TREE.x), name: "the stage tree (the backstage door in its roots)", x0: -90, x1: 90, tree: true, life: 'its hanging leaves sway in fingers; it sighs now and then, the whole crown drooping and lifting; a warm light breathes behind its door' });
  if (L.BOXOFFICE) out.push({ x: L.BOXOFFICE.x, y: on(L.BOXOFFICE.x), name: 'the box office', x0: -48, x1: 48, signs: [[-34, -96, 34, -54]], life: 'its SOLD OUT card swings on its strings; a tissue pokes out of the window and waves' });
  if (L.BILLBOARD) out.push({ x: L.BILLBOARD.x, y: on(L.BILLBOARD.x), name: 'the billboard', x0: -150, x1: 150, signs: [[-140, -220, 140, -70]], life: 'a corner of the poster lifts and settles in the breeze; its bulbs twinkle round the edge' });
  for (const x of L.TISSUES) out.push({ x, y: on(x), name: 'a box of tissues', x0: -12, x1: 12, low: true, life: 'the tissue sticking out of it flutters' });
  for (const x of L.FLOWERS) out.push({ x, y: on(x), name: 'a clump of glade flowers', x0: -30, x1: 30, low: true, life: 'their heads droop and bob (and lift and sway once the glade sings)' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: whisperberries on a bush on a seat row or the dress circle, silk-grass in the dress
// circle's planter, ore at the mining rock on the lawn or the stalls, honey at the hive hung under the catwalk, the
// moonbell in its pot in the royal box, fish from the pit's bank.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const [a, b, y] of L.SEATS) out.push({ kind: 'fruit', y, x0: a + 30, x1: b - 30, name: 'a whisperberry bush on a seat row' });
  if (L.BALCONY) {
    const [a, b, y] = L.BALCONY;
    out.push({ kind: 'fruit', y, x0: a + 30, x1: b - 30, name: 'a whisperberry bush in the dress circle' });
    out.push({ kind: 'fiber', y, x0: a + 30, x1: b - 30, name: "silk-grass in the dress circle's planter" });
  }
  for (const [a, b, y] of [...L.LAWN, ...L.STALLS]) out.push({ kind: 'ore', y, x0: a + 40, x1: b - 40, name: 'the mining rock' });
  if (L.RAIL) out.push({ kind: 'honey', y: L.RAIL[2], x0: L.RAIL[0] + 30, x1: L.RAIL[1] - 30, name: 'the hive under the catwalk' });
  if (L.BOX) out.push({ kind: 'herb', y: L.BOX[2], x0: L.BOX[0] + 30, x1: L.BOX[1] - 30, name: 'the moonbell in its pot in the royal box' });
  if (L.PIT) for (const [a, b, y] of L.STALLS) if (b >= L.PIT.x1 - 40) out.push({ kind: 'fish', y, x0: Math.max(a, L.PIT.x1 - 120), x1: b, name: "the pit's bank" });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the soft blue sky', f: 0, life: 'sunbeams shimmering; petals drifting across' },
  { name: "far misty willows, the woods' greener crowns to the west, the bower's enormous white-flowered tree to the east", f: 0.06, life: "the bower tree's blossoms drifting off it" },
  { name: 'middle willows', f: 0.14, life: 'their hanging leaves swaying' },
  { name: 'near willows and the glade hedge', f: 0.26, life: 'hanging leaves swaying; fireflies at night' },
  { name: 'tall bluebells and grass right behind the floors', f: 0.42, life: 'nodding bluebells; a tear-drop of dew sliding off a petal' },
];

// The door rules (as the woods'): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door crowds its doorway. tests/glade.test.js holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
// the stage tree's trunk half width at the stage (the backstage door is in its roots)
export const TREE_TRUNK = 74;
