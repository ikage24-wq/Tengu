// Ledge art for laid-out maps (docs/studio.md, "Generators"). A map's ledges are drawn in its own look, each in its
// style (a Hollow room's desk and perch, a Manor balcony, a bridge, a root), and some are painted with the map's art
// instead (`bare`: a pier, a bough, a painted shelf) where the hand-made layout had them. A drafted or edited layout
// leaves that painted art where it was. So:
//   dressLedges(made, now)        each new ledge given the look of the map's own ledge nearest it (by height first:
//                                 a zone's ledges share a look), never `bare` (nothing would draw it)
//   ledgeArtCheck(S, map, made)   the map's art drawn with no ledges at all, then read along the hand-made ledges'
//                                 lines: one painted where no floor stands now is a ghost ledge (it looks like
//                                 somewhere to stand); a `bare` floor with nothing painted under it can't be seen
import { drawArt } from './checks.js';
import { forgetLayout } from '../../../src/render/scenery.js';
import { forgetNav } from '../../../src/world/nav.js';

export const LOOK_KEYS = ['style', 'thick', 'root', 'material', 'hang', 'posts', 'noProps'];
const T = 10;

const hasLook = (p) => LOOK_KEYS.some((k) => p[k] !== undefined);
// The map's own ledge nearest `p` that's drawn as a ledge (not painted).
function nearestMade(made, p) {
  let best = null;
  let bd = Infinity;
  for (const q of made) {
    if (q.bare) continue;
    const dy = Math.abs(q.y - p.y);
    const dx = Math.max(0, Math.abs(q.x + q.w / 2 - (p.x + p.w / 2)) - (q.w + p.w) / 2);
    const d = dy * 3 + dx;
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}

// The ledges `now` with a look each: one with none takes the look of the map's own ledge nearest it; those in `unbare`
// (indices: painted floors whose painting isn't there) stop being painted and take one too. { platforms, dressed }.
export function dressLedges(made, now, { unbare = [] } = {}) {
  let dressed = 0;
  const platforms = now.map((p, i) => {
    const q = { ...p };
    if (unbare.includes(i)) delete q.bare;
    if (q.bare || hasLook(q)) return q;
    const src = nearestMade(made, q);
    if (!src || !hasLook(src)) return q;
    for (const k of LOOK_KEYS) if (src[k] !== undefined) q[k] = structuredClone(src[k]);
    dressed++;
    return q;
  });
  return { platforms, dressed };
}

// How strongly the art changes from just above a line to just below it, column by column (luma 0-255):
// { share (of columns with a clear change), mean }.
function lineSignal(L, W, H, x1, x2, y) {
  let n = 0;
  let strong = 0;
  let sum = 0;
  const yi = Math.round(y);
  for (let x = Math.max(0, Math.round(x1) + 4); x < Math.min(W, Math.round(x2) - 4); x += 2) {
    let a = 0;
    let b = 0;
    let ka = 0;
    let kb = 0;
    for (let yy = yi - 8; yy <= yi - 2; yy++) if (yy >= 0 && yy < H) (a += L[yy * W + x]), ka++;
    for (let yy = yi + 1; yy <= yi + 7; yy++) if (yy >= 0 && yy < H) (b += L[yy * W + x]), kb++;
    if (!ka || !kb) continue;
    const d = Math.abs(a / ka - b / kb);
    n++;
    sum += d;
    if (d > 18) strong++;
  }
  return { share: n ? strong / n : 0, mean: n ? sum / n : 0 };
}
// A ledge painted along a line: a clear change at it (give or take a few pixels, where the painted top sits),
// clearer than the art just above it (so a busy wall isn't a ledge).
function painted(L, W, H, p) {
  let best = { share: 0, mean: 0 };
  for (let dy = -4; dy <= 4; dy += 2) {
    const s = lineSignal(L, W, H, p.x, p.x + p.w, p.y + dy);
    if (s.share > best.share) best = s;
  }
  const above = Math.max(lineSignal(L, W, H, p.x, p.x + p.w, p.y - 20).mean, lineSignal(L, W, H, p.x, p.x + p.w, p.y - 36).mean, 6);
  return { ...best, above, yes: best.share >= 0.5 && best.mean >= above * 1.6, faint: best.share < 0.25 };
}
// Whether a hand-made ledge still has a floor on it now (one within a few pixels of its line, along most of it).
const covered = (q, now) => now.some((p) => Math.abs(p.y - q.y) <= 8 && Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) >= q.w * 0.6);

// The check: { ghosts: [{ x, y, w, share }], unseen: [{ i, x, y, w }], checked, ms }.
export function ledgeArtCheck(S, map, made = map.platforms ?? []) {
  const t0 = performance.now();
  const now = map.platforms ?? [];
  const keep = map.platforms;
  let art;
  // (the art alone: no ledges drawn, nothing standing on them, worked out again without them)
  map.platforms = [];
  forgetNav(map);
  forgetLayout(map);
  try {
    art = drawArt(map, T, { light: false });
  } finally {
    map.platforms = keep;
    forgetNav(map);
    forgetLayout(map);
  }
  const W = art.width;
  const H = art.height;
  const d = art.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const L = new Float32Array(W * H);
  for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = 0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2];
  art.width = art.height = 0;
  const ghosts = [];
  let checked = 0;
  for (const q of made) {
    if (q.drift || covered(q, now)) continue;
    checked++;
    const s = painted(L, W, H, q);
    if (s.yes) ghosts.push({ x: q.x, y: q.y, w: q.w, share: Math.round(s.share * 100) });
  }
  const unseen = [];
  now.forEach((p, i) => {
    if (!p.bare || p.drift) return;
    checked++;
    if (painted(L, W, H, p).faint) unseen.push({ i, x: p.x, y: p.y, w: p.w });
  });
  return { ghosts, unseen, checked, ms: Math.round(performance.now() - t0) };
}
