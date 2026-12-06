// Where everything in painted Twilight Ruins stands, read from its map (data/maps.js ruins, and any layout edited in
// Tengu Studio laid over it), like Moonlit Ridge's (render/moonlitridge/layout.js). Nothing here is a position of its
// own: the gatehouse, the rampart, the watchtower, the guard post, the courtyard, the fallen lintel, the temple's ridge
// walk, the east wall and the last tower are the map's platforms (by `art`), and the Moon Temple stands where its ridge
// walk and lintel are; the ladders and ropes are its ropes; the Acolytes' wisp-light is its updraft (rising from their
// great censer at the temple's door); the HALT! sign, the bugler, the sandbags, the Caped Candle, the bunks and the
// sentry board are its `scenery`; the torch, the lanterns, the censer, the barracks lamp and the shrine way's paper
// lantern are its lamps; the gate, the torii and the crypt tunnel are its doors; temple mint and moon lilies grow
// where its herb spots are.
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

// The wall tops in the order they step down east (each painted from its top down to the crypt's ceiling).
export const WALLS = ['gatehouse', 'rampart', 'post', 'eastwall', 'tower'];

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const one = (kind) => sc.find((s) => s.kind === kind) ?? null;
  const plat = (art) => map.platforms.find((p) => p.art === art) ?? null;
  const nodes = map.nodes ?? [];
  const box = (p) => (p ? { x0: p.x, x1: p.x + p.w, top: p.y } : null);
  const lamps = (art) => (map.lamps ?? []).filter((l) => l.art === art).map((l) => ({ x: l.x, y: l.y }));
  const L = {
    GY, WIDTH: map.width, H: map.height,
    // the crypt runs under it all: its vaulted ceiling this far over its floor
    CRYPT: GY - CRYPT_H,
    GATEHOUSE: box(plat('gatehouse')),
    RAMPART: box(plat('rampart')),
    WATCH: box(plat('watchtower')),
    POST: box(plat('post')),
    YARD: box(plat('yard')),
    LINTEL: box(plat('lintel')),
    RIDGE: box(plat('ridge')),
    EASTWALL: box(plat('eastwall')),
    TOWER: box(plat('tower')),
    BEAM: (map.updrafts ?? []).find((u) => u.kind === 'wisplight') ?? null,
    ROPES: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom, Boolean(r.ladder)]),
    HALT: one('halt'),
    BUGLER: one('bugler'),
    SANDBAGS: one('sandbags'),
    CAPE: one('cape'),
    BOARD: one('board'),
    MAILBOX: one('mailbox'),
    BUNKS: sc.filter((s) => s.kind === 'bunk').map((s) => ({ ...s, y: s.y ?? GY })),
    TORCHES: lamps('torch'),
    LANTERNS: lamps('lantern'),
    CENSER_LAMPS: lamps('censer'),
    BARRACKS_LAMPS: lamps('barracks'),
    SHRINE_LAMPS: lamps('shrine'),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    // each herb spot's own painted patch: temple mint, and the moon lilies that open at night
    MINT: nodes.filter((n) => n.kind === 'herb' && !n.night).map((n) => [n.x, n.y]),
    LILIES: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => [n.x, n.y]),
  };
  // the Moon Temple: its middle under the ridge walk, its steps on the courtyard
  L.TEMPLE = L.RIDGE && L.YARD ? { x: (L.RIDGE.x0 + L.RIDGE.x1) / 2, y: L.YARD.top } : null;
  for (const k of WALLS) if (L[k.toUpperCase()]) L[k.toUpperCase()].kind = k;
  lock(L, nodes);
  return L;
}

// The floors props may stand on: the crypt floor, every wall top, the watchtower's lookout, the courtyard, the ridge
// walk (never the fallen lintel: it's balanced on two broken columns).
export function floorsOf(L) {
  return [[0, L.WIDTH, L.GY], ...[L.GATEHOUSE, L.RAMPART, L.WATCH, L.POST, L.YARD, L.RIDGE, L.EASTWALL, L.TOWER].filter(Boolean).map((r) => [r.x0, r.x1, r.top])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the doorways, the ropes' feet and
// tops, the wisp-light, the gathering spots and each other. The painters draw where it says; `L.LOCKS` keeps what it
// did for the tests.
function lock(L, nodes) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} doorway`);
  for (const [x, t, b] of L.ROPES) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a rope's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a rope's top");
  }
  if (L.BEAM) {
    block(L.BEAM.x - L.BEAM.w / 2 - 10, L.BEAM.x + L.BEAM.w / 2 + 10, L.BEAM.bottom, 'the wisp-light');
    if (L.RIDGE) block(L.BEAM.x - L.BEAM.w / 2 - 10, L.BEAM.x + L.BEAM.w / 2 + 10, L.RIDGE.top, 'the wisp-light');
  }
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  const props = [];
  const add = (id, o, half) => o && props.push({ id, x: o.x, half, y: o.y ?? L.GY });
  add('halt', L.HALT, HALF.halt);
  add('bugler', L.BUGLER, HALF.bugler);
  add('sandbags', L.SANDBAGS, HALF.sandbags);
  add('cape', L.CAPE, HALF.cape);
  add('board', L.BOARD, HALF.board);
  add('mailbox', L.MAILBOX, HALF.mailbox);
  L.BUNKS.forEach((b, i) => add(`bunk${i}`, b, HALF.bunk));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const x = (id, fallback) => (got[id] && !got[id].why ? got[id].x : fallback);
  const y = (id, fallback) => got[id]?.y ?? fallback;
  for (const k of ['HALT', 'BUGLER', 'SANDBAGS', 'CAPE', 'BOARD', 'MAILBOX']) {
    const id = k.toLowerCase();
    if (L[k]) L[k] = { ...L[k], x: x(id, L[k].x), y: y(id, L[k].y ?? L.GY) };
  }
  L.BUNKS = L.BUNKS.map((b, i) => ({ ...b, x: x(`bunk${i}`, b.x), y: y(`bunk${i}`, b.y) }));
}
// Each prop's half footprint on its floor (its piece's own width, pieces.js), and the lock's other sizes.
export const HALF = { halt: 50, bugler: 24, sandbags: 34, cape: 22, board: 66, bunk: 62, mailbox: 24 };
// The Moon Temple's sizes round its middle: its steps' half width, its columns (from the middle; the pair under the
// fallen lintel broken off), the door between the middle pair, its roof's eaves over the entablature.
export const TEMPLE = { half: 456, steps: 26, cols: [80, 240, 400], broken: 240, eaves: 470, entab: 44 };
// How deep the crypt is under everything: its ceiling this far over its floor.
const CRYPT_H = 240;
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

// The ground things (on the floors), for the crowding and life checks.
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    if (d.kind === 'gate') out.push({ x: d.x, y: d.y, name: 'the gatehouse gate', x0: -70, x1: 70, signs: [[80, -96, 150, -40]], life: "its torch flickers; Brann's nine tally marks are scratched beside it; its old gate creaks open a crack as you come near" });
    if (d.kind === 'torii') out.push({ x: d.x, y: d.y, name: 'the way to the Fox Shrine Path', x0: -60, x1: 60, signs: [[-130, -120, -20, -84]], life: 'its paper lantern sways; a fox-tail streamer flutters from its crossbeam' });
    if (d.kind === 'tunnel') out.push({ x: d.x, y: d.y, name: 'the crypt tunnel to the Tea Terraces', x0: -64, x1: 50, signs: [[-130, -120, -20, -84]], life: 'warm teahouse light glows down the tunnel; steam curls out of it now and then' });
  }
  if (L.TEMPLE) out.push({ x: L.TEMPLE.x, y: L.TEMPLE.y, name: 'the Moon Temple', x0: -TEMPLE.half, x1: TEMPLE.half, low: true, life: "the Acolytes' great censer smoulders at its door, wisp-light spiralling up from it through the temple to the roof; ivy sways on its columns; the crescent in its pediment glows at night" });
  if (L.HALT) out.push({ x: L.HALT.x, y: L.HALT.y, name: 'the HALT! sign', x0: -HALF.halt, x1: HALF.halt, signs: [[-48, -100, 48, -41]], life: 'it leans a little on its posts, rocking in the breeze' });
  if (L.BUGLER) out.push({ x: L.BUGLER.x, y: L.BUGLER.y, name: 'the bugler on the watchtower', x0: -HALF.bugler, x1: HALF.bugler, life: 'a Pangolin Sentry on lookout, his teacup on the parapet: he blows the evening call on his bugle (the last note always cracks), salutes, polishes his helmet, and nods off (he was NOT asleep)' });
  if (L.SANDBAGS) out.push({ x: L.SANDBAGS.x, y: L.SANDBAGS.y, name: 'the moss sandbags', x0: -HALF.sandbags, x1: HALF.sandbags, low: true, life: 'moss on the bags ripples in the breeze; a little flag stuck in the top flutters' });
  if (L.CAPE) out.push({ x: L.CAPE.x, y: L.CAPE.y, name: 'the Caped Candle', x0: -HALF.cape, x1: HALF.cape, life: "Nim's runaway candle stands on the Temple Roof, its little cape fluttering, its flame breathing, gazing at the sky (until it goes home)" });
  if (L.BOARD) out.push({ x: L.BOARD.x, y: L.BOARD.y, name: 'the sentry board', x0: -HALF.board, x1: HALF.board, signs: [[-62, -118, 62, -54]], life: 'DAYS WITHOUT INCIDENT: 7,300 on the day the game began, and it goes up by one every game day' });
  if (L.MAILBOX) out.push({ x: L.MAILBOX.x, y: L.MAILBOX.y, name: "the sentries' letterbox", x0: -HALF.mailbox, x1: HALF.mailbox, signs: [[-19, -45, 19, -32]], life: "still waiting for a letter (it is in the gargoyles' nest on the temple roof): its little flag perks up hopefully whenever someone walks by, then droops again" });
  for (const b of L.BUNKS) out.push({ x: b.x, y: b.y, name: 'a barracks bunk', x0: -HALF.bunk, x1: HALF.bunk, low: true, life: 'its blanket rises and falls as if someone is still napping under it; a helmet hangs on its post and swings' });
  return out;
}
export const xOf = (t) => t.x;
export const treesOf = () => [];

// Where each kind of spot belongs: temple mint in the cracks of the wall walks and the temple's garden bed; moon lilies
// on the fallen lintel's moss and the ridge walk; a young tree rooted in the rampart; an ore seam in the crypt's walls; old
// banners' fibre on the east wall and the last tower.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  const on = (r, kind, name) => r && out.push({ kind, y: r.top, x0: r.x0 + 30, x1: r.x1 - 30, name });
  on(L.GATEHOUSE, 'herb', "a crack in the gatehouse's wall walk");
  on(L.RAMPART, 'herb', "a crack in the rampart's walk");
  on(L.YARD, 'herb', "the temple's garden bed");
  on(L.LINTEL, 'herb', "the fallen lintel's moss");
  on(L.RIDGE, 'herb', 'the ridge walk');
  on(L.RAMPART, 'wood', 'a young tree rooted in the rampart');
  out.push({ kind: 'ore', y: L.GY, x0: 40, x1: L.WIDTH - 40, name: "a seam in the crypt's walls" });
  on(L.EASTWALL, 'fiber', "the east wall's old banners");
  on(L.TOWER, 'fiber', "the last tower's old banners");
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the dusk sky: lilac to rose, the first stars, the moon rising', f: 0, life: 'the first stars twinkle on one by one as night comes; the moon’s halo breathes; a few birds wheel home' },
  { name: "the far hills: the Moon Tree's crown over Moonleaf Grove to the west, the Tea Terraces' stepped hills, the Fox Shrine's red gate on its hill to the east", f: 0.05, life: "the Moon Tree's candles twinkle far off; steam drifts up off the tea hills; the shrine's lanterns glow" },
  { name: "the old Moon Guard's outer works: broken arches and an aqueduct, far towers with tattered banners", f: 0.13, life: 'the banners ripple; mist drifts through the arches; wisps of light bob far off' },
  { name: "the courtyard's back: the temple precinct's fallen colonnade and cypress trees behind the floors", f: 0.27, life: 'the cypresses sway slow; ivy on the colonnade stirs; dust motes glitter in the dusk light' },
];

// The door rules (as the canyon's): every door stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door on its floor crowds its doorway. tests/twilightruins.test.js
// holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
