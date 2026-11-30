// The edge detailer (docs/studio.md, "Generators"): moss, vines, little flowers, mushrooms, ferns and stones (the
// Nature pieces, render/roompieces/nature.js) along a map's edges and walls only, never on its fight floors:
//   under the ledges     moss drapes and vines hung from the underside, near the ends (never over a rope)
//   the ledges' tips     now and then something tiny at the very end of a long ledge (its middle stays clear)
//   the corners          a fern, a boulder, stones or flowers where the floor meets the side walls
// Never at a door, every one its own variation (seed), added to what the room already has. Pure data: the room
// sheet with the details added.
import { rngOf } from './gen.js';
import { PIECE_KINDS } from '../../../src/render/roompieces/index.js';
import { itemBounds } from '../../../src/render/roomsheet.js';

const LAYERS = ['back', 'mid', 'front'];
// The colours by the map's look (what grows there).
const GREENS = {
  hollow: { leaf: ['moss', 'leaf'], bloom: ['lavender', 'butter', 'rose'], cap: ['coral', 'lavender', 'butter'], stone: ['stone', 'slate'] },
  manor: { leaf: ['sage', 'moss'], bloom: ['rose', 'lavender', 'cream'], cap: ['lavender', 'rose'], stone: ['slate', 'stone'] },
  cave: { leaf: ['moss', 'sage'], bloom: ['lavender', 'sky'], cap: ['lavender', 'sky', 'coral'], stone: ['slate', 'stone'] },
  default: { leaf: ['leaf', 'moss'], bloom: ['rose', 'lavender', 'butter'], cap: ['coral', 'butter', 'rose'], stone: ['stone', 'sand'] },
};

// `undersideAt(x, top)`: where a ledge's drawn body ends under (x, top) (the studio measures it in the room's art;
// without it, a guess).
export function detailEdges(map, surfaces, seed, { full = 0.5, keep = null, undersideAt = null } = {}) {
  const r = rngOf(seed);
  const W = map.width ?? 640;
  const G = map.groundY ?? 300;
  const look = GREENS[map.theme] ?? GREENS.default;
  const sheet = keep ? structuredClone(keep) : { map: map.id, version: 1, layers: { back: [], mid: [], front: [] }, lights: [], life: [] };
  const ids = new Set([...LAYERS.flatMap((L) => sheet.layers[L]), ...sheet.lights, ...sheet.life].map((x) => x.id));
  const nid = (base) => {
    let n = 1;
    while (ids.has(`${base}${n}`)) n++;
    ids.add(`${base}${n}`);
    return `${base}${n}`;
  };
  // (what's there already, and what's put down: nothing on top of anything)
  const taken = LAYERS.flatMap((L) => sheet.layers[L]).map((it) => itemBounds(it));
  const free = (b, pad = 4) => !taken.some(([a, c, e, f]) => b[0] < e + pad && b[2] > a - pad && b[1] < f + pad && b[3] > c - pad);
  const doors = (map.portals ?? []).filter((p) => p.x != null).map((p) => ({ x: p.x, y: p.y ?? G }));
  const ropes = map.ropes ?? [];
  const nearDoor = (x, y) => doors.some((d) => Math.abs(d.x - x) < 70 && Math.abs(d.y - y) < 90);
  const nearRope = (x, y0, y1) => ropes.some((q) => Math.abs(q.x - x) < 28 && q.bottom >= y0 - 10 && q.top <= y1 + 10);
  const put = (piece, x, y, p, extra = {}) => {
    if (!PIECE_KINDS[piece]) return null;
    const it = { id: `_${piece}`, piece, x: Math.round(x), y: Math.round(y), ...extra, p: { seed: r.int(1, 997), ...p } };
    const b = itemBounds(it);
    if (!free(b)) return null;
    it.id = nid(piece);
    sheet.layers.mid.push(it);
    taken.push(b);
    return it;
  };
  const size = (a, b) => Math.round(r.range(a, b) * 100) / 100;
  let n = 0;
  // 1. under the ledges, near their ends
  const ledges = (map.platforms ?? []).filter((q) => !q.drift && q.w >= 60 && q.y < G - 20);
  for (const q of ledges) {
    for (const end of [0, 1]) {
      if (!r.chance(0.35 + full * 0.5)) continue;
      const x = end ? q.x + q.w - q.w * r.range(0.08, 0.22) : q.x + q.w * r.range(0.08, 0.22);
      if (nearDoor(x, q.y) || nearRope(x, q.y, q.y + 90)) continue;
      // (hung from the ledge's underside, its lip just over the drape's top)
      const under = (undersideAt ? undersideAt(x, q.y) : q.y + Math.min(q.thick ?? 14, 30)) - 3;
      const kind = r.chance(0.55) ? 'moss' : 'vine';
      if (put(kind, x, under, kind === 'moss' ? { size: size(0.55, 0.85), a: r.pick(look.leaf), b: r.pick(look.leaf) } : { size: size(0.6, 0.9), a: r.pick(look.leaf), b: r.pick(look.bloom) }, { on: 'the ledge', sway: 2 })) n++;
    }
    // 2. the very tip of a long ledge, now and then
    if (q.w >= 140 && r.chance(0.2 + full * 0.35)) {
      const end = r.chance(0.5);
      const x = end ? q.x + q.w - r.range(8, 14) : q.x + r.range(8, 14);
      if (!nearDoor(x, q.y) && !nearRope(x, q.y - 40, q.y)) {
        const kind = r.pick(['flowers', 'mushrooms', 'pebbles']);
        const p = kind === 'flowers' ? { a: r.pick(look.leaf), b: r.pick(look.bloom) } : kind === 'mushrooms' ? { a: 'cream', b: r.pick(look.cap) } : { a: r.pick(look.stone), b: r.pick(look.stone) };
        if (put(kind, x, q.y, { size: size(0.5, 0.65), ...p })) n++;
      }
    }
  }
  // 3. the corners, where the floor meets the side walls
  const floorAt = (x) => {
    let best = null;
    for (const s of surfaces) if (x >= s.x1 && x <= s.x2 && s.yAt(x) >= G - 40 && (best == null || s.yAt(x) < best)) best = s.yAt(x);
    return best ?? G;
  };
  for (const side of [0, 1]) {
    const want = r.int(1, 1 + Math.round(full * 2));
    for (let k = 0; k < want; k++) {
      const x = side ? W - r.range(26, 110) : r.range(26, 110);
      const y = floorAt(x);
      if (nearDoor(x, y)) continue;
      const kind = r.pick(['fern', 'fern', 'boulder', 'stones', 'flowers', 'mushrooms']);
      const p = kind === 'fern' ? { a: r.pick(look.leaf), b: r.pick(look.leaf) } : kind === 'flowers' ? { a: r.pick(look.leaf), b: r.pick(look.bloom) } : kind === 'mushrooms' ? { a: 'cream', b: r.pick(look.cap) } : { a: r.pick(look.stone), b: r.pick(look.leaf) };
      if (put(kind, x, y, { size: size(0.75, 1.15), ...p })) n++;
    }
  }
  sheet.added = n;
  return sheet;
}

// How well the details sit (higher is better): about as many as asked for, both sides of the room, spread out.
export function detailScore(map, sheet, { full = 0.5, before = 0 } = {}) {
  const items = sheet.layers.mid.slice(before);
  const W = map.width ?? 640;
  const want = Math.max(3, Math.round(((map.platforms ?? []).length + 2) * (0.6 + full)));
  let s = 100 - Math.abs(items.length - want) * 4;
  if (items.length) {
    const left = items.filter((it) => it.x < W / 2).length / items.length;
    s -= Math.abs(left - 0.5) * 30;
    s += Math.min(10, new Set(items.map((it) => it.piece)).size * 2);
  }
  return s;
}
