// Lady Fubuki's outfit (2026-12-10; the concept the player OK'd: "yes start but please lock in"). The owner of the
// summer room dressed like the boss she is, nothing borrowed from her snow women's beach look:
//   A tailored coat in ice blue (not white: her skin is snow white, so the biggest garment keeps apart from it), worn
//   draped over her shoulders like a cape, never with her arms in it: it hangs behind her body and arms from the
//   shoulders to mid-calf, an ice-lilac satin lining showing where its fronts fall open, lilac piping, pocket flaps,
//   a gold button. A big snowy fur collar on her shoulders: soft round puffs (cute, never spiky), behind her neck and
//   over both shoulders, its ends falling a little down her front.
//   A deep navy halter top: pleats gathered up to a little gold ring at her throat, a band round her neck, her shoulders
//   bare; tucked into high-waisted navy trousers with wide flowing legs to her feet, a pressed crease down each.
//   A slim navy belt with a gold sun clasp (her one warm accent, the summer room's sun again).
//   Sandals: gold straps over her toes, clear ice soles and little ice heels.
// Everything on the base's own shapes this frame (a.blTorsoPts, a.blShapes), so it moves with her.
// Units: inside a bone (enter) the base's kid box (the queen: neck 41.8-44.9, shoulders 48.8 at +-12, chest 56.1,
// waist 70.8 at +-8.4, hips 85.6 at +-12.6, crotch 94.1, knee 115.8, ankle 139.8, ground 146, middle x 80.4);
// the legs' and feet's shapes in the rig's own space.

import { apply, invM, rippleK, hemWeight, hemState } from '../bossart/cloth.js';
import { shown } from '../partview.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const ell = (ctx, x, y, rx, ry, r = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, TAU);
};
// (a closed shape through the midpoints of `pts`, rounded at every corner)
function smooth(ctx, pts) {
  ctx.beginPath();
  const n = pts.length;
  const mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  ctx.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(...pts[i % n], ...mid(i));
  ctx.closePath();
}
// (an open line through `pts`, smoothed)
function curve(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  ctx.lineTo(...pts[pts.length - 1]);
}
const rgbaOf = (hex, al) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};
const flashed = (a, c) => {
  const f = clamp((a.flash ?? 0) * 6, 0, 0.85);
  if (f <= 0.01 || c[0] !== '#') return c;
  const n = parseInt(c.slice(1), 16);
  const m = (v) => Math.round(v + (255 - v) * f);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const stroke = (ctx, pts, col, w) => {
  curve(ctx, pts);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
};

// ---------- Her colours ----------
export const O = {
  coat: { hi: '#e4f0fe', lt: '#c4dcf8', base: '#a4c6f0', sh: '#80a6e0', deep: '#6186cc', seam: '#4e6fb4' },
  lining: { lt: '#d9cdf6', base: '#b9a8ea', sh: '#9886d2', deep: '#7a68b8' },
  fur: { hi: '#ffffff', base: '#f4f6ff', sh: '#dde2f5', deep: '#bcc4e6', curl: '#c9d0ee' },
  navy: { hi: '#6a70c0', lt: '#4b50a0', base: '#353886', sh: '#282a6c', deep: '#1c1b50', dark: '#141238' },
  trim: '#c4b2f2',
  gold: { hi: '#fff4c0', base: '#f2c450', sh: '#c8902c', out: '#8a5a18' },
  ice: { hi: '#ffffff', lt: '#eef8ff', base: '#c4e2fa', sh: '#8ebee8', out: '#5a86c0' },
};

export function makeOutfit({ ink, lw }) {
  const paint = (ctx, a, mode, col, w = lw) => {
    if (mode === 'line') {
      ctx.lineWidth = w;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else {
      ctx.fillStyle = typeof col === 'string' ? flashed(a, col) : col;
      ctx.fill();
    }
  };
  function enter(ctx, a, D, bone) {
    D.frame(ctx, a, bone);
    const p = D.J[D.PIV[bone]];
    ctx.scale(D.SC, D.SC);
    ctx.translate(-p[0], -p[1]);
  }
  const bodyPath = (ctx, a) => {
    const pts = a.blTorsoPts;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (const p of pts.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
  };
  const sun = (ctx, a, x, y, r) => {
    ctx.beginPath();
    for (let k = 0; k <= 16; k++) {
      const an = (k / 16) * TAU;
      const rr = k % 2 ? r * 0.78 : r;
      const px = x + Math.cos(an) * rr;
      const py = y + Math.sin(an) * rr;
      if (k) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(x + r * 0.4, y - r, x - r * 0.4, y + r);
    g.addColorStop(0, flashed(a, O.gold.hi));
    g.addColorStop(0.45, flashed(a, O.gold.base));
    g.addColorStop(1, flashed(a, O.gold.sh));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = rgbaOf(O.gold.out, 0.85);
    ctx.lineWidth = r * 0.12;
    ctx.stroke();
    ell(ctx, x, y, r * 0.5, r * 0.5);
    const h = ctx.createRadialGradient(x + r * 0.12, y - r * 0.14, 0, x, y, r * 0.55);
    h.addColorStop(0, '#ffffff');
    h.addColorStop(0.35, '#fff0b0');
    h.addColorStop(0.8, '#f0b840');
    h.addColorStop(1, '#d89028');
    ctx.fillStyle = h;
    ctx.fill();
    ctx.strokeStyle = rgbaOf(O.gold.out, 0.7);
    ctx.lineWidth = r * 0.09;
    ctx.stroke();
  };

  // ---------- The coat, draped from her shoulders, behind her body and arms ----------
  const CX = 80.4;
  // (where it hangs from: her shoulders)
  const COAT_TOP = 47;
  const COAT = [[80.4, 43.4], [94.6, 46.6], [97.8, 50.2], [99.4, 60], [100.4, 80], [101.6, 104], [102.8, 123.6], [99, 127.2], [90.8, 128.4], [80.4, 128.8], [70, 128.4], [61.8, 127.2], [58, 123.6], [59.2, 104], [60.4, 80], [61.4, 60], [63, 50.2], [66.2, 46.6]];
  // each front panel (s -1 her far side, 1 her near), falling open from the collar
  const front = (s) => {
    // (the shape is given for her far side, the left; her near side mirrors it)
    const X = (x) => (s < 0 ? x : 2 * CX - x);
    return [[X(66.2), 46.6], [X(63), 50.2], [X(61.4), 60], [X(60.4), 80], [X(59.2), 104], [X(58), 123.6], [X(61.8), 127.2], [X(68.8), 128.3], [X(70.6), 104], [X(71.4), 80], [X(72), 62], [X(73.4), 52], [X(75), 47.2]];
  };
  // Its cloth (the Snow Girl's way, render/bossart/cloth.js, 2026-12-10, the player: "how was the yuki onna clothing
  // animated ... need to add it for fubuki"): a row of weights along its hem, each on its own spring, stiffer in the
  // middle and looser at the corners, so a swing starts in the middle and ripples out. Each hangs where her chest and
  // hips carry it, drawn a little toward straight down below her shoulders (cloth hangs), swung by her coat's overall
  // swing (index.js coatSwing: her strut, her turns, her moves) and flared out at the sides by a turn; caught softly on
  // a leash, so a hit or a teleport never flings it off. Its top stays on her shoulders: every point of the coat moves
  // with the hem by how far down it is, so it bends down its length, never as one stiff board.
  const HEM_N = 7;
  const HEM_Y = 128.6;
  const HEM_X = Array.from({ length: HEM_N }, (_, i) => 58 + (44.8 * i) / (HEM_N - 1));
  const HEM_K = rippleK(HEM_N, 62, 36);
  function coatCloth(a, D) {
    const st = (a.mo.fbCl ??= {});
    if (st.at === a.now && st.d) return st.d;
    const dt = Math.max(0, Math.min(0.05, st.at == null ? 0 : (a.now ?? 0) - st.at));
    st.at = a.now;
    const Mc = a.blMat('chest');
    const Mt = a.blMat('torso');
    const pc = D.J[D.PIV.chest];
    const pt = D.J[D.PIV.torso];
    const SC = D.SC;
    const toC = (q) => apply(Mc, [(q[0] - pc[0]) * SC, (q[1] - pc[1]) * SC]);
    const toT = (q) => apply(Mt, [(q[0] - pt[0]) * SC, (q[1] - pt[1]) * SC]);
    const Ic = invM(Mc);
    const fromC = (r) => {
      const q = apply(Ic, r);
      return [q[0] / SC + pc[0], q[1] / SC + pc[1]];
    };
    // (her drawing turned to her other side: the rig's space is mirrored with it, so the weights are too)
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    if (st.sx !== undefined && st.sx !== sx) for (const w of st.hem ?? []) if (w) (w.x = -w.x), (w.vx = -w.vx);
    st.sx = sx;
    const L = HEM_Y - COAT_TOP;
    const k = a.fbCoat ?? 0;
    const flare = a.fbCoatFlare ?? 0;
    const leash = 0.1 * L * SC;
    const d = [];
    for (let i = 0; i < HEM_N; i++) {
      const side = (i / (HEM_N - 1) - 0.5) * 2;
      // where it hangs in her chest's frame: swung (forward +) by her coat's swing, the corners flared out by a turn
      const c = [HEM_X[i] + 0.8 * k * L + side * flare * 7, HEM_Y - flare * Math.abs(side) * 4];
      const rc = toC(c);
      const rt = toT(c);
      const carried = [mix(rc[0], rt[0], 0.35), mix(rc[1], rt[1], 0.35)];
      // (straight down from the shoulder line above it)
      const top = toC([c[0], COAT_TOP]);
      const shoulders = toC([CX, COAT_TOP]);
      const below = [top[0], shoulders[1] + L * SC];
      const tx = mix(carried[0], below[0], 0.3);
      const ty = mix(carried[1], below[1], 0.3);
      const w = hemWeight(hemState(st, 'hem', i, tx, ty), tx, ty, dt, HEM_K[i], { ratio: 0.5, leash, give: leash * 0.6 });
      const h = fromC([w.x, w.y]);
      d.push([h[0] - HEM_X[i], h[1] - HEM_Y]);
    }
    st.d = d;
    return d;
  }
  // (a point of the coat moved with its hem: by the hem weights either side of it, the more the lower down)
  const warpOf = (d) => (p) => {
    const u = clamp((p[1] - COAT_TOP) / (HEM_Y - COAT_TOP), 0, 1.05);
    const w = u * u * (1.6 - 0.6 * u);
    const f = clamp(((p[0] - HEM_X[0]) / (HEM_X[HEM_N - 1] - HEM_X[0])) * (HEM_N - 1), 0, HEM_N - 1);
    const i = Math.min(HEM_N - 2, Math.floor(f));
    const t = f - i;
    return [p[0] + mix(d[i][0], d[i + 1][0], t) * w, p[1] + mix(d[i][1], d[i + 1][1], t) * w];
  };
  function coat(ctx, a, mode, D) {
    const W = warpOf(coatCloth(a, D));
    const Wl = (pts) => pts.map(W);
    ctx.save();
    enter(ctx, a, D, 'chest');
    smooth(ctx, Wl(COAT));
    paint(ctx, a, mode, O.lining.base);
    if (mode === 'fill') {
      // the lining: satin, darker deep inside
      ctx.save();
      smooth(ctx, Wl(COAT));
      ctx.clip();
      const lg = ctx.createLinearGradient(0, 44, 0, 128);
      lg.addColorStop(0, flashed(a, O.lining.deep));
      lg.addColorStop(0.5, flashed(a, O.lining.sh));
      lg.addColorStop(1, flashed(a, O.lining.base));
      ctx.fillStyle = lg;
      ctx.fillRect(36, 38, 90, 110);
      ctx.restore();
      for (const s of [-1, 1]) {
        const F = Wl(front(s));
        // the panel's soft shadow on the lining, then the panel
        ctx.save();
        ctx.translate(-s * 0.6, 0.4);
        smooth(ctx, F);
        ctx.fillStyle = rgbaOf(O.lining.deep, 0.5);
        ctx.fill();
        ctx.restore();
        smooth(ctx, F);
        // (lit from the upper right: her near panel brighter, the far one in soft shade; each darker at its outer
        // edge, where it turns away)
        const x0 = CX + s * 21;
        const x1 = CX + s * 9;
        const g = ctx.createLinearGradient(x0, 0, x1, 0);
        const C = s > 0 ? [O.coat.sh, O.coat.base, O.coat.lt, O.coat.hi] : [O.coat.deep, O.coat.sh, O.coat.base, O.coat.lt];
        g.addColorStop(0, flashed(a, C[0]));
        g.addColorStop(0.3, flashed(a, C[1]));
        g.addColorStop(0.75, flashed(a, C[2]));
        g.addColorStop(1, flashed(a, C[3]));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        smooth(ctx, F);
        ctx.clip();
        // a soft fall of light down the middle of the panel, a princess seam, the hem's turned-up band
        stroke(ctx, Wl([[CX + s * 17.4, 56], [CX + s * 17.9, 73], [CX + s * 18.4, 90], [CX + s * 19, 108], [CX + s * 19.6, 126]]), rgbaOf(O.coat.seam, 0.45), 0.3);
        stroke(ctx, Wl([[CX + s * 15.4, 58], [CX + s * 15.8, 75], [CX + s * 16.2, 92], [CX + s * 16.7, 108], [CX + s * 17.2, 124]]), rgbaOf('#ffffff', 0.22), 1.6);
        stroke(ctx, Wl([[CX + s * 22.6, 124.6], [CX + s * 16, 126.2], [CX + s * 11, 126.6]]), rgbaOf(O.coat.seam, 0.5), 0.3);
        // the pocket flap: a slanted rounded flap, a soft shadow under it
        const fx = CX + s * 18.2;
        const fy = 95;
        const flap = () => smooth(ctx, Wl([[fx - s * 3.6, fy - 1], [fx + s * 3.2, fy - 1.6], [fx + s * 3.4, fy + 0.9], [fx - s * 3.4, fy + 1.6]]));
        ctx.save();
        ctx.translate(0, 0.6);
        flap();
        ctx.fillStyle = rgbaOf(O.coat.deep, 0.45);
        ctx.fill();
        ctx.restore();
        flap();
        ctx.fillStyle = flashed(a, s > 0 ? O.coat.lt : O.coat.base);
        ctx.fill();
        ctx.strokeStyle = rgbaOf(O.coat.seam, 0.65);
        ctx.lineWidth = 0.22;
        ctx.stroke();
        ctx.restore();
        // the lilac piping down its open edge and round its hem
        stroke(ctx, F.slice(5, 13), rgbaOf(O.trim, 0.95), 0.42);
        // the lapel turned back at the top, its lining showing
        smooth(ctx, Wl([[CX + s * 9.4, 47], [CX + s * 7.4, 52.6], [CX + s * 8.8, 62], [CX + s * 11.2, 54], [CX + s * 13.4, 48.2]]));
        ctx.fillStyle = flashed(a, O.lining.lt);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---------- The fur collar: soft snowy puffs over her shoulders ----------
  // x, y, size: a back row up behind her neck, a fuller front row over her shoulders, sizes a little uneven so it reads
  // as one thick stole of fur and not a string of balls; the last six fall a little down her front, smaller
  const FUR = [
    [65.2, 47.4, 3.2], [69, 44.6, 3.4], [73.6, 43, 3.2], [80.4, 42.6, 3.2], [87.2, 43, 3.2], [91.8, 44.6, 3.4], [95.6, 47.4, 3.2],
    [62.8, 52, 3.1], [66.4, 49.4, 3.9], [70.8, 47.2, 3.5], [75.4, 46, 2.9], [85.4, 46, 2.9], [90, 47.2, 3.5], [94.4, 49.4, 3.9], [98, 52, 3.1],
    [70.2, 52, 3.1], [71.2, 55.8, 2.5], [71.8, 59, 1.9], [90.6, 52, 3.1], [89.6, 55.8, 2.5], [89, 59, 1.9],
  ];
  function fur(ctx, a, mode, D, nearOnly = false) {
    const list = nearOnly ? FUR.filter(([x]) => x > 85) : FUR;
    ctx.save();
    enter(ctx, a, D, 'chest');
    if (mode === 'line') {
      for (const [x, y, r] of list) {
        ell(ctx, x, y, r, r * 0.92);
        paint(ctx, a, mode, null);
      }
      ctx.restore();
      return;
    }
    // its soft shadow on her (and on the near arm under it)
    for (const [x, y, r] of list) {
      ell(ctx, x - 0.3, y + r * 0.55, r * 0.95, r * 0.7);
      ctx.fillStyle = rgbaOf(O.fur.deep, 0.35);
      ctx.fill();
    }
    for (const [x, y, r] of list) {
      ell(ctx, x, y, r, r * 0.92);
      const g = ctx.createRadialGradient(x + r * 0.3, y - r * 0.35, 0, x, y, r * 1.1);
      g.addColorStop(0, flashed(a, O.fur.hi));
      g.addColorStop(0.45, flashed(a, O.fur.base));
      g.addColorStop(0.85, flashed(a, O.fur.sh));
      g.addColorStop(1, flashed(a, O.fur.deep));
      ctx.fillStyle = g;
      ctx.fill();
    }
    // the fur's soft little curls (rounded arcs, a few per puff) and its lit tops
    for (const [x, y, r] of list) {
      for (const [u, v, k] of [[-0.42, 0.1, 0.34], [0.12, 0.42, 0.3], [0.38, -0.08, 0.26]]) {
        ctx.beginPath();
        ctx.arc(x + u * r, y + v * r, r * k, Math.PI * 0.15, Math.PI * 0.95);
        ctx.strokeStyle = rgbaOf(O.fur.curl, 0.8);
        ctx.lineWidth = 0.22;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      glow(ctx, x + r * 0.32, y - r * 0.38, r * 0.55, '#ffffff', 0.85);
    }
    ctx.restore();
  }

  // ---------- The halter top, belt and the trousers' seat (over the torso, clipped to it) ----------
  const HALTER = [[56, 61], [64, 58.6], [68.4, 56.6], [71.4, 53.2], [74.8, 48.8], [77, 45.6], [80.4, 44.8], [83.8, 45.6], [86, 48.8], [89.4, 53.2], [92.4, 56.6], [96.8, 58.6], [104.8, 61], [104.8, 74], [56, 74]];
  // (the trousers start under the belt, never above it: the halter rides her chest and the trousers her hips, so the
// belt is what covers the join between them however she bends)
const WAIST_TOP = 68.8;
// (her widest hip line: the trouser legs start here)
const HIP_LINE = 85.6;
// (her hips' curve each side from under the belt to her widest hip line, half a unit outside her body's own edge
// (measured in her hips' frame, where it holds within a tenth in every pose), for her trouser legs to trace; her far
// side reaches a little wider)
const HIP_CURVE_N = [[8.5, 71.4], [9, 73], [9.5, 75.5], [10.5, 78.3], [11.4, 81.1], [12.2, 83.6], [12.7, 85.6], [12.95, 87], [13.1, 88.4]];
const HIP_CURVE_F = [[-9.2, 71.4], [-9.6, 73.6], [-10.3, 76.1], [-11.3, 78.7], [-12.2, 81.2], [-13, 83.6], [-13.5, 85.6], [-13.75, 87.2], [-13.9, 88.8]];
  function torsoWear(ctx, a, mode, D) {
    if (mode === 'line' || !a.blTorsoPts) return;
    ctx.save();
    bodyPath(ctx, a);
    ctx.clip();
    // (for the part check, her halter is 'top', her belt and its clasp 'belt', her trousers' seat 'clothes': each
    // garment on its own, so the cloth rule looks where her trousers' pieces meet, not at her halter's pleats)
    if (shown('top')) {
    ctx.save();
    enter(ctx, a, D, 'chest');
    // the halter: navy, lit from the upper right, its pleats gathered up to the ring at her throat
    curve(ctx, HALTER);
    ctx.closePath();
    const hg = ctx.createLinearGradient(66, 0, 96, 0);
    hg.addColorStop(0, flashed(a, O.navy.deep));
    hg.addColorStop(0.4, flashed(a, O.navy.sh));
    hg.addColorStop(0.75, flashed(a, O.navy.base));
    hg.addColorStop(1, flashed(a, O.navy.lt));
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.save();
    curve(ctx, HALTER);
    ctx.closePath();
    ctx.clip();
    for (const [x1, w] of [[71, 0.4], [74.4, 0.35], [77.6, 0.3], [83.2, 0.3], [86.4, 0.35], [89.8, 0.4]]) {
      stroke(ctx, [[CX + (x1 - CX) * 0.08, 47.6], [CX + (x1 - CX) * 0.55, 55], [x1, 64]], rgbaOf(O.navy.dark, 0.45), w);
      stroke(ctx, [[CX + (x1 - CX) * 0.1 + 0.5, 48], [CX + (x1 - CX) * 0.55 + 0.6, 55.4], [x1 + 0.7, 64.4]], rgbaOf(O.navy.hi, 0.3), w * 0.8);
    }
    // a soft sheen across the near side of her chest
    glow(ctx, 86.6, 55, 6, O.navy.hi, 0.35);
    ctx.restore();
    // the lilac piping along its top edges
    stroke(ctx, HALTER.slice(1, 6), rgbaOf(O.trim, 0.95), 0.42);
    stroke(ctx, HALTER.slice(6, 12), rgbaOf(O.trim, 0.95), 0.42);
    // the little gold ring the pleats gather into
    ell(ctx, CX, 47.4, 1.1, 1);
    ctx.strokeStyle = flashed(a, O.gold.base);
    ctx.lineWidth = 0.55;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(CX, 47.4, 1.1, -Math.PI * 0.45, Math.PI * 0.1);
    ctx.strokeStyle = O.gold.hi;
    ctx.lineWidth = 0.25;
    ctx.stroke();
    ctx.restore();
    }
    // the trousers' high waist and seat: navy, a pleat each side, slanted pockets; the belt over it
    // (the seat lit by the same light as both trouser legs, one gradient across her whole lower body in the rig's
    // own space, so where her hips meet her legs no edge shows)
    ctx.save();
    enter(ctx, a, D, 'torso');
    ctx.beginPath();
    ctx.rect(40, WAIST_TOP, 82, 60);
    ctx.restore();
    if (shown('clothes')) {
      ctx.save();
      ctx.fillStyle = lowerGrad(ctx, a, D, true);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    enter(ctx, a, D, 'torso');
    if (shown('clothes')) for (const s of [-1, 1]) {
      stroke(ctx, [[CX + s * 4.2, 71.4], [CX + s * 4.6, 80], [CX + s * 5, 92]], rgbaOf(O.navy.dark, 0.5), 0.32);
      stroke(ctx, [[CX + s * 4.2 + 0.5, 71.6], [CX + s * 4.6 + 0.5, 80], [CX + s * 5 + 0.5, 90]], rgbaOf(O.navy.hi, 0.25), 0.35);
      stroke(ctx, [[CX + s * 9.6, 71.4], [CX + s * 10.8, 76], [CX + s * 12.2, 80.6]], rgbaOf(O.navy.dark, 0.6), 0.3);
    }
    // the belt: slim navy leather edged in gold, the sun clasp at the front
    if (shown('belt')) {
    ctx.fillStyle = flashed(a, O.navy.dark);
    ctx.fillRect(40, 68.4, 82, 2.4);
    ctx.fillStyle = rgbaOf(O.gold.base, 0.9);
    ctx.fillRect(40, 68.4, 82, 0.3);
    ctx.fillRect(40, 70.5, 82, 0.3);
    stroke(ctx, [[66, 69.1], [96, 69.1]], rgbaOf(O.navy.hi, 0.35), 0.3);
    }
    ctx.restore();
    ctx.restore();
    if (shown('belt')) {
      ctx.save();
      enter(ctx, a, D, 'torso');
      glow(ctx, CX, 69.6, 4.4, '#ffe08a', 0.35);
      sun(ctx, a, CX, 69.6, 2.5);
      ctx.restore();
    }
    if (!shown('clothes')) return;
    // (the body seals its own outline with a thin stroke of skin; below her waist, where the trousers are, it is
    // painted over in the trousers' own light, so no pale line shows round her hips and between her legs)
    ctx.save();
    const M0 = ctx.getTransform();
    enter(ctx, a, D, 'torso');
    ctx.beginPath();
    // (only below the belt, where her trouser legs trace her body's edge from just outside it; above it her edge is her
    // outline, left as it is)
    // (all of it below the belt, out to her body's edge, which lies inside her trouser legs there)
    ctx.rect(CX - 16, 71.2, 32, 80);
    ctx.clip();
    ctx.setTransform(M0);
    bodyPath(ctx, a);
    ctx.strokeStyle = lowerGrad(ctx, a, D);
    // (exactly the seal's own width, the skin's outline width + 0.6, so her outline below the belt stays as wide as
    // above it, no step)
    ctx.lineWidth = lw + 0.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }
  // the halter's band round her neck: navy edged in lilac, under her chin
  function neckBand(ctx, a, mode, D) {
    ctx.save();
    enter(ctx, a, D, 'chest');
    const band = () => {
      ctx.beginPath();
      ctx.moveTo(76.5, 43.2);
      ctx.quadraticCurveTo(CX, 44.4, 84.3, 43.2);
      ctx.lineTo(84.3, 45.2);
      ctx.quadraticCurveTo(CX, 46.4, 76.5, 45.2);
      ctx.closePath();
    };
    band();
    paint(ctx, a, mode, O.navy.sh, lw * 0.7);
    if (mode === 'fill') {
      stroke(ctx, [[76.6, 45.1], [CX, 46.3], [84.2, 45.1]], rgbaOf(O.trim, 0.9), 0.3);
      stroke(ctx, [[78, 43.8], [CX + 1.4, 44.8], [83.6, 43.9]], rgbaOf(O.navy.hi, 0.5), 0.3);
    }
    ctx.restore();
  }

  // ---------- The trousers' legs: wide and flowing to her feet, a pressed crease down each ----------
  // (the one light across her hips and both legs: from her body's own width this frame, the last frame's for the far
  // leg, which is drawn before her body)
  // (anchored on her hip joint, known before anything is drawn: her body's width about it from her outline when it's
  // this frame's (her body and near leg), kept for her far leg, drawn before her body, so all three take one light and
  // her far leg's never slips a frame behind as she moves (the part check's cloth rule, 2026-12-11))
  function lowerGrad(ctx, a, D, fresh = false) {
    const hx = D.at(a, 'torso', [0, 0])[0];
    const pts = a.blTorsoPts;
    if (fresh && pts?.length) a.fbLowSpan = [Math.min(...pts.map((p) => p[0])) - hx, Math.max(...pts.map((p) => p[0])) - hx];
    const [s0, s1] = a.fbLowSpan ?? [-12, 12];
    const x0 = hx + s0;
    const x1 = hx + s1;
    const g = ctx.createLinearGradient(x0 - (x1 - x0) * 0.1, 0, x1 + (x1 - x0) * 0.1, 0);
    g.addColorStop(0, flashed(a, O.navy.dark));
    g.addColorStop(0.3, flashed(a, O.navy.deep));
    g.addColorStop(0.62, flashed(a, O.navy.sh));
    g.addColorStop(0.86, flashed(a, O.navy.base));
    g.addColorStop(1, flashed(a, O.navy.lt));
    return g;
  }
  const mix2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  function trouserLeg(ctx, a, mode, D, side) {
    const lg = a.blShapes?.[`leg${side}`];
    if (!lg) return;
    const SC = D.SC;
    const { pts } = lg;
    const n = pts.length;
    // (on past the ankle to cover her foot's top, the hem just clear of the ground)
    const e0 = pts[n - 2];
    const e1 = pts[n - 1];
    const dl = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) || 1;
    const dx = (e1[0] - e0[0]) / dl;
    const dy = (e1[1] - e0[1]) / dl;
    const P0 = [...pts, [e1[0] + dx * 4.4 * SC, e1[1] + dy * 4.4 * SC]];
    const N = P0.length;
    // (wide cloth hangs: its middle runs straighter from her hip to its hem than the leg, following the knee's bend
    // partway, never kinking like a stocking; straightened more, a lifted knee ballooned it into a kite (the player,
    // 2026-12-10: "fix the cropped and wrong parts"))
    const P = P0.map(([x, y], i) => {
      const u = i / (N - 1);
      return [mix(x, mix(P0[0][0], P0[N - 1][0], u), 0.4), mix(y, mix(P0[0][1], P0[N - 1][1], u), 0.4)];
    });
    const W = P.map((_, i) => {
      const u = i / (N - 1);
      // (a touch narrower than her hips at the top, so her hips' curve runs into them; wider toward the hem;
      // and always wide enough to hold the whole leg inside it, however far the leg bends off the cloth's straight
      // hang, so her bare leg never shows past the trousers mid-step)
      const k = Math.min(i, n - 1);
      const off = Math.hypot(P0[i][0] - P[i][0], P0[i][1] - P[i][1]);
      return Math.max(lg.wl[k] * 1.16, (14.2 + 0.6 * u + 1.6 * u * u) * SC, 2 * (off + lg.wl[k] / 2) + 0.8 * SC);
    });
    // (any widening spread gently along the leg, a soft swell and never a corner: each width at least its
    // neighbours' less a little per step, then eased once)
    const W1 = W.map((_, i) => Math.max(...W.map((w, j) => w - Math.abs(i - j) * 0.9 * SC)));
    for (let i = 0; i < N; i++) W[i] = W1[i];
    for (let i = 1; i < N - 1; i++) W[i] = Math.max(W1[i], (W1[i - 1] + W1[i] * 2 + W1[i + 1]) / 4);
    const L = [];
    const Rr = [];
    for (let i = 0; i < N; i++) {
      const a0 = P[Math.max(0, i - 1)];
      const b0 = P[Math.min(N - 1, i + 1)];
      const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
      const nx = -(b0[1] - a0[1]) / l;
      const ny = (b0[0] - a0[0]) / l;
      L.push([P[i][0] + nx * W[i] * 0.5, P[i][1] + ny * W[i] * 0.5]);
      Rr.push([P[i][0] - nx * W[i] * 0.5, P[i][1] - ny * W[i] * 0.5]);
    }
    // (where this leg's cloth meets her hips' (the trousers' seat, drawn with her top): its top edge, for the part
    // check's garment rule, index.js CHECKS)
    (a.fbLegTop ??= {})[side] = [L[0], Rr[0]];
    // (her trousers own her whole outline from the belt down: each leg's two edges trace her hips' own curve, just
    // outside her body's edge, from under the belt to her widest hip line, then flow on down to the knee, in every pose.
    // So below the belt there is one smooth outline, never her body's edge and the leg's meeting in a bump (the player,
    // 2026-12-10: "i still see some uneven parts"); and both legs' tops are as wide as her hips, so no leg top pokes out
    // behind her hips as it swings back)
    let hipL = null;
    let hipR = null;
    {
      const M0 = ctx.getTransform();
      ctx.save();
      enter(ctx, a, D, 'torso');
      const Mt = ctx.getTransform();
      ctx.restore();
      const T = M0.inverse().multiply(Mt);
      const ik = Math.round((N - 1) * 0.5);
      const tp = (c) => c.map(([x, y]) => { const q = T.transformPoint({ x: CX + x, y }); return [q.x, q.y]; });
      let curves = [tp(HIP_CURVE_F), tp(HIP_CURVE_N)];
      const dd = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const lo = (c) => c[c.length - 1];
      if (dd(lo(curves[0]), L[0]) + dd(lo(curves[1]), Rr[0]) > dd(lo(curves[1]), L[0]) + dd(lo(curves[0]), Rr[0])) curves = [curves[1], curves[0]];
      [hipL, hipR] = curves;
      for (const [edge, c] of [[L, hipL], [Rr, hipR]]) {
        const hp = lo(c);
        const ko = edge[ik];
        for (let i = 0; i < ik; i++) {
          const t = i / ik;
          const k = 1 - t * t * (3 - 2 * t);
          edge[i] = [mix(edge[i][0], mix(hp[0], ko[0], t), k), mix(edge[i][1], mix(hp[1], ko[1], t), k)];
        }
      }
    }
    // (its hem bowing a little lower in the middle)
    const end = P[N - 1];
    const hem = [end[0] + dx * 0.8 * SC, end[1] + dy * 0.8 * SC];
    // (its hem's corners rounded off, never a point)
    const shape = [...hipL, ...L.slice(1, N - 1), mix2(L[N - 2], L[N - 1], 0.6), mix2(L[N - 1], hem, 0.4), hem, mix2(Rr[N - 1], hem, 0.4), mix2(Rr[N - 2], Rr[N - 1], 0.6), ...Rr.slice(1, N - 1).reverse(), ...[...hipR].reverse()];
    // (its edges drawn as smooth curves through the points, never straight runs with corners)
    const draw = () => smooth(ctx, shape);
    // (anything above her belt cut away in her hips' own frame, so no leg ever shows beside her waist; everywhere else
    // the leg is whole, a leg swinging out to the side included)
    ctx.save();
    const M0 = ctx.getTransform();
    enter(ctx, a, D, 'torso');
    ctx.beginPath();
    ctx.rect(-200, -200, 560, 520);
    ctx.rect(CX - 20, 30, 40, 41);
    ctx.setTransform(M0);
    ctx.clip('evenodd');
    draw();
    const near = side === 'N';
    paint(ctx, a, mode, near ? O.navy.sh : O.navy.deep);
    if (mode !== 'fill') {
      ctx.restore();
      return;
    }
    ctx.save();
    draw();
    ctx.clip();
    // lit across her whole lower body by one gradient (her hips' too), darker toward her far side
    const mid = P[Math.round(N * 0.6)];
    const w = W[Math.round(N * 0.6)];
    ctx.fillStyle = lowerGrad(ctx, a, D);
    ctx.fillRect(mid[0] - w * 3, P[0][1] - 40 * SC, w * 6, 120 * SC);
    // the pressed crease, the soft folds where the legs swing, a shade along its inner edge (where it meets the
    // other leg)
    const ci = Math.round(N * 0.3);
    const crease = P.slice(ci).map(([x, y], i) => [x + (near ? 1 : -1) * W[ci + i] * 0.08, y]);
    stroke(ctx, crease, rgbaOf(O.navy.dark, 0.55), 0.32 * SC);
    stroke(ctx, crease.map(([x, y]) => [x + 0.6 * SC, y]), rgbaOf(O.navy.hi, near ? 0.4 : 0.22), 0.4 * SC);
    // (L is the leg's left edge on screen, Rr its right: her near leg's inner edge is its left, her far leg's its right)
    const inner = (near ? L : Rr).slice(Math.round(N * 0.25));
    // (each eased in from nothing over its first stretch, never starting in a hard end where the legs overlap: the
    // part check's cloth rule, 2026-12-11)
    const easeIn = (pts, col, al) => {
      const q = pts[Math.min(pts.length - 1, 2)];
      const g = ctx.createLinearGradient(pts[0][0], pts[0][1], q[0], q[1]);
      g.addColorStop(0, rgbaOf(col, 0));
      g.addColorStop(1, rgbaOf(col, al));
      return g;
    };
    stroke(ctx, inner, easeIn(inner, O.navy.dark, 0.7), 1 * SC);
    if (near) {
      const hi = inner.map(([x, y]) => [x + 0.9 * SC, y]);
      stroke(ctx, hi, easeIn(hi, O.navy.hi, 0.3), 0.4 * SC);
    }
    for (const k of [0.72, 0.86]) {
      const i = Math.round((N - 1) * k);
      const p = P[i];
      stroke(ctx, [[p[0] - W[i] * 0.3, p[1] + 1.4 * SC], [p[0] - W[i] * 0.05, p[1] - 0.6 * SC], [p[0] + W[i] * 0.2, p[1] + 1 * SC]], rgbaOf(O.navy.dark, 0.35), 0.3 * SC);
    }
    // the hem's lilac edge
    // (along its rounded hem only, never cutting across the leg in a straight slash where a lifted hem overlaps the
    // other leg)
    stroke(ctx, [mix2(L[N - 2], L[N - 1], 0.8), mix2(L[N - 1], hem, 0.4), hem, mix2(Rr[N - 1], hem, 0.4), mix2(Rr[N - 2], Rr[N - 1], 0.8)], rgbaOf(O.trim, 0.6), 0.3 * SC);
    ctx.restore();
    ctx.restore();
  }

  // ---------- Sandals: gold straps over her toes, clear ice soles, little ice heels ----------
  function sandal(ctx, a, mode, D, side) {
    const fs = a.blShapes?.[`foot${side}`];
    if (!fs || mode !== 'fill') return;
    ctx.save();
    ctx.transform(...fs.M);
    const xs = fs.pts.map((p) => p[0]);
    const ys = fs.pts.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const y1 = Math.max(...ys);
    const y0 = Math.min(...ys);
    const len = x1 - x0;
    const hgt = y1 - y0;
    // the clear ice sole under her foot and the little heel at its back
    ctx.beginPath();
    ctx.roundRect(x0 + len * 0.02, y1 - hgt * 0.12, len * 0.98, hgt * 0.2, hgt * 0.1);
    ctx.fillStyle = rgbaOf(O.ice.base, 0.85);
    ctx.fill();
    ctx.strokeStyle = rgbaOf(O.ice.out, 0.8);
    ctx.lineWidth = hgt * 0.05;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(x0 + len * 0.04, y1 - hgt * 0.3, len * 0.2, hgt * 0.36, hgt * 0.08);
    ctx.fillStyle = rgbaOf(O.ice.lt, 0.9);
    ctx.fill();
    ctx.stroke();
    ell(ctx, x0 + len * 0.16, y1 - hgt * 0.18, len * 0.03, hgt * 0.08);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    // the gold strap across her toes, a tiny sun-gold stud on it
    const sx = x0 + len * 0.7;
    ctx.beginPath();
    ctx.moveTo(sx - len * 0.06, y0 + hgt * 0.25);
    ctx.quadraticCurveTo(sx + len * 0.04, y0 + hgt * 0.55, sx + len * 0.02, y1 - hgt * 0.08);
    ctx.lineTo(sx - len * 0.08, y1 - hgt * 0.08);
    ctx.quadraticCurveTo(sx - len * 0.06, y0 + hgt * 0.55, sx - len * 0.16, y0 + hgt * 0.3);
    ctx.closePath();
    ctx.fillStyle = flashed(a, O.gold.base);
    ctx.fill();
    ctx.strokeStyle = rgbaOf(O.gold.out, 0.75);
    ctx.lineWidth = hgt * 0.04;
    ctx.stroke();
    ell(ctx, sx - len * 0.05, y0 + hgt * 0.5, len * 0.035, len * 0.035);
    ctx.fillStyle = O.gold.hi;
    ctx.fill();
    ctx.restore();
  }

  return { coat, fur, torsoWear, neckBand, trouserLeg, sandal };
}
