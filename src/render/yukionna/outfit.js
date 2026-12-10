// The new Yuki-onna's clothes (2026-12-10, the full remake; same character as before, every drawing new): a snow woman
// secretly on holiday.
//   kimono  pale snow-blue silk (not white: her skin is snow white, so the biggest garment keeps apart from it), a few
//           low-contrast snowflakes and little suns on it; its summer lining coral, showing at the collar, the sleeve
//           mouths, the front edge and the hem; under it a white under-collar in the V of her collar
//   obi     sea teal with soft white waves, a coral band peeking over it, a gold cord tied round it with the little sun
//           clasp; a butterfly bow behind
//   sleeves long furisode sleeves, each hanging from her forearm in a deep bag that swings after her arm
//   skirt   the kimono's skirt from her hips to a hem on springs, the hem pouring away into soft frost mist: she has no
//           feet, she floats
//   fan     a folding fan painted with a summer sea and a sun, held in one hand
// Everything is drawn on her rig's own shapes this frame, so it moves with her. Units: inside a bone (enter) the base's
// kid box (the spirit: neck base 69.8, shoulders 74.9 at +-9.3, chest 83.4, waist 90 at +-7.6, hips 98.6 at +-9.8,
// ground 146, middle x 80); the sleeves and the mist in the rig's own space.
import { apply, invM, rippleK, hemWeight, hemState } from '../bossart/cloth.js';

const TAU = Math.PI * 2;
const CX = 80;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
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
const stroke = (ctx, pts, col, w) => {
  curve(ctx, pts);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
};
// a band of colour along a line, `w` wide, fading at both ends (so it never ends in a cut sliver)
function band(ctx, pts, col, al, w) {
  const a0 = pts[0];
  const b0 = pts[pts.length - 1];
  const g = ctx.createLinearGradient(a0[0], a0[1], b0[0], b0[1]);
  g.addColorStop(0, rgbaOf(col, 0));
  g.addColorStop(0.25, rgbaOf(col, al));
  g.addColorStop(0.75, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  stroke(ctx, pts, g, w);
}

export const O = {
  kim: { hi: '#ffffff', lt: '#f2f6ff', base: '#dfe7fb', sh: '#c2ccf0', deep: '#a2a9dc', ink: '#8a8cc6' },
  lin: { lt: '#ffc4b2', base: '#ff917a', sh: '#e66d5a', ink: '#c2544c' },
  juban: '#fbfcff',
  obi: { lt: '#86dae6', base: '#3fb3c9', sh: '#2989a7', deep: '#1c6487', wave: '#c4f0f6', ink: '#1d5e7c' },
  gold: { lt: '#fff1b4', base: '#f6c34c', sh: '#cc902a', ink: '#99691e' },
  flake: '#a9bdf0',
  sun: '#ffb08a',
  mist: { hi: '#ffffff', base: '#eef5ff', sh: '#cfdff6' },
  fan: { rib: '#efd3a2', ribD: '#c69c62', ribInk: '#9a7240', sky: '#d2f0ff', sea: '#4fb6e6', seaD: '#2c86c6', foam: '#ffffff', sun: '#ff9a6c', sunL: '#ffd2a0', ink: '#3c78a8' },
};

// ---------- her skirt: from her hips to a hem on springs (torso frame) ----------
const SK_TOP = 93;
const HEM_Y = 130;
const HEM_N = 7;
// (the hem: the back flared a little out behind her, the front edge where the kimono's overlap ends)
const HEM_X = Array.from({ length: HEM_N }, (_, i) => mix(60.4, 97.6, i / (HEM_N - 1)));
const HEM_DY = HEM_X.map((x, i) => Math.sin((i / (HEM_N - 1)) * Math.PI) * 1.6);
const HEM_K = rippleK(HEM_N, 70, 44);

export function makeOutfit({ ink, lw }) {
  const paint = (ctx, a, mode, col, w = lw, inkCol = ink) => {
    if (mode === 'line') {
      ctx.lineWidth = w;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = inkCol;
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
  // (a point in a bone's kid units, in the rig's space, and back)
  const toRig = (a, D, bone, q) => {
    const p = D.J[D.PIV[bone]];
    return apply(a.blMat(bone), [(q[0] - p[0]) * D.SC, (q[1] - p[1]) * D.SC]);
  };
  const fromRig = (a, D, bone, r) => {
    const p = D.J[D.PIV[bone]];
    const q = apply(invM(a.blMat(bone)), r);
    return [q[0] / D.SC + p[0], q[1] / D.SC + p[1]];
  };
  const bodyPath = (ctx, a) => {
    const pts = a.blTorsoPts;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (const p of pts.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
  };
  // one cloth, one light: the kimono's gradient across her (lit from the upper right), the same in every piece
  const kimFill = (ctx, a, x0 = 64, x1 = 96) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, flashed(a, O.kim.sh));
    g.addColorStop(0.35, flashed(a, O.kim.base));
    g.addColorStop(0.8, flashed(a, O.kim.lt));
    g.addColorStop(1, flashed(a, O.kim.hi));
    return g;
  };
  // a little snowflake: six soft arms, each with a small V near its tip (low contrast: a motif, never a pattern
  // that fights her)
  const flake = (ctx, x, y, s, r, al) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.strokeStyle = rgbaOf(O.flake, al);
    ctx.lineWidth = s * 0.16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const an = (i / 6) * TAU;
      const c = Math.cos(an);
      const sn = Math.sin(an);
      ctx.moveTo(0, 0);
      ctx.lineTo(c * s, sn * s);
      for (const d of [-0.6, 0.6]) {
        ctx.moveTo(c * s * 0.6, sn * s * 0.6);
        ctx.lineTo(c * s * 0.6 + Math.cos(an + d) * s * 0.3, sn * s * 0.6 + Math.sin(an + d) * s * 0.3);
      }
    }
    ctx.stroke();
    ctx.restore();
  };
  const littleSun = (ctx, x, y, r, al) => {
    ctx.fillStyle = rgbaOf(O.sun, al);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = rgbaOf(O.sun, al * 0.8);
    ctx.lineWidth = r * 0.22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * TAU;
      ctx.moveTo(x + Math.cos(an) * r * 0.8, y + Math.sin(an) * r * 0.8);
      ctx.lineTo(x + Math.cos(an) * r * 1.1, y + Math.sin(an) * r * 1.1);
    }
    ctx.stroke();
  };

  // ---------- the skirt's cloth ----------
  function skirtCloth(a, D) {
    const st = (a.mo.ykCl ??= {});
    if (st.at === a.now && st.d) return st.d;
    const dt = Math.max(0, Math.min(0.05, st.at == null ? 0 : (a.now ?? 0) - st.at));
    st.at = a.now;
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    if (st.sx !== undefined && st.sx !== sx) for (const w of st.hem ?? []) if (w) (w.x = -w.x), (w.vx = -w.vx);
    st.sx = sx;
    const yk = a.yk ?? {};
    const L = HEM_Y - SK_TOP;
    const flare = yk.flare ?? 0;
    const lift = yk.hemLift ?? 0;
    const leash = 0.12 * L * D.SC;
    const d = [];
    for (let i = 0; i < HEM_N; i++) {
      const side = (i / (HEM_N - 1) - 0.5) * 2;
      // where it hangs in her torso's frame, flared out by a spin or a fling
      const c = [HEM_X[i] + side * flare * 6, HEM_Y + HEM_DY[i] - lift * L - flare * Math.abs(side) * 3];
      const carried = toRig(a, D, 'torso', c);
      // (straight down from the hips, in the rig's space)
      const top = toRig(a, D, 'torso', [HEM_X[i], SK_TOP]);
      const below = [top[0], top[1] + (L - lift * L) * D.SC];
      const tx = mix(carried[0], below[0], 0.35);
      const ty = mix(carried[1], below[1], 0.35);
      const w = hemWeight(hemState(st, 'hem', i, tx, ty), tx, ty, dt, HEM_K[i], { ratio: 0.5, leash, give: leash * 0.6 });
      const h = fromRig(a, D, 'torso', [w.x, w.y]);
      d.push([h[0] - HEM_X[i], h[1] - (HEM_Y + HEM_DY[i])]);
    }
    st.d = d;
    return d;
  }
  // Square to us as she turns (her drawing changes sides while she faces us, so what's drawn three-quarters must come
  // round to the middle first, or it jumps: tests/turns.test.js): her obi's clasp slides to the middle of her front,
  // her skirt's hem round under her (in three-quarters it hangs a little toward her back).
  const frontK = (a) => {
    const f = clamp(a.turnF ?? 0, 0, 1);
    return f * f * (3 - 2 * f);
  };
  const CLASP_X = 83.4;
  const claspX = (a) => CLASP_X + (CX - CLASP_X) * frontK(a);
  const HEM_FRONT = 1.1;
  const hemShift = (a) => HEM_FRONT * frontK(a);
  // (a point of the skirt moved with its hem: by the weights either side of it, the more the lower down; `dx` her hem
  // come round under her as she faces us)
  const warpOf = (d, dx = 0) => (p) => {
    const u = clamp((p[1] - SK_TOP) / (HEM_Y - SK_TOP), 0, 1.1);
    const w = u * u * (1.6 - 0.6 * u);
    const f = clamp(((p[0] - HEM_X[0]) / (HEM_X[HEM_N - 1] - HEM_X[0])) * (HEM_N - 1), 0, HEM_N - 1);
    const i = Math.min(HEM_N - 2, Math.floor(f));
    const t = f - i;
    return [p[0] + (mix(d[i][0], d[i + 1][0], t) + dx) * w, p[1] + mix(d[i][1], d[i + 1][1], t) * w];
  };
  // the skirt's outline: from her hips, swelling a little over them, falling to the hem (2026-12-11: its top starts
  // on her body's own outline and flares out from it evenly, its flare
  // growing steadily (a curve, no corner) down to the knees, so the kimono's edge
  // runs on round the waist with no corner where the top and the skirt meet: the part check's garment rule)
  const SKIRT = () => [
    [70.3, SK_TOP], [89.7, SK_TOP], [89.85, 96], [90.15, 98.6], [90.7, 102], [91.6, 106], [92.8, 110], [95.4, 121], [HEM_X[6], HEM_Y + HEM_DY[6]],
    ...HEM_X.slice(1, 6).reverse().map((x, j) => [x, HEM_Y + HEM_DY[5 - j]]),
    [HEM_X[0], HEM_Y + HEM_DY[0]], [63.6, 121], [67.2, 110], [68.4, 106], [69.3, 102], [69.85, 98.6], [70.15, 96],
  ];
  function skirt(ctx, a, mode, D) {
    const W = warpOf(skirtCloth(a, D), hemShift(a));
    const S = SKIRT().map(W);
    ctx.save();
    enter(ctx, a, D, 'torso');
    smooth(ctx, S);
    paint(ctx, a, mode, kimFill(ctx, a), lw, O.kim.ink);
    if (mode === 'fill') {
      ctx.save();
      smooth(ctx, S);
      ctx.clip();
      // deeper toward the hem and at the back, where it turns away
      const vg = ctx.createLinearGradient(0, SK_TOP, 0, HEM_Y + 2);
      vg.addColorStop(0, rgbaOf(O.kim.sh, 0));
      vg.addColorStop(1, rgbaOf(O.kim.sh, 0.4));
      ctx.fillStyle = vg;
      ctx.fillRect(56, SK_TOP - 2, 50, 44);
      // (and in shade down her far side, where it turns away from the light: so her far sleeve, hanging beside it in the
      // same shade, meets it as one cloth, with no step of colour)
      // (soft: many faint strokes along the edge itself, wide to narrow, so the shade ramps in a little at a time)
      const farEdge = [[70.3, SK_TOP - 2], [70.15, 96], [69.85, 98.6], [69.3, 102], [68.4, 106], [67.2, 110], [63.6, 121], [HEM_X[0], HEM_Y + HEM_DY[0] + 2]].map(W);
      for (let k = 16; k >= 1; k--) stroke(ctx, farEdge, rgbaOf(O.kim.sh, 0.06), k * 0.75);
      // soft long folds falling from the hips, each a shade with a light beside it
      for (const [x0, x1, al] of [[73, 69.4, 0.45], [79, 78.4, 0.35], [85, 88.8, 0.3]]) {
        const pts = [[x0, SK_TOP + 6], [mix(x0, x1, 0.5), 112], [x1, HEM_Y - 1]].map(W);
        band(ctx, pts, O.kim.deep, al * 0.6, 1.4);
        band(ctx, pts.map(([x, y]) => [x + 1.4, y]), O.kim.hi, al, 1.2);
      }
      // the overlap's front edge, its coral lining showing in a thin line, from under her obi to the hem
      const edge = [[88.6, SK_TOP + 2], [90.6, 108], [92.6, 120], [94.4, HEM_Y + 1]].map(W);
      stroke(ctx, edge, flashed(a, O.lin.base), 0.9);
      stroke(ctx, edge.map(([x, y]) => [x - 0.6, y]), rgbaOf(O.kim.deep, 0.5), 0.4);
      // the hem's coral piping
      const hem = [HEM_X[0], ...HEM_X.slice(1)].map((x, i) => W([x, HEM_Y + HEM_DY[i] - 0.4]));
      stroke(ctx, hem, flashed(a, O.lin.base), 1.4);
      stroke(ctx, hem.map(([x, y]) => [x, y - 0.8]), rgbaOf(O.lin.lt, 0.7), 0.4);
      // her snowflakes and little suns, scattered low and sparse
      for (const [x, y, s, r] of [[72, 112, 1.9, 0.2], [84, 104, 1.5, 0.6], [89, 122, 1.8, 0.1], [69, 124, 1.5, 0.9], [80, 120, 1.4, 0.4]]) {
        const [px, py] = W([x, y]);
        flake(ctx, px, py, s, r, 0.75);
      }
      for (const [x, y] of [[77, 108], [86, 116], [74, 126]]) {
        const [px, py] = W([x, y]);
        littleSun(ctx, px, py, 1.1, 0.55);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- the kimono's top (chest frame, painted inside her body's outline) ----------
  // her collar: the left panel over the right (from us: the edge running down from her near shoulder to the V a
  // little past her middle), a coral band along each edge, the white under-collar in the V
  const V = [78.2, 85.4];
  const EDGE_TOP = [[84.8, 71.4], [82.6, 76.6], [80.2, 81.6], V];
  const EDGE_UNDER = [[75.2, 71.4], [76.8, 76.4], [78.6, 81.8], [80, 84.6]];
  function top(ctx, a, mode, D) {
    if (mode === 'line' || !a.blTorsoPts) return;
    ctx.save();
    bodyPath(ctx, a);
    ctx.clip();
    ctx.save();
    enter(ctx, a, D, 'chest');
    ctx.fillStyle = kimFill(ctx, a);
    // (down to just under the obi's lower edge, tucked behind it: below the obi only the skirt shows, so no strip of the
    // top's flat colour peeks out between them (the part check, 2026-12-11); the skirt starts higher, under it)
    ctx.fillRect(56, 60, 50, 34.8);
    // the shade under her chest and at her far side
    const sg = ctx.createLinearGradient(0, 78, 0, 92);
    sg.addColorStop(0, rgbaOf(O.kim.sh, 0));
    sg.addColorStop(1, rgbaOf(O.kim.sh, 0.35));
    ctx.fillStyle = sg;
    ctx.fillRect(56, 78, 50, 16);
    // the V of her collar: the white under-collar, then the coral eri along both edges
    smooth(ctx, [[75.2, 69.6], [84.8, 69.6], ...EDGE_TOP.slice(1), [79.4, 85.4], ...EDGE_UNDER.slice(0, 3).reverse()]);
    ctx.fillStyle = flashed(a, O.juban);
    ctx.fill();
    stroke(ctx, EDGE_UNDER.map(([x, y]) => [x - 0.4, y]), flashed(a, O.lin.base), 1.5);
    stroke(ctx, EDGE_TOP.map(([x, y]) => [x + 0.5, y]), flashed(a, O.lin.base), 1.6);
    stroke(ctx, EDGE_TOP.map(([x, y]) => [x + 1.3, y + 0.1]), rgbaOf(O.kim.deep, 0.55), 0.35);
    stroke(ctx, EDGE_TOP.map(([x, y]) => [x + 0.1, y - 0.1]), rgbaOf(O.lin.lt, 0.8), 0.35);
    // two soft folds from the shoulders down into the obi
    band(ctx, [[72.4, 75], [73.2, 80], [74.6, 86]], O.kim.deep, 0.3, 1.2);
    band(ctx, [[87.6, 75], [86.6, 80], [85.6, 86]], O.kim.hi, 0.6, 1.2);
    flake(ctx, 86.4, 79.4, 1.2, 0.3, 0.55);
    ctx.restore();
    ctx.restore();
  }
  // ---------- the obi (waist frame, inside her outline) ----------
  const OBI_T = 86.4;
  const OBI_B = 95.6;
  function obi(ctx, a, mode, D) {
    if (mode === 'line' || !a.blTorsoPts) return;
    ctx.save();
    bodyPath(ctx, a);
    ctx.clip();
    ctx.save();
    enter(ctx, a, D, 'waistB');
    // the coral obiage peeking over it
    smooth(ctx, [[60, OBI_T - 1.4], [80, OBI_T - 1.9], [100, OBI_T - 1.4], [100, OBI_T + 1], [60, OBI_T + 1]]);
    ctx.fillStyle = flashed(a, O.lin.lt);
    ctx.fill();
    const g = ctx.createLinearGradient(64, 0, 96, 0);
    g.addColorStop(0, flashed(a, O.obi.deep));
    g.addColorStop(0.35, flashed(a, O.obi.sh));
    g.addColorStop(0.8, flashed(a, O.obi.base));
    g.addColorStop(1, flashed(a, O.obi.lt));
    ctx.fillStyle = g;
    ctx.fillRect(58, OBI_T, 46, OBI_B - OBI_T);
    // its soft white waves, two rows, and its edges
    ctx.save();
    ctx.beginPath();
    ctx.rect(58, OBI_T, 46, OBI_B - OBI_T);
    ctx.clip();
    for (const [y, x0] of [[OBI_T + 3, 62], [OBI_T + 7.2, 65.4]]) {
      for (let x = x0; x < 100; x += 6.8) {
        ctx.beginPath();
        ctx.arc(x, y + 1.2, 2.4, Math.PI * 1.1, Math.PI * 1.9);
        ctx.strokeStyle = rgbaOf(O.obi.wave, 0.55);
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }
    }
    ctx.restore();
    stroke(ctx, [[58, OBI_T + 0.3], [102, OBI_T + 0.3]], rgbaOf(O.obi.lt, 0.7), 0.4);
    stroke(ctx, [[58, OBI_B - 0.3], [102, OBI_B - 0.3]], rgbaOf(O.obi.deep, 0.7), 0.5);
    // the gold cord round its middle, and the little sun clasp at her front
    stroke(ctx, [[58, 91.2], [80, 91.6], [102, 91.2]], flashed(a, O.gold.sh), 0.9);
    stroke(ctx, [[58, 90.9], [80, 91.3], [102, 90.9]], rgbaOf(O.gold.lt, 0.8), 0.35);
    const sx = claspX(a);
    const sy = 91.4;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const an = (i / 16) * TAU;
      const r = i % 2 ? 1.65 : 2.2;
      ctx.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r);
    }
    ctx.closePath();
    ctx.fillStyle = flashed(a, O.gold.base);
    ctx.fill();
    ctx.strokeStyle = O.gold.ink;
    ctx.lineWidth = 0.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy, 1.15, 0, TAU);
    const sg = ctx.createRadialGradient(sx + 0.3, sy - 0.4, 0, sx, sy, 1.2);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(0.5, flashed(a, O.gold.lt));
    sg.addColorStop(1, flashed(a, O.gold.base));
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  // ---------- the bow behind her (torso frame, under everything): a butterfly bow, its loops peeking out at her back ----------
  function bow(ctx, a, mode, D) {
    ctx.save();
    enter(ctx, a, D, 'waistB');
    const swing = (a.yk?.bow ?? 0) * 3;
    const loops = [
      [[71, 88], [64.4, 83.6 + swing * 0.3], [61.8, 86.4 + swing * 0.4], [63.4, 91], [70, 92]],
      [[71, 92], [63.8, 94 + swing * 0.5], [62.4, 98.4 + swing * 0.7], [65.6, 100], [71.4, 95]],
    ];
    for (const L of loops) {
      smooth(ctx, L);
      paint(ctx, a, mode, O.obi.base, lw, O.obi.ink);
      if (mode === 'fill') {
        smooth(ctx, L);
        ctx.save();
        ctx.clip();
        const g = ctx.createLinearGradient(62, 0, 71, 0);
        g.addColorStop(0, flashed(a, O.obi.sh));
        g.addColorStop(1, flashed(a, O.obi.deep));
        ctx.fillStyle = g;
        ctx.fillRect(58, 80, 16, 24);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- the sleeves: each on its arm, its bag hanging from the forearm on springs (rig space) ----------
  // In the rig's space: E the elbow, W the wrist; the sleeve covers the arm from the shoulder; the bag hangs straight
  // down from under the forearm, its two lower corners on their own springs, so it swings after the arm and flies out
  // when she flings it.
  const SLEEVE_LEN = 22;
  function sleeveCloth(a, D, side) {
    const st = (a.mo.ykSl ??= {});
    const key = `s${side}`;
    const S = (st[key] ??= {});
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    if (S.sx !== undefined && S.sx !== sx) for (const w of S.c ?? []) if (w) (w.x = -w.x), (w.vx = -w.vx);
    S.sx = sx;
    if (S.at === a.now && S.pts) return S.pts;
    const dt = Math.max(0, Math.min(0.05, S.at == null ? 0 : (a.now ?? 0) - S.at));
    S.at = a.now;
    const up = `arm${side}u`;
    const fo = `arm${side}f`;
    const sh = D.loc(`sh${side}`, up);
    const el = D.loc(`el${side}`, fo);
    const wr = D.loc(`wr${side}`, fo);
    const at = (bone, p) => apply(a.blMat(bone), p);
    const Sh = at(up, sh);
    const E = at(fo, el);
    const Wr = at(fo, wr);
    // the forearm's direction and its underside
    const dx = Wr[0] - E[0];
    const dy = Wr[1] - E[1];
    const l = Math.hypot(dx, dy) || 1;
    const ux = dx / l;
    const uy = dy / l;
    const fling = a.yk?.[`sl${side}`] ?? 0;
    const len = SLEEVE_LEN * D.SC * (1 - Math.min(0.5, Math.abs(fling) * 0.3));
    const leash = 0.35 * len;
    // its corners' rest: straight down from the forearm's two ends, pushed along the forearm by a fling
    const goals = [[E[0] + fling * ux * len * 0.6, E[1] + len * 0.82], [Wr[0] + fling * ux * len * 0.8, Wr[1] + len]];
    S.c ??= [];
    const c = goals.map((g, i) => {
      const w = (S.c[i] ??= { x: g[0], y: g[1], vx: 0, vy: 0 });
      return hemWeight(w, g[0], g[1], dt, i ? 52 : 64, { ratio: 0.55, leash, give: leash * 0.6 });
    });
    const W = 2.9 * D.SC;
    // the outline, round from the shoulder's top along the arm to the cuff, down the bag and back up under the arm
    const nx = -uy;
    const ny = ux;
    const s0 = Math.sign(ny) || 1;
    const topE = [E[0] - nx * W * s0, E[1] - ny * W * s0];
    const topW = [Wr[0] - nx * W * s0 * 1.25 + ux * W * 0.4, Wr[1] - ny * W * s0 * 1.25 + uy * W * 0.4];
    const mouthB = [Wr[0] + nx * W * s0 * 1.1 + ux * W * 0.5, Wr[1] + ny * W * s0 * 1.1 + uy * W * 0.5];
    const cW = [c[1].x, c[1].y];
    const cE = [c[0].x, c[0].y];
    S.pts = { Sh, E, Wr, topE, topW, mouthB, cW, cE, W, ux, uy, nx: nx * s0, ny: ny * s0 };
    return S.pts;
  }
  const sleevePath = (ctx, P) => {
    const { Sh, topE, topW, mouthB, cW, cE, W, nx, ny } = P;
    const shTop = [Sh[0] - nx * W * 1.1, Sh[1] - ny * W * 1.1 - W * 0.3];
    const shBack = [Sh[0] + nx * W * 1.1, Sh[1] + ny * W * 1.1];
    smooth(ctx, [shTop, [mix(shTop[0], topE[0], 0.5), mix(shTop[1], topE[1], 0.5)], topE, topW, mouthB, [mix(mouthB[0], cW[0], 0.6), mix(mouthB[1], cW[1], 0.6)], cW, [mix(cW[0], cE[0], 0.5), Math.max(cW[1], cE[1]) + W * 0.5], cE, [mix(cE[0], shBack[0], 0.6), mix(cE[1], shBack[1], 0.6)], shBack]);
  };
  function sleeve(ctx, a, mode, D, side) {
    const P = sleeveCloth(a, D, side);
    ctx.save();
    sleevePath(ctx, P);
    if (mode === 'line') {
      ctx.lineWidth = lw * D.SC;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.kim.ink;
      ctx.stroke();
    } else {
      // (the same light as the rest of the kimono: brighter on her near sleeve, the far one in shade)
      const far = side === 'F';
      const g = ctx.createLinearGradient(P.Sh[0], P.Sh[1], P.cW[0], P.cW[1]);
      g.addColorStop(0, flashed(a, far ? O.kim.base : O.kim.lt));
      g.addColorStop(0.6, flashed(a, far ? O.kim.sh : O.kim.base));
      // (the far one's foot only as deep as the shade down her skirt's far side, beside it: one cloth, no step)
      g.addColorStop(1, flashed(a, O.kim.sh));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      sleevePath(ctx, P);
      ctx.clip();
      const k = D.SC;
      // the coral lining in the sleeve's mouth, and a coral edge down the bag's open side
      ctx.beginPath();
      ctx.ellipse((P.topW[0] + P.mouthB[0]) / 2, (P.topW[1] + P.mouthB[1]) / 2, Math.hypot(P.topW[0] - P.mouthB[0], P.topW[1] - P.mouthB[1]) * 0.5, P.W * 0.55, Math.atan2(P.mouthB[1] - P.topW[1], P.mouthB[0] - P.topW[0]), 0, TAU);
      ctx.fillStyle = flashed(a, O.lin.sh);
      ctx.fill();
      stroke(ctx, [P.mouthB, [mix(P.mouthB[0], P.cW[0], 0.6), mix(P.mouthB[1], P.cW[1], 0.6)], P.cW], flashed(a, O.lin.base), 1.3 * k);
      // the fold where the bag hangs from the arm, and a soft light down its middle
      band(ctx, [P.E, [mix(P.E[0], P.cE[0], 0.5) + P.W * 0.4, mix(P.E[1], P.cE[1], 0.5)], [mix(P.Wr[0], P.cW[0], 0.75), mix(P.Wr[1], P.cW[1], 0.75)]], O.kim.deep, 0.35, 1.6 * k);
      band(ctx, [[mix(P.E[0], P.Wr[0], 0.5), mix(P.E[1], P.Wr[1], 0.5) + P.W * 1.2], [mix(P.cE[0], P.cW[0], 0.5), mix(P.cE[1], P.cW[1], 0.5) - P.W]], O.kim.hi, far ? 0.25 : 0.5, 1.6 * k);
      // the hem's coral piping along its bottom
      stroke(ctx, [P.cE, [mix(P.cE[0], P.cW[0], 0.5), Math.max(P.cE[1], P.cW[1]) + P.W * 0.35], P.cW].map(([x, y]) => [x, y - 0.5 * k]), flashed(a, O.lin.base), 1.2 * k);
      // a snowflake on the bag
      flake(ctx, mix(P.E[0], P.cW[0], 0.55), mix(P.E[1], P.cW[1], 0.55), 1.6 * k, 0.4, far ? 0.4 : 0.7);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- her mist: soft frost pouring from under her hem, streaming out behind (rig space, under everything) ----------
  function mist(ctx, a, D) {
    const k = D.SC;
    const yk = a.yk ?? {};
    // (a carried clock of her own, never time times a changing speed)
    const ph = a.mo.ykMistPh ?? 0;
    const trail = clamp(yk.trail ?? 0, -1, 1);
    const swell = 1 + (yk.mist ?? 0);
    // one soft pool under her whole hem: wide overlapping puffs, close enough to melt into one cloud
    const POOL = [[94, 0.2, 6], [88, 1.2, 7], [82, 1.8, 7.6], [76, 2, 7.6], [70, 1.6, 7.2], [64, 1, 6.6]];
    POOL.forEach(([hx, dy, r0], i) => {
      const p = toRig(a, D, 'torso', [hx, HEM_Y + 1.6 + dy + Math.sin(ph * TAU + i * 1.3) * 0.5]);
      const r = r0 * k * swell * (1 + Math.sin(ph * TAU * 0.8 + i * 2.1) * 0.05);
      const g = ctx.createRadialGradient(p[0], p[1] - r * 0.2, 0, p[0], p[1], r * 1.3);
      g.addColorStop(0, rgbaOf(O.mist.hi, 0.6));
      g.addColorStop(0.45, rgbaOf(O.mist.base, 0.4));
      g.addColorStop(1, rgbaOf(O.mist.sh, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], r * 1.4, r * 0.8, 0, 0, TAU);
      ctx.fill();
    });
    // and a soft streak pouring off behind her, one smooth tapering ribbon (longer as she glides), fading out
    const len = 22 + Math.abs(trail) * 16;
    const N = 8;
    // (three layers, each narrower and on top of the last: an edge that fades instead of a cut one)
    for (const [wk, al] of [[1.3, 0.2], [0.85, 0.24], [0.45, 0.28]]) {
      const upper = [];
      const lower = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const x = 66 - u * len * (0.7 + wk * 0.25);
        const y = HEM_Y + 1.6 + u * 2.4 + Math.sin(ph * TAU - u * 4) * 1.2 * u;
        const half = ((1 - u) * (1 - u * 0.3) * 3.4 * swell + 0.2) * wk;
        upper.push(toRig(a, D, 'torso', [x, y - half]));
        lower.push(toRig(a, D, 'torso', [x, y + half * 0.8]));
      }
      const pts = [...upper, ...lower.reverse()];
      const lg = ctx.createLinearGradient(...pts[0], ...pts[N]);
      lg.addColorStop(0, rgbaOf(O.mist.hi, al));
      lg.addColorStop(0.5, rgbaOf(O.mist.base, al * 0.55));
      lg.addColorStop(1, rgbaOf(O.mist.sh, 0));
      smooth(ctx, pts);
      ctx.fillStyle = lg;
      ctx.fill();
    }
  }

  // ---------- her fan: a folding fan painted with a summer sea and a sun (in the holding hand's frame) ----------
  // open 0 shut .. 1 spread; turn its angle (radians, 0 pointing up from the hand)
  function fan(ctx, a, mode, D, side) {
    const yk = a.yk ?? {};
    const open = clamp(yk.fanOpen ?? 1, 0, 1);
    const hand = `hand${side}`;
    const wr = D.loc(`wr${side}`, hand);
    ctx.save();
    D.frame(ctx, a, hand);
    // the rivet in her grip, a little below the wrist
    const k = D.SC;
    ctx.translate(wr[0] + 0.6 * k, wr[1] + 3.6 * k);
    ctx.rotate((yk.fanTurn ?? 0) - 0.35);
    const R = 11.5 * k;
    const r0 = 3.4 * k;
    const spread = mix(0.12, 1.9, open);
    const a0 = -Math.PI / 2 - spread / 2;
    const a1 = -Math.PI / 2 + spread / 2;
    // the leaf
    const leaf = () => {
      ctx.beginPath();
      ctx.arc(0, 0, R, a0, a1);
      ctx.arc(0, 0, r0, a1, a0, true);
      ctx.closePath();
    };
    leaf();
    if (mode === 'line') {
      ctx.lineWidth = lw * k;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.fan.ink;
      ctx.stroke();
    } else {
      // the painting: sky above a summer sea, a sun low over it, a curl of white foam
      const g = ctx.createRadialGradient(0, 0, r0, 0, 0, R);
      g.addColorStop(0, flashed(a, O.fan.seaD));
      g.addColorStop(0.45, flashed(a, O.fan.sea));
      g.addColorStop(0.62, flashed(a, O.fan.sky));
      g.addColorStop(1, flashed(a, O.fan.sky));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      leaf();
      ctx.clip();
      if (open > 0.3) {
        const sa = -Math.PI / 2 + spread * 0.18;
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * R * 0.72, Math.sin(sa) * R * 0.72, 2 * k, 0, TAU);
        const sg = ctx.createRadialGradient(Math.cos(sa) * R * 0.72, Math.sin(sa) * R * 0.72, 0, Math.cos(sa) * R * 0.72, Math.sin(sa) * R * 0.72, 2 * k);
        sg.addColorStop(0, flashed(a, O.fan.sunL));
        sg.addColorStop(1, flashed(a, O.fan.sun));
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.6, a0, a1);
        ctx.strokeStyle = rgbaOf(O.fan.foam, 0.8);
        ctx.lineWidth = 0.6 * k;
        ctx.stroke();
      }
      // its folds: the ribs showing through, light and shade in turn
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const an = mix(a0, a1, i / n);
        ctx.beginPath();
        ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0);
        ctx.lineTo(Math.cos(an) * R, Math.sin(an) * R);
        ctx.strokeStyle = i % 2 ? rgbaOf('#ffffff', 0.35) : rgbaOf(O.fan.seaD, 0.25);
        ctx.lineWidth = 0.3 * k;
        ctx.stroke();
      }
      ctx.restore();
      // the guard ribs and the rivet
      for (const an of [a0, a1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(an) * R * 1.02, Math.sin(an) * R * 1.02);
        ctx.strokeStyle = flashed(a, O.fan.ribD);
        ctx.lineWidth = 0.9 * k;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 0.8 * k, 0, TAU);
      ctx.fillStyle = flashed(a, O.gold.base);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- her neck: the soft cool shadow her chin and hair cast on it (neck frame, inside the neck) ----------
  function neck(ctx, a, mode, D) {
    if (mode === 'line') return;
    ctx.save();
    enter(ctx, a, D, 'neckB');
    ctx.beginPath();
    ctx.rect(77.6, 60, 6.2, 14);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 68.6, 0, 73.4);
    g.addColorStop(0, rgbaOf(O.kim.deep, 0.6));
    g.addColorStop(0.5, rgbaOf(O.kim.sh, 0.35));
    g.addColorStop(1, rgbaOf(O.kim.sh, 0));
    ctx.fillStyle = g;
    ctx.fillRect(77.6, 60, 6.2, 14);
    ctx.restore();
  }

  // ---------- her moves' effects (drawn in her torso's frame, kid units, her front at +x) ----------
  // (cute and soft: smooth flowing curls of cold air and little snowflakes, never spiky)
  // a soft tapering curl of air: along `pts`, `w` wide at its head, thinning to nothing at its tail
  function curl(ctx, pts, w, col, al) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const u = (i + 1) / n;
      ctx.beginPath();
      ctx.moveTo(...pts[i]);
      ctx.lineTo(...pts[i + 1]);
      ctx.strokeStyle = rgbaOf(col, al * u);
      ctx.lineWidth = w * (0.15 + 0.85 * u);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  // (a point along a spiral: travelling out from `o` along +x by `d`, curling round at its end)
  const spiral = (o, d, lift, turns, r, n = 14) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n;
      const along = d * Math.min(1, u / 0.7);
      const cu = Math.max(0, (u - 0.7) / 0.3);
      const an = -Math.PI / 2 + cu * turns * TAU;
      return [o[0] + along + (cu > 0 ? Math.cos(an) * r * cu : 0), o[1] + lift * u * u + (cu > 0 ? (Math.sin(an) + 1) * r * cu : 0)];
    });
  function fx(ctx, a, D) {
    const list = a.ykFx;
    if (!list?.length) return;
    const T = a.ykHold ?? 'N';
    const handAt = (X) => fromRig(a, D, 'torso', apply(a.blMat(`hand${X}`), [0, 0]));
    ctx.save();
    enter(ctx, a, D, 'torso');
    for (const f of list) {
      if (f.k === 'gust') {
        // three curls of cool air swept off her fan, rolling out ahead of her, and a few snowflakes tumbling in them
        const p = clamp(f.T / 0.75, 0, 1);
        const o = handAt(T);
        const al = Math.sin(Math.PI * Math.min(1, p * 1.4)) * (1 - p * 0.4);
        [[-3, 0], [0, 0.6], [3.4, 1.2]].forEach(([dy, lag], i) => {
          const q = clamp(p * 1.15 - lag * 0.12, 0, 1);
          if (q <= 0) return;
          const pts = spiral([o[0] + 2, o[1] + dy], 8 + q * 26, dy * 0.4, 0.8, 2.4 + i * 0.5);
          const cut = Math.max(2, Math.round(pts.length * Math.min(1, q * 1.3)));
          const seg = pts.slice(Math.max(0, cut - 10), cut);
          // (a cool blue edge under a white core: it reads on snow and on a pale wall alike)
          curl(ctx, seg, 4 - i * 0.5, '#7fbcf0', al * 0.7);
          curl(ctx, seg, 2.2 - i * 0.3, '#ffffff', al);
        });
        for (let i = 0; i < 4; i++) {
          const q = clamp(p * 1.2 - i * 0.08, 0, 1);
          flake(ctx, o[0] + 6 + q * (18 + i * 5), o[1] - 4 + i * 2.6 + Math.sin(q * 6 + i) * 1.6, 2.3, q * 4 + i, al);
        }
      } else if (f.k === 'swat') {
        // a soft crescent of frosty light following her sleeve's swing
        const p = clamp(f.T / 0.5, 0, 1);
        const o = handAt('N');
        const al = (1 - p) * 0.8;
        ctx.save();
        ctx.translate(o[0] - 4, o[1] + 2);
        for (const [rr, w, c] of [[13, 4.4, '#7fbcf0'], [13, 2, '#ffffff']]) {
          ctx.beginPath();
          ctx.arc(0, 0, rr + p * 3, -1.5 + p * 0.5, 0.7 + p * 0.5);
          ctx.strokeStyle = rgbaOf(c, al);
          ctx.lineWidth = w * (1 - p * 0.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
        for (let i = 0; i < 3; i++) flake(ctx, o[0] + 6 + i * 3 + p * 6, o[1] - 6 + i * 5 + p * 3, 2, i + p * 3, al);
      } else if (f.k === 'breath') {
        // her yawn breathed out at you: a soft cone of cold puffs from her mouth, snowflakes riding in it
        const p = clamp(f.T / 0.95, 0, 1);
        const m0 = fromRig(a, D, 'torso', toRig(a, D, 'head', [83.6, 64.6]));
        const al = Math.sin(Math.PI * Math.min(1, p * 1.25));
        for (let i = 0; i < 7; i++) {
          const q = clamp(p * 1.3 - i * 0.07, 0, 1);
          if (q <= 0) continue;
          const x = m0[0] + 3 + q * (30 + i * 2);
          const y = m0[1] + (i % 3 - 1) * q * 5 + Math.sin(q * 5 + i) * 1.2;
          const r = 2 + q * 5;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, rgbaOf('#ffffff', 0.9 * al * (1 - q * 0.5)));
          g.addColorStop(0.55, rgbaOf('#bfe0ff', 0.7 * al * (1 - q * 0.5)));
          g.addColorStop(0.85, rgbaOf('#8cc6f2', 0.45 * al * (1 - q * 0.5)));
          g.addColorStop(1, rgbaOf('#8cc6f2', 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x, y, r * 1.2, r * 0.85, 0, 0, TAU);
          ctx.fill();
        }
        for (let i = 0; i < 6; i++) {
          const q = clamp(p * 1.25 - i * 0.06, 0, 1);
          if (q <= 0) continue;
          flake(ctx, m0[0] + 4 + q * (26 + i * 4), m0[1] - 5 + (i * 2.3) % 10 + Math.sin(q * 7 + i * 2) * 1.5, 2.1 + (i % 2) * 0.6, q * 5 + i, al);
        }
      }
    }
    ctx.restore();
  }

  // ---------- her snow fumes: soft wisps of cold vapour always rising off her (torso frame, kid units) ----------
  // (the player, 2026-12-10: "just missing floating snow fumes". Each wisp a soft S of cold air, tapering at both ends,
  // born at her sleeves' mouths, her shoulders and her hem, drifting up and fading on its own carried clock; streaming
  // back behind her as she glides; a few tiny snow motes floating up with them. Some behind her, some in front.)
  // [x, y, which side: 0 behind / 1 in front]
  // (none in front of her face: the front ones start low, at her hem and out by her sleeve)
const FUMES = [[63, 124, 0], [72, 77, 0], [96, 122, 1], [104, 98, 1], [60, 104, 0], [99, 112, 1], [80, 128, 0]];
  // (one smooth shape, tapering to a point at both ends and fading toward them: never a run of round strokes, which
  // beads up into a string of balls)
  function wisp(ctx, pts, w, col, al) {
    const n = pts.length - 1;
    const L = [];
    const R = [];
    for (let i = 0; i <= n; i++) {
      const a0 = pts[Math.max(0, i - 1)];
      const b0 = pts[Math.min(n, i + 1)];
      const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
      const nx = -(b0[1] - a0[1]) / l;
      const ny = (b0[0] - a0[0]) / l;
      const h = (w / 2) * Math.sin(Math.PI * (i / n)) ** 0.8;
      L.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
      R.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
    }
    const g = ctx.createLinearGradient(...pts[0], ...pts[n]);
    g.addColorStop(0, rgbaOf(col, 0));
    g.addColorStop(0.3, rgbaOf(col, al));
    g.addColorStop(0.7, rgbaOf(col, al));
    g.addColorStop(1, rgbaOf(col, 0));
    curve(ctx, [...L, ...R.reverse()]);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  }
  function fumes(ctx, a, D, front) {
    const ph = a.mo?.ykFumePh ?? 0;
    const trail = clamp(a.yk?.trail ?? 0, 0, 1);
    ctx.save();
    enter(ctx, a, D, 'torso');
    FUMES.forEach(([x0, y0, side], i) => {
      if (side !== (front ? 1 : 0)) return;
      const p = (ph + i * 0.37) % 1;
      // (fading in as it's born, out as it rises)
      const al = Math.sin(Math.PI * p) ** 1.2 * 0.85;
      if (al < 0.02) return;
      const rise = p * 26;
      const back = p * (4 + trail * 16);
      const sway = Math.sin(p * 5 + i * 1.7) * 2.2;
      const len = 10 + p * 8;
      const pts = Array.from({ length: 9 }, (_, j) => {
        const u = j / 8;
        return [x0 - back + sway + Math.sin(u * Math.PI * 1.6 + i + p * 3) * 1.8 - u * trail * 4, y0 - rise - u * len];
      });
      wisp(ctx, pts, 5 + p * 2.4, '#8cc6f2', al * 0.5);
      wisp(ctx, pts, 2.6 + p * 1.4, '#ffffff', al);
      // a snow mote riding up beside it
      const mq = (p + 0.2) % 1;
      const mx = x0 - mq * (3 + trail * 14) + Math.sin(mq * 6 + i) * 2.4 + 2.5;
      const my = y0 - mq * 26;
      const ma = Math.sin(Math.PI * mq) * 0.85;
      ctx.fillStyle = rgbaOf('#8cc6f2', ma * 0.5);
      ctx.beginPath();
      ctx.arc(mx, my, 1.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgbaOf('#ffffff', ma);
      ctx.beginPath();
      ctx.arc(mx, my, 0.85, 0, TAU);
      ctx.fill();
    });
    ctx.restore();
  }

  // (for the part check: where a sleeve meets her body at the shoulder, top and underarm, and its cuff, in the rig's
  // space, as last drawn)
  const sleeveEnds = (a, side) => {
    const P = a.mo?.ykSl?.[`s${side}`]?.pts;
    if (!P) return null;
    const { Sh, W, nx, ny } = P;
    return { top: [Sh[0] - nx * W * 1.1, Sh[1] - ny * W * 1.1 - W * 0.3], pit: [Sh[0] + nx * W * 1.1, Sh[1] + ny * W * 1.1], cuff: P.Wr };
  };
  return { skirt, top, obi, bow, sleeve, mist, fan, neck, fx, fumes, claspX, hemShift, sleeveEnds };
}
