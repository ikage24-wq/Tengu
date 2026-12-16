// The great bottle, tipped over in the clouds, and everything that belongs to the glass itself. It's see-through, so the
// glass is drawn in one go each frame, in its own frame (`s` along it from its base, up its side is -y); what's stuck on it
// or cut in it is painted once.
import { GLASS, glassY, lineY } from './layout.js';
import { pc, poly, ell, lin, rgba, cr, ribbon, rnd, soft, limb, leafAt, cloudHeap, clamp, lerp, both, GLASSY, PAPER, INKGREEN, GREEN, LEAFY, EARTH, CORAL, BUTTER, LILAC, TAU } from './paint.js';
import { vineWord } from './letters.js';

const SHAPES = new Map();
function shapesOf(L) {
  let q = SHAPES.get(L.id);
  if (q) return q;
  const B = L.BOTTLE;
  const side = (inset, sign, s0, s1) => Array.from({ length: 61 }, (_, i) => {
    const s = s0 + ((s1 - s0) * i) / 60;
    return [s, -sign * (B.half(s) - inset)];
  });
  const R = 36;
  const round = (inset) => {
    const r = R - inset * 0.6;
    const h = B.r - inset;
    const p = [];
    for (let i = 0; i <= 8; i++) p.push([inset + r - Math.cos((i / 8) * (Math.PI / 2)) * r, -h + r - Math.sin((i / 8) * (Math.PI / 2)) * r]);
    return p;
  };
  const end = (inset, top) => (top ? round(inset) : round(inset).map(([x, y]) => [x, -y]).reverse());
  const lip0 = B.s3 - 34;
  const out = [...end(0, true), ...side(0, 1, R, B.s3), ...side(0, -1, R, B.s3).reverse(), ...end(0, false)];
  const inn = [...end(GLASS, true), ...side(GLASS, 1, R, B.s3 + 2), ...side(GLASS, -1, R, B.s3 + 2).reverse(), ...end(GLASS, false)];
  const wall = poly(out);
  wall.addPath(poly(inn));
  // the lip round its mouth: a collar, above and below the way out
  const lip = new Path2D();
  for (const s of [1, -1]) {
    const y = (n) => -s * n;
    const n = B.nr;
    lip.addPath(poly(cr([[lip0, y(n + 3)], [lip0 + 6, y(n + 12)], [lip0 + 20, y(n + 14)], [B.s3 + 3, y(n + 10)], [B.s3 + 6, y(n)], [B.s3 + 3, y(n - GLASS + 1)], [lip0 + 16, y(n - GLASS - 1)], [lip0, y(n - GLASS + 2)]], true, 6)));
  }
  const shine = (s0, s1, n, w) => poly(ribbon(Array.from({ length: 12 }, (_, i) => {
    const s = lerp(s0, s1, i / 11);
    return [s, -(B.half(s) - n)];
  }), (u) => w * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.4 * (1 - 0.35 * u), { n: 3 }));
  q = {
    inn: poly(inn), wall, out: poly(out), lip,
    punt: poly(cr([[GLASS, -B.r + 40], [30, -B.r * 0.55], [62, 0], [30, B.r * 0.55], [GLASS, B.r - 40]], false, 8)),
    shines: [shine(70, B.s1 * 0.5, 34, 9), shine(B.s1 * 0.54, B.s1 * 0.62, 33, 7), shine(B.s1 * 0.8, B.s2 - 50, 26, 7), shine(B.s2 + 6, B.s3 - 60, 24, 5.5)],
    low: poly(ribbon(Array.from({ length: 10 }, (_, i) => [90 + i * 96, B.r - 26]), (u) => 4 * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.5, { n: 3 })),
  };
  SHAPES.set(L.id, q);
  if (SHAPES.size > 6) SHAPES.delete(SHAPES.keys().next().value);
  return q;
}
const inFrame = (ctx, B, draw) => {
  ctx.save();
  ctx.translate(B.x, B.y);
  ctx.rotate(B.angle);
  draw();
  ctx.restore();
};
// its far side: the air inside tinted, the thick base
export function glassBack(ctx, L) {
  const B = L.BOTTLE;
  const q = shapesOf(L);
  inFrame(ctx, B, () => {
    let g = ctx.createLinearGradient(0, -B.r, 0, B.r);
    for (const [k, a] of [[0, 0.62], [0.14, 0.36], [0.45, 0.24], [0.8, 0.4], [1, 0.6]]) g.addColorStop(k, `rgba(206,246,240,${a})`);
    ctx.fillStyle = g;
    ctx.fill(q.inn);
    g = ctx.createLinearGradient(0, 0, 70, 0);
    g.addColorStop(0, 'rgba(126,206,212,0.75)');
    g.addColorStop(1, 'rgba(196,242,238,0.3)');
    ctx.fillStyle = g;
    ctx.fill(q.punt);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke(q.punt);
    // the far half of the mouth's ring
    ctx.strokeStyle = 'rgba(120,200,208,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(B.s3 - 4, 0, 15, B.nr - 6, 0, Math.PI / 2, (3 * Math.PI) / 2);
    ctx.stroke();
  });
}
// its near side: the glass's own thickness, its light, its lip; `sheen` (0..1, or null) a glint on its way up it
export function glassFront(ctx, L, sheen = null) {
  const B = L.BOTTLE;
  const q = shapesOf(L);
  inFrame(ctx, B, () => {
    ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, -B.r, 0, B.r);
    for (const [k, c] of [[0, 'rgba(236,255,250,0.92)'], [0.08, 'rgba(168,228,226,0.82)'], [0.5, 'rgba(150,216,220,0.8)'], [0.94, 'rgba(120,196,206,0.8)'], [1, 'rgba(206,246,244,0.9)']]) g.addColorStop(k, c);
    ctx.fillStyle = g;
    ctx.fill(q.wall, 'evenodd');
    ctx.strokeStyle = 'rgba(95,172,186,0.95)';
    ctx.lineWidth = 1.6;
    ctx.stroke(q.out);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.2;
    ctx.stroke(q.inn);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    for (const p of q.shines) ctx.fill(p);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill(q.low);
    if (sheen != null) {
      const s = sheen * (B.s3 + 200) - 100;
      const l = ctx.createLinearGradient(s - 60, 0, s + 60, 0);
      const a = 0.85 * Math.sin(Math.PI * clamp(sheen, 0, 1)) ** 0.5;
      l.addColorStop(0, 'rgba(255,255,255,0)');
      l.addColorStop(0.5, `rgba(255,255,255,${a})`);
      l.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = l;
      ctx.fill(q.wall, 'evenodd');
    }
    ctx.fillStyle = 'rgba(176,232,230,0.95)';
    ctx.strokeStyle = 'rgba(95,172,186,1)';
    ctx.lineWidth = 2.2;
    ctx.stroke(q.lip);
    ctx.fill(q.lip);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const s of [1, -1]) {
      ctx.beginPath();
      ctx.ellipse(B.s3 - 16, -s * (B.nr + 7), 10, 2.2, 0, 0, TAU);
      ctx.fill();
    }
  });
}

// the label, printed straight on the paper, KEEP UPRIGHT with its arrow to the neck; one corner has let go
export const LABEL = { w: 250, h: 116, up: 116 };
export function labelPiece() {
  const { w, h } = LABEL;
  const [a, b] = [w / 2, h / 2];
  return pc('label', [-a - 8, -b - 8, a + 8, b + 10], (P) => {
    const paper = poly(cr([[-a, -b + 8], [-a + 8, -b], [0, -b - 1], [a - 8, -b], [a, -b + 8], [a - 1, 0], [a, b - 30], [a - 12, b - 12], [a - 30, b], [0, b + 1], [-a + 8, b], [-a, b - 8], [-a + 1, 0]], true, 5));
    P.add(paper, lin(0, -b, 0, b, [[0, PAPER[0]], [0.7, PAPER[1]], [1, PAPER[2]]]), true, { lw: 1.8 });
    for (const [k, c, lw] of [[7, INKGREEN[0], 2.2], [11.5, '#9ccf98', 1]]) P.stroke(cr([[-a + k, -b + k + 5], [-a + k + 5, -b + k], [a - k - 5, -b + k], [a - k, -b + k + 5], [a - k, b - 34], [a - 32, b - k], [-a + k + 5, b - k], [-a + k, b - k - 5], [-a + k, -b + k + 5]], false, 4), c, lw);
    // a spray of what used to be in it, down the left side
    for (const [line, w0] of [[[[-a + 22, b - 16], [-a + 30, 8], [-a + 24, -b + 26]], 3], [[[-a + 28, 22], [-a + 42, 8], [-a + 46, -10]], 2.4]]) P.detail(limb(line, w0, 1), INKGREEN[0]);
    for (const [x, y, r, l] of [[-a + 27, 26, -0.5, 18], [-a + 28, 12, 3.5, 13], [-a + 29, -8, 3.7, 14], [-a + 40, 10, 0.5, 13]]) leafAt(P, x, y, r, l, 8, LEAFY, false);
    for (const [x, y, r, c] of [[-a + 25, -b + 26, 10, CORAL], [-a + 47, -12, 8, BUTTER], [-a + 22, 34, 0, LILAC]]) if (r) {
      for (let i = 0; i < 6; i++) P.detail(ell(x + Math.cos(i * 1.047) * r * 0.6, y + Math.sin(i * 1.047) * r * 0.6, r * 0.5, r * 0.42, i * 1.047), i % 2 ? c[0] : c[1]);
      P.detail(ell(x, y, r * 0.32, r * 0.32), c === BUTTER ? c[2] : BUTTER[1]);
    }
    vineWord(P, 'SKY GARDEN', 30, 4, 32, { max: w - 84, leaf: 3, seed: 2 });
    vineWord(P, 'KEEP UPRIGHT', 0, 37, 15, { max: w - 116, leaf: 0, thick: 0.17 });
    // which way is up, it says
    P.detail(poly([[70, 28.2], [81, 28.2], [81, 23.6], [91, 30.4], [81, 37.2], [81, 32.6], [70, 32.6]]), CORAL[2]);
    // the corner that's curled over, its back in shadow
    P.detail(poly(cr([[a - 2, b - 30], [a - 13, b - 13], [a - 31, b], [a - 35, b - 18], [a - 24, b - 30]], true, 4)), 'rgba(178,142,130,0.35)', { blur: 2 });
    P.add(poly(cr([[a - 1, b - 31], [a - 13, b - 14], [a - 31, b - 1], [a - 33, b - 20], [a - 22, b - 32]], true, 5)), lin(a - 32, b - 30, a - 8, b - 8, [[0, '#ffffff'], [1, '#e9d9c8']]), true, { lw: 1.4 });
  });
}
// the days it counted, scratched on the inside of the glass, five and five
export function tallyPiece() {
  return pc('tally', [-64, -52, 70, 34], (P) => {
    const mark = (line, w) => {
      P.detail(limb(line.map(([x, y]) => [x + 1, y + 1.2]), w, w * 0.4), 'rgba(88,164,178,0.75)');
      P.detail(limb(line, w, w * 0.4), '#ffffff');
    };
    let n = 0;
    for (const [row, count] of [[0, 10], [1, 10], [2, 6]].entries()) {
      for (let i = 0; i < count[1]; i++, n++) {
        const g = Math.floor(i / 5);
        const x = -56 + g * 44 + (row === 1 ? 14 : row === 2 ? 4 : 0) + (i % 5) * 7;
        const y = -46 + row * 26;
        if (i % 5 < 4) mark([[x + rnd(n) * 1.6, y + rnd(n * 3) * 2], [x - 0.6, y + 9], [x + 1.6 * rnd(n * 5) - 1, y + 18 + 2 * rnd(n * 7)]], 2.2);
        else mark([[x - 32, y + 15], [x - 15, y + 9], [x + 2, y + 2]], 2.2);
      }
    }
  });
}
// where the first root went out through the glass
export function crackPiece(L) {
  const B = L.BOTTLE;
  const x = L.ROOT.x;
  const y = glassY(B, x, -1, GLASS / 2);
  return { x, y, piece: pc('crack', [-46, -30, 46, 30], (P) => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.5 * rnd(i);
      const l = (Math.abs(Math.cos(a)) > 0.6 ? 34 : 15) * (0.6 + 0.5 * rnd(i * 3));
      const q = (u, d) => [Math.cos(a) * l * u - Math.sin(a) * d, Math.sin(a) * l * u + Math.cos(a) * d];
      P.detail(limb([q(0.2, 0), q(0.55, 2.6 * (rnd(i * 7) - 0.5) * 2), q(1, 0)], 2.4, 0.4), 'rgba(96,172,186,0.8)');
      P.detail(limb([q(0.2, -0.8), q(0.55, 2.6 * (rnd(i * 7) - 0.5) * 2 - 0.8), q(0.95, -0.6)], 1.6, 0.3), '#ffffff');
    }
    P.add(soft([[-13, -5], [-7, -11], [1, -12.4], [9, -10.6], [14, -4], [13, 5], [6, 10], [-4, 11], [-12, 6]], 6), lin(0, -12, 0, 10, [[0, EARTH[1]], [1, EARTH[2]]]), true, { lw: 1.6 });
    P.detail(ell(0.4, 1, 10, 7.4), lin(0, -7, 0, 8, [[0, EARTH[3]], [1, '#6c5060']]), { blur: 0.8 });
  }) };
}
// the dark of the hole, over the root's first stretch
export const rootShadePiece = () => pc('rootshade', [-12, -8, 12, 22], (P) => {
  P.detail(poly(cr([[-8.4, 0], [-5, -5.6], [2, -6.4], [8.4, -2], [8, 8], [7, 18], [-6, 18], [-7.6, 8]], true, 6)), lin(0, -6, 0, 17, [[0, '#6c5060'], [0.35, 'rgba(108,80,96,0.75)'], [1, 'rgba(108,80,96,0)']]));
}, { lw: 0 });
// the bank of cloud it came down in: puffed up over its underside, so it lies in it and not on it; deep under its base,
// thinning away under its neck
export function cradlePiece(L) {
  const B = L.BOTTLE;
  const x0 = B.x - 70;
  const x1 = B.x + (B.s1 + 120) * B.c;
  const under = (x) => glassY(B, clamp(x, B.x + 60, x1), -1, 0);
  const deep = (u) => 30 + 96 * Math.sin(Math.PI * clamp(u * 0.86 + 0.12, 0, 1)) ** 1.4 * (1 - 0.5 * u);
  return pc(`cradle:${L.id}`, [x0 - 30, under(x1) - 30, x1 + 50, under(B.x) + 150], (P) => {
    const puffs = [];
    for (let x = x0 + 26, k = 0; x < x1; k++) {
      const u = clamp((x - x0) / (x1 - x0), 0, 1);
      const r = lerp(34, 14, u) * (0.75 + 0.5 * rnd(k * 3.9));
      // (kept off the hole the root comes out of)
      if (Math.abs(x - L.ROOT.x) > r + 24) puffs.push([x, under(x) + r * 0.66 - 9 * rnd(k), r]);
      const d = deep(u) * (0.8 + 0.4 * Math.sin(k * 1.3) * Math.sin(k * 0.47));
      puffs.push([x + 8, under(x) + d, r * (0.9 + 0.4 * rnd(k * 7.3))]);
      // (and one between them, always: no chinks of sky through it)
      if (d > 34 && Math.abs(x - L.ROOT.x) > r + 24) puffs.push([x - 4, under(x) + d * 0.52 + 6, Math.max(r * 1.1, d * 0.36)]);
      puffs.push([x + r * 0.5, under(x) + d * 0.72, r]);
      x += r * 1.16;
    }
    const n = 16;
    const along = Array.from({ length: n + 1 }, (_, i) => lerp(x0 + 30, x1 - 12, i / n));
    const fill = [...along.map((x) => [x, under(x) + 24]), ...[...along].reverse().map((x) => [x, under(x) + 24 + deep((x - x0) / (x1 - x0)) * 0.4])];
    // (round the root's hole it's only dented)
    for (const [dx, r] of [[-26, 13], [-7, 11], [13, 12], [29, 13]]) puffs.push([L.ROOT.x + dx, under(L.ROOT.x + dx) + 20 + r, r]);
    cloudHeap(P, puffs, fill, { tones: ['#ffffff', '#f6f6ff', '#dfe6fb', '#c6d1f4', '#a9b5e8'], dark: 0.17, warm: 0.04, y0: under(x1) - 10, y1: under(x0) + 110 });
  });
}
export { lineY, both, GREEN, soft };
