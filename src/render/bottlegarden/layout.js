// Where everything in the painted Sky Garden stands, read from its map (data/maps.js sky, and any layout edited in
// Tengu Studio laid over it), like Frozen Peak's (render/frozenpeak/layout.js). Nothing here is a position of its own:
// the cloud floor and its fishing gap are the map's terrain and water; the bottle and its cork, label, round trees, rain
// cloud, note, windsock, watch box and signs are its `scenery`; the glass top (and the cloud caught on the shoulder) is
// its `top` platform, the garden's floors its `soil`, `hill`, `moss` and `bank` platforms (the bank runs on out through
// the neck), the cloud steps its `step`s, the Starlit Terrace its `terrace`, the fishing dock its `dock`; the cork's
// string and the vines are its ropes; the skyward wind its updraft; the ways out its portals; the lamps its lamps.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
import { lockAll } from '../lock.js';
import { SPOTS } from '../../data/fishing.js';

const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes, map.updrafts, map.walls]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

// The ground's height at x (the cloud floor, the fishing gap sunk in it, the step up to Frozen Peak's door).
export function groundY(L, x) {
  const T = L.TERRAIN;
  if (x <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) {
    const [x1, y1] = T[i];
    if (x <= x1) {
      const [x0, y0] = T[i - 1];
      return x1 === x0 ? Math.min(y0, y1) : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return T[T.length - 1][1];
}

// The sizes the layout plans round. The glass: how thick, how round the base's corners. The soil under the garden's
// floor (how far its turf runs down before the dark earth). The pond sunk in the soil floor: its back rim, the water you
// wade in, its front lip. A cloud's puffy underside: how deep. The props' half widths (a tree's: its trunk's flare).
export const GLASS = { t: 12, round: 26 };
export const SOIL = { turf: 12 };
export const POND = { back: -12, surf: -7, lip: 3 };
export const PUFF = { deep: 34 };
export const HALF = { tree: 22, note: 20, sock: 14, box: 34, sign: 26, door: 40 };
// (a mossy ledge is a tree's bough when the tree's trunk stands within BOUGH_AT of its west end; a driftwood root's foot
// stands DRIFT.foot in from its limb's east end, DRIFT.half either side)
export const BOUGH_AT = 30;
export const DRIFT = { foot: 20, half: 36 };
const CLIMB_FOOT = 16;
const SPOT_HALF = 36;

function build(map) {
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s }));
  const one = (kind) => all(kind)[0] ?? null;
  const nodes = map.nodes ?? [];
  const T = map.terrain ?? [[0, GY], [map.width, GY]];
  const plat = (art) => map.platforms.filter((p) => p.art === art);
  const span = (p) => ({ x0: p.x, x1: p.x + p.w, y: p.y });
  const w = (map.water ?? []).find((q) => q.kind === 'cloud') ?? null;
  const top = plat('top')[0];
  const soil = plat('soil')[0];
  const bank = plat('bank')[0];
  const B = one('bottle');
  const L = {
    GY, WIDTH: map.width, H: map.height ?? GY + 100,
    TERRAIN: T,
    // (the cloud floor's highest point: the step up to Frozen Peak's arch)
    TOPG: Math.min(...T.map((q) => q[1])),
    FLATS: [],
    // the fishing gap in the cloud floor: the open sky showing through (x0..x1, its surface y)
    GAP: w ? { x0: w.x1, x1: w.x2, y: w.y } : null,
    BOB: (SPOTS[map.id] ?? []).map((f) => ({ x: f.bx, y: f.by }))[0] ?? null,
    DOCK: plat('dock').map(span)[0] ?? null,
    // the bottle: its base x0 (its corners rounded), where its shoulder starts (`body`), its mouth x1; its top and
    // bottom; its neck's top and bottom
    BOTTLE: B ? { x0: B.x0, body: B.body, x1: B.x1, top: B.top, bottom: B.bottom, n0: B.neck[0], n1: B.neck[1], mid: (B.top + B.bottom) / 2 } : null,
    CORK: one('cork'),
    LABEL: one('label'),
    // the glass top you walk on, and the cloud caught on the shoulder carrying it on over the neck (c0..c1)
    TOP: top ? { ...span(top), c0: top.cloud?.[0] ?? top.x + top.w, c1: top.cloud?.[1] ?? top.x + top.w } : null,
    // the garden's soil floor and the pond sunk in it (p0..p1)
    SOIL: soil ? { ...span(soil), p0: soil.pond[0], p1: soil.pond[1] } : null,
    HILLS: plat('hill').map(span),
    MOSS: plat('moss').map(span),
    // the soil bank heaped against the shoulder, running on out through the neck as its glass floor (from `neck`)
    BANK: bank ? { ...span(bank), neck: bank.neck } : null,
    STEPS: plat('step').map((p) => ({ ...span(p), drift: p.drift ?? null })),
    TERRACE: plat('terrace').map(span)[0] ?? null,
    STRING: (map.ropes ?? []).filter((r) => r.string).map((r) => [r.x, r.top, r.bottom])[0] ?? null,
    VINES: (map.ropes ?? []).filter((r) => r.vine).map((r) => [r.x, r.top, r.bottom]),
    // the skyward gusts: by the base up onto the glass top; by the mouth up to the cloud steps
    LIFTS: map.updrafts ?? [],
    WALLS: map.walls ?? [],
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    TREES: all('tree'),
    RAIN: one('raincloud'),
    NOTE: one('note'),
    SOCK: one('windsock'),
    BOX: one('watchbox'),
    SIGNS: all('sign'),
    LAMPS: (map.lamps ?? []).map((l) => ({ x: l.x, y: l.y, art: l.art })),
  };
  for (let i = 1; i < T.length; i++) {
    const [x0, y0] = T[i - 1];
    const [x1, y1] = T[i];
    if (x1 !== x0 && y0 === y1) L.FLATS.push([x0, x1, y0]);
  }
  if (!L.BOTTLE) return L;
  // the glass's inside: its base wall, its belly, its ceiling, the neck's floor and roof
  const t = GLASS.t;
  L.IN = { x0: L.BOTTLE.x0 + t, top: L.BOTTLE.top + t, bottom: L.BOTTLE.bottom - t, n0: L.BOTTLE.n0 + t, n1: L.BOTTLE.n1 - t };
  L.TOPY = Math.min(...floorsUp(L).map((f) => f.y), GY);
  const onFloorY = (o) => o && (o.y = o.y ?? groundY(L, o.x));
  for (const o of [...L.TREES, L.NOTE, L.SOCK, L.BOX, ...L.SIGNS]) onFloorY(o);
  // the mossy ledges: one starting at a round tree's trunk is that tree's own great mossy bough; any other is a long
  // limb of terrarium driftwood whose root stands on the floor under its east end
  L.BOUGHS = [];
  L.DRIFTS = [];
  for (const m of L.MOSS) {
    const t = L.TREES.find((q) => Math.abs(q.x - m.x0) < BOUGH_AT && q.y > m.y);
    if (t) L.BOUGHS.push({ ...m, tree: t });
    else {
      const x = m.x1 - DRIFT.foot;
      L.DRIFTS.push({ ...m, foot: { x, y: floorBelow(L, x, m.y + 1) } });
    }
  }
  lock(L, nodes, map);
  for (const b of L.BOUGHS) b.tree = L.TREES.find((q) => q.y === b.tree.y && Math.abs(q.x - b.tree.x) < BOUGH_AT) ?? b.tree;
  return L;
}

// Every floor you stand on above the ground, top surfaces only (the drifting step where it starts).
export function floorsUp(L) {
  return [...(L.TOP ? [L.TOP] : []), ...(L.SOIL ? [L.SOIL] : []), ...L.HILLS, ...L.MOSS, ...(L.BANK ? [L.BANK] : []), ...L.STEPS, ...(L.TERRACE ? [L.TERRACE] : []), ...(L.DOCK ? [L.DOCK] : [])];
}

// The floor right under (x, y), at or below it.
export function floorBelow(L, x, y) {
  let best = groundY(L, x);
  for (const f of floorsUp(L)) if (x >= f.x0 && x <= f.x1 && f.y >= y && f.y < best) best = f.y;
  return best;
}

// Whether (x, y) is inside the bottle's glass (its body or its neck).
export function inBottle(L, x, y) {
  const B = L.BOTTLE;
  if (!B) return false;
  if (x > B.x0 && x < B.body && y > B.top && y < B.bottom) return true;
  if (x >= B.body && x < B.x1) {
    const [top, bot] = shoulderAt(L, x);
    return y > top && y < bot;
  }
  return false;
}
// The glass's outer top and bottom at x past where the shoulder starts: a smooth curve from the body down (and up) to
// the neck, then the neck's straight run to the mouth.
export const NECK_AT = (B) => B.body + (B.x1 - B.body) * 0.55;
export function shoulderAt(L, x) {
  const B = L.BOTTLE;
  const n = NECK_AT(B);
  if (x >= n) return [B.n0, B.n1];
  const u = Math.max(0, Math.min(1, (x - B.body) / (n - B.body)));
  const e = u * u * (3 - 2 * u);
  return [B.top + (B.n0 - B.top) * e, B.bottom + (B.n1 - B.bottom) * e];
}

// The floors props may stand on: the dry cloud floor (never the fishing gap), and every floor above it (the soil floor
// off its pond).
export function floorsOf(L) {
  const dry = L.FLATS.filter(([a, b]) => !(L.GAP && a >= L.GAP.x0 - 2 && b <= L.GAP.x1 + 2));
  return [...dry, ...floorsUp(L).filter((f) => f !== L.DOCK).map((f) => [f.x0, f.x1, f.y])];
}

// The auto lock (render/lock.js): every prop stands wholly on its floor, clear of the ways out, the climbs' feet and
// tops, the skyward wind's foot, the gathering spots, the fishing spot, the pond and each other. The painters draw
// where it says; `L.LOCKS` keeps what it did for the tests.
function lock(L, nodes, map) {
  const floors = floorsOf(L);
  const blocks = [];
  const block = (x0, x1, y, why) => blocks.push({ x0, x1, y, why });
  for (const d of L.DOORS) block(d.x - DOOR_CLEAR, d.x + DOOR_CLEAR, d.y, `the ${d.id} way out`);
  for (const [x, t, b] of [...(L.STRING ? [L.STRING] : []), ...L.VINES]) {
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, b, "a climb's foot");
    block(x - CLIMB_FOOT, x + CLIMB_FOOT, t, "a climb's top");
  }
  for (const u of L.LIFTS) block(u.x - u.w / 2 - 10, u.x + u.w / 2 + 10, u.bottom, "a skyward gust's foot");
  for (const n of nodes) block(n.x - SPOT_HALF, n.x + SPOT_HALF, n.y, 'a gathering spot');
  for (const f of SPOTS[map.id] ?? []) block(f.x - 14, f.x + 14, f.y, 'the fishing spot');
  if (L.SOIL) block(L.SOIL.p0 - 6, L.SOIL.p1 + 6, L.SOIL.y, 'the pond');
  for (const d of L.DRIFTS) block(d.foot.x - DRIFT.half, d.foot.x + DRIFT.half, d.foot.y, "the driftwood's root");
  const props = [];
  const add = (id, o, half, pad) => o && props.push({ id, x: o.x, half, y: o.y, ...(pad != null ? { pad } : {}) });
  L.TREES.forEach((t, i) => add(`tree${i}`, t, HALF.tree));
  add('note', L.NOTE, HALF.note);
  add('sock', L.SOCK, HALF.sock);
  add('box', L.BOX, HALF.box);
  L.SIGNS.forEach((s, i) => add(`sign${i}`, s, HALF.sign));
  const got = Object.fromEntries(lockAll(props, floors, blocks).map((o) => [o.id, o]));
  L.LOCKS = props.map((p) => ({ ...got[p.id], from: p.x }));
  const fix = (id, o) => {
    if (!o) return o;
    const g = got[id];
    return g ? { ...o, x: g.why ? o.x : g.x, y: g.y ?? o.y } : o;
  };
  L.TREES = L.TREES.map((t, i) => fix(`tree${i}`, t));
  L.NOTE = fix('note', L.NOTE);
  L.SOCK = fix('sock', L.SOCK);
  L.BOX = fix('box', L.BOX);
  L.SIGNS = L.SIGNS.map((s, i) => fix(`sign${i}`, s));
}

// The ground things (on the floors), for the crowding and life checks.
const DOOR_THINGS = {
  cave: { name: 'the way down to the Crystal Cave: a crystal-studded rock top poking up through the clouds', x0: -40, x1: 70, life: 'its crystals glint one after another; a soft violet glow breathes in its mouth; little cloud wisps curl round its foot' },
  theatre: { name: "Theatre Row's stage door, standing on the clouds", x0: -46, x1: 46, life: 'its marquee bulbs chase round the arch; warm stage light breathes in its doorway; the gold star on its keystone twinkles' },
  peak: { name: 'the frosty cloud arch up to Frozen Peak', x0: -44, x1: 44, life: 'snowflakes drift out of it and melt in the warm sky; frost glints run round its rim; its cold breath puffs' },
  starfall: { name: 'the starry arch to Starfall Heights', x0: -44, x1: 44, life: 'little stars drift up out of it and wink out; the night inside it twinkles; its rim of stars breathes' },
};
export function thingsOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const d of L.DOORS) {
    const t = DOOR_THINGS[d.kind];
    // (a door at the map's edge runs on into the edge there: it stands on the floor from the edge in)
    if (t) out.push({ x: d.x, y: d.y, ...t, foot: [Math.max(t.x0, -d.x), Math.min(t.x1, L.WIDTH - d.x)] });
  }
  const put = (o, half, name, life, extra = {}) => o && out.push({ x: o.x, y: o.y, name, x0: -half, x1: half, life, ...extra });
  for (const d of L.DRIFTS) out.push({ x: d.foot.x, y: d.foot.y, name: 'the old driftwood root holding up the long mossy limb', x0: -DRIFT.half, x1: DRIFT.half, life: 'drops off the rain cloud run down its root and drip off the tip of its limb' });
  for (const t of L.TREES) put(t, HALF.tree, t.big ? 'the big round tree on the hill in the bottle' : 'a round tree in the bottle garden', 'its round crown sways on its own slow beat and shivers when the rain cloud passes over; drops roll off its leaves; it rustles as you pass', { tree: true });
  put(L.NOTE, HALF.note, 'the note on the bank: WATER ME - the garden', 'its paper flutters on its stake in the garden air and rocks when you pass', { low: true });
  put(L.SOCK, HALF.sock, "the albatrosses' windsock on its pole in the cloud", 'it fills and swings round with the wind, its stripes rippling; its lantern swings under it', { low: true });
  put(L.BOX, HALF.box, "Rowan's watch box on the Starlit Terrace", 'its lamp glows and breathes; its little pennant flutters on the roof; the booth rocks a touch when you pass', {});
  for (const s of L.SIGNS) put(s, HALF.sign, SIGN_NAMES[s.say] ?? 'a sign', 'its board rocks on its post in the breeze; cloud fluff catches on it and blows away', { low: true });
  return out;
}
const SIGN_NAMES = {
  string: 'the sign at the foot of the cork string: GARDEN, up the string (mind the cork)',
};
// (a round tree's crown reaches no wider than this either side of its trunk: nothing stands under it)
export const TREE_REACH = 56;
export const xOf = (t) => t.x;
// (each with its floor: a tree in the bottle is far below the terrace's booth)
export const treesOf = (map) => layoutOf(map).TREES.map((t) => [t.x, t.big ? 1.25 : 1, t.y]);

// Where each kind of spot belongs: cloudberry bushes in the garden's grass by the round trees (the hill and the bank),
// wood at the round tree on the soil floor, cloud cotton on the open cloud floor, star anise and starbloom in the
// terrace's starlit cloud, fishing off the dock over the gap.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  for (const h of L.HILLS) out.push({ kind: 'fruit', y: h.y, x0: h.x0 + 20, x1: h.x1 - 20, name: 'a cloudberry bush on the round hill in the bottle' });
  if (L.BANK) out.push({ kind: 'fruit', y: L.BANK.y, x0: L.BANK.x0 + 40, x1: L.BANK.neck - 40, name: 'a cloudberry bush on the soil bank in the bottle' });
  for (const t of L.TREES) if (L.SOIL && t.y === L.SOIL.y) out.push({ kind: 'wood', y: t.y, x0: t.x - 90, x1: t.x + 90, name: 'the fallen branches by the round tree on the soil floor' });
  if (L.FLATS.length) out.push({ kind: 'fiber', y: L.GY, x0: L.LIFTS[0] ? L.LIFTS[0].x + L.LIFTS[0].w / 2 + 60 : 0, x1: (L.GAP?.x0 ?? L.WIDTH) - 200, name: 'a cloud-cotton tuft on the open cloud floor' });
  if (L.TERRACE) {
    out.push({ kind: 'herb', y: L.TERRACE.y, x0: L.TERRACE.x0 + 80, x1: L.TERRACE.x1 - 120, name: 'star anise growing in the terrace cloud' });
  }
  if (L.DOCK) out.push({ kind: 'fish', y: L.DOCK.y, x0: L.DOCK.x0, x1: L.DOCK.x1, name: 'the little dock over the gap in the cloud' });
  return out;
}

// The far view's layers, far to near.
export const BACK = [
  { name: 'the sky: a high bright blue, the sun up in the east, a few tiny far islands', f: 0, life: 'the sun breathes its glow; a far island bobs; a high cloud slides slowly across' },
  { name: 'the far cloud range: towering white cloud mountains on the horizon, Frozen Peak\'s white tip in the east', f: 0.05, life: 'their tops billow slowly, swelling and settling; snow glitter on the peak twinkles' },
  { name: 'the middle cloud banks: long soft banks with flocks of tiny far albatrosses gliding over them', f: 0.12, life: 'the albatross flocks glide across in long slow loops; the banks\' edges curl and smooth' },
  { name: 'the near clouds: big round puffs drifting right behind the floor', f: 0.26, life: 'the puffs drift past at their own speeds and swell and shrink as they go' },
];

// The door rules (as the peak's): every way out stands on a floor with room either side (map-edge doors need it only on
// the inward side), nothing climbable or another door on its floor crowds its doorway. tests/bottlegarden.test.js
// holds them.
export const DOOR_ROOM = 50;
export const DOOR_CLEAR = 44;
