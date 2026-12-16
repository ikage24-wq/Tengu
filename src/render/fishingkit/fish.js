// A caught fish, painted: every fish keeps the shape, fins, colours and markings its picture in the bag has
// (icons/fish.js), but with soft round corners, one thin edge in its own deeper colour, light from above and no fine
// scales or speckles (they only read as dots at this size). Painted once each and hung from its own mouth: (0, 0) is
// where the line holds it. A fish is never mirrored: it hangs nose up, so it is the same picture on either side of her.
import { piece, drawPiece, lin, rgba, mixHex, ownLine } from '../bossart/kit.js';
import { fishArt } from '../icons/fish.js';

// These hang as they are drawn, from their top (the rest hang by the mouth, nose up).
const UPRIGHT = /jelly|seapony|seadragon|starfish|squid|cuttle|(?<!mo)ray$|manta|angler|lumen/;

const bounds = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const measure = (pts) => {
  let a = 0;
  let l = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
    l += Math.hypot(q[0] - p[0], q[1] - p[1]);
  }
  return { area: Math.abs(a / 2), round: l };
};
// the outline with every corner rounded off
function soft(pts, r) {
  const p = new Path2D();
  const n = pts.length;
  pts.forEach((c, i) => {
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1;
    const lb = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
    const ka = Math.min(0.45, r / la);
    const kb = Math.min(0.45, r / lb);
    const s = [c[0] + (a[0] - c[0]) * ka, c[1] + (a[1] - c[1]) * ka];
    const e = [c[0] + (b[0] - c[0]) * kb, c[1] + (b[1] - c[1]) * kb];
    if (i) p.lineTo(...s);
    else p.moveTo(...s);
    p.quadraticCurveTo(c[0], c[1], e[0], e[1]);
  });
  p.closePath();
  return p;
}

const made = new Map();
function partsOf(f) {
  let m = made.get(f.id);
  if (m) return m;
  const shapes = fishArt(f)().filter((s) => s?.pts?.length > 2 && s.c).map((s) => {
    const { area, round } = measure(s.pts);
    return { pts: s.pts, c: s.c, area, thin: (2 * area) / round, long: round / 2 };
  });
  // (specks: many small round ones of one colour)
  const specks = {};
  for (const s of shapes) if (s.area < 0.45 && s.thin > 0.1 && s.long < 1.4) specks[s.c] = (specks[s.c] ?? 0) + 1;
  const parts = shapes.filter((s) => {
    if (s.pts.length === 14 && s.thin < 0.24 && s.long < 2.6) return false; // a scale
    if (s.area < 0.45 && s.long < 1.4 && specks[s.c] > 6) return false;
    if (f.id === 'fish_whale' && Math.min(...s.pts.map((p) => p[1])) > 12.4) return false; // the cloud it lies on in the bag
    return true;
  });
  const big = parts.filter((s) => s.area > 1.2);
  const [x0, y0, x1, y1] = bounds(big.flatMap((s) => s.pts));
  const up = UPRIGHT.test(f.id);
  let hold;
  if (up) {
    const tops = big.flatMap((s) => s.pts).filter((p) => p[1] < y0 + 1);
    hold = [tops.reduce((t, p) => t + p[0], 0) / tops.length, y0 + 0.5];
  } else {
    const nose = big.flatMap((s) => s.pts).filter((p) => p[0] > x1 - 0.7);
    hold = [x1 - 0.5, nose.reduce((t, p) => t + p[1], 0) / nose.length];
  }
  m = { parts, up, hold, box: [x0, y0, x1, y1], len: up ? y1 - y0 : x1 - x0 };
  made.set(f.id, m);
  return m;
}

const art = (f) => {
  const m = partsOf(f);
  const [hx, hy] = m.hold;
  const edge = ownLine(f.color);
  return piece(`fishing:caught:${f.id}`, [-26, -26, 26, 26], (P) => {
    for (const s of m.parts) {
      const q = s.pts.map(([x, y]) => [x - hx, y - hy]);
      // (the fine lines, a fin's rays, the gill and the mouth: kept, but in the fish's own colour, never near black)
      const hair = s.thin < 0.31 && s.long > 1.4;
      P.add(soft(q, hair ? 0.08 : 0.8), hair ? mixHex(s.c, f.color, 0.4) : s.c, s.area > 1.2, hair ? { alpha: 0.75 } : {});
    }
    // the light from above and the shade under it, over the whole fish at once
    const all = new Path2D();
    all.rect(-26, -26, 52, 52);
    P.detail(all, lin(0, m.box[1] - hy, 0, m.box[3] - hy, [[0, rgba('#fff6e0', 0.3)], [0.45, rgba('#fff6e0', 0)], [0.62, rgba('#7a5ab0', 0)], [1, rgba('#7a5ab0', 0.2)]]), { comp: 'source-atop' });
  }, { out: edge, lw: 0.95 });
};

// How big a fish is drawn against her, and how long it hangs.
export const fishSize = (f) => (f.big ? 1.9 : 1.5);
export const fishLength = (f) => partsOf(f).len * fishSize(f);
// The fish held at (x, y) by its mouth, hanging along `a` (0: straight down); `wag` sways its tail to one side.
export function drawCaught(ctx, f, x, y, a = 0, wag = 0, k = 1) {
  const s = fishSize(f) * k;
  const pc = art(f);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.transform(1, 0, wag, 1, 0, 0);
  if (!partsOf(f).up) ctx.rotate(-Math.PI / 2);
  ctx.scale(s, s);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
// The fish lying level, nose to the right, its middle at (x, y) (the meter's little swimmer).
export function drawSwimmer(ctx, f, x, y, k, a = 0) {
  const m = partsOf(f);
  const s = (14 / Math.max(m.box[2] - m.box[0], m.box[3] - m.box[1])) * k;
  ctx.save();
  ctx.translate(x, y);
  if (a) ctx.rotate(a);
  ctx.scale(s, s);
  ctx.translate(m.hold[0] - (m.box[0] + m.box[2]) / 2, m.hold[1] - (m.box[1] + m.box[3]) / 2);
  drawPiece(ctx, art(f), 'line');
  drawPiece(ctx, art(f), 'fill');
  ctx.restore();
}
