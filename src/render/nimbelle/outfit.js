// Nimbelle's clothes, her cloud and her umbrella (2026-12-12, step 2; the look agreed in words with the player):
//   coat     a raincoat-dress in soft periwinkle, A-line, buttoned down her front with sea-glass buttons (frosted
//            aqua pebbles with a glint), a stitched hem, two patch pockets with buttoned flaps, its front split a
//            little at the hem showing the cream lining
//   collar   a round cream collar, two soft flaps lying on her shoulders
//   sash     the bottle's own label tied round her waist: cream paper printed in periwinkle ink, "keep" in fancy script
//            over "UPRIGHT" in little capitals, a this-way-up arrow pair at each end; its two tails hang behind her
//            on springs
//   sleeves  long raincoat sleeves, a little bell at the wrist, cream cuffs turned back
//   cloud    her lower body: a soft grey-lilac raincloud, puffs over a flat dark rain-base, the coat's hem sinking
//            into it; a few gentle drops always drizzling from under it
//   umbrella a tiny umbrella held up over herself: periwinkle and cream panels, a scalloped edge, a sea-glass tip
//            and a wooden crook
// Everything is drawn on her rig's own shapes this frame, so it moves with her. Units: inside a bone (enter) the base's
// kid box (the spirit: neck base 69.8, shoulders 74.9 at +-9.3, chest 83.4, waist 90 at +-7.6, hips 98.6 at +-9.8,
// ground 146, middle x 80); the sleeves, the drizzle and the umbrella in the rig's own space.
import { apply, invM, rippleK, hemWeight, hemState } from '../bossart/cloth.js';

const TAU = Math.PI * 2;
const CX = 80;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const sm01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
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
const stroke = (ctx, pts, col, w, dash = null) => {
  curve(ctx, pts);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.stroke();
  if (dash) ctx.setLineDash([]);
};
// a band of colour along a line, `w` wide, fading at both ends (so it never ends in a cut sliver) and soft across
// (laid down in thin layers, wide to narrow, so it ramps in: a hard edge would read as a seam between pieces)
function band(ctx, pts, col, al, w) {
  const a0 = pts[0];
  const b0 = pts[pts.length - 1];
  const N = 12;
  for (let k = N; k >= 1; k--) {
    const g = ctx.createLinearGradient(a0[0], a0[1], b0[0], b0[1]);
    const ak = 1 - Math.pow(1 - al, 1 / N);
    g.addColorStop(0, rgbaOf(col, 0));
    g.addColorStop(0.25, rgbaOf(col, ak));
    g.addColorStop(0.75, rgbaOf(col, ak));
    g.addColorStop(1, rgbaOf(col, 0));
    stroke(ctx, pts, g, (w * 1.6 * k) / N);
  }
}
// the same, with no fade at its ends (a hem's turned band, running edge to edge)
function softLine(ctx, pts, col, al, w) {
  const N = 5;
  const ak = 1 - Math.pow(1 - al, 1 / N);
  for (let k = N; k >= 1; k--) stroke(ctx, pts, rgbaOf(col, ak), (w * 1.5 * k) / N);
}
function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export const O = {
  // (soft periwinkle: bluer and brighter than her grey-lilac cloud, so coat and cloud read apart at game size)
  coat: { hi: '#e6eaff', lt: '#c8cffa', base: '#a9b2ef', sh: '#8c95dc', deep: '#6d74c2', ink: '#545b9e', stitch: '#e2e6ff' },
  cream: { hi: '#fffdf7', lt: '#fff7e6', base: '#f6e9cc', sh: '#e2cda6', deep: '#c6aa80', ink: '#a08664' },
  glass: { hi: '#f6fffd', lt: '#c4efe5', base: '#8dd4c9', sh: '#5eb0ab', deep: '#3e888c', ink: '#356e76' },
  label: { paper: '#fcf4de', sh: '#e8d8b4', print: '#4e4f9c', ink: '#a08664' },
  // (her cloud: grey with lilac in it, a flat dark rain-base)
  cloud: { hi: '#f6f2fa', lt: '#e3dcee', base: '#c8bdd9', sh: '#a799c2', deep: '#7f71a2', ink: '#695e8e' },
  // (her storm: a slate rain-cloud, its glow a soft lemon flash)
  storm: { hi: '#c9c6dc', lt: '#a7a3c4', base: '#857fa8', sh: '#68628c', deep: '#4c4672', ink: '#3e3860', flash: '#fff4c2' },
  // (her rainbow at the end, soft and milky)
  bow: ['#f4a3b4', '#f8c79a', '#f6e8a0', '#b8e6b0', '#a8d2f2', '#c4b2ec'],
  drop: { edge: '#6f9ad6', lt: '#e8f4ff', mid: '#b8d8f8', deep: '#5c84c8' },
  wood: { lt: '#d9a77a', base: '#b27c53', sh: '#7d4f33', ink: '#5e3a26' },
};

// ---------- her coat's skirt: from under her sash to a hem on springs (torso frame) ----------
const SK_TOP = 93;
const HEM_Y = 117;
const HEM_N = 7;
const HEM_X = Array.from({ length: HEM_N }, (_, i) => mix(62.4, 97.6, i / (HEM_N - 1)));
const HEM_DY = HEM_X.map((x, i) => Math.sin((i / (HEM_N - 1)) * Math.PI) * 1.4);
const HEM_K = rippleK(HEM_N, 74, 46);

// ---------- the label's lettering: hand-drawn strokes, each glyph in its own em box (y down, 0 top .. 1 baseline) ----------
// "keep" in one running script line (x-height about .5, the k's loop up to 0, the p's tail down to 1.4)
const SCRIPT_KEEP = [
  [[-0.08, 0.98], [0.1, 0.62], [0.24, 0.18], [0.2, -0.02], [0.1, 0.06], [0.08, 0.5], [0.1, 1]],
  [[0.1, 0.74], [0.3, 0.5], [0.38, 0.58], [0.3, 0.7], [0.16, 0.74], [0.3, 0.8], [0.4, 0.98], [0.5, 0.9], [0.6, 0.76], [0.78, 0.62], [0.76, 0.46], [0.64, 0.44], [0.56, 0.62], [0.58, 0.9], [0.68, 1], [0.8, 0.94], [0.9, 0.76], [1.06, 0.62], [1.04, 0.46], [0.92, 0.44], [0.84, 0.62], [0.86, 0.9], [0.96, 1], [1.08, 0.94], [1.16, 0.7], [1.2, 0.5], [1.2, 1.4]],
  [[1.2, 0.66], [1.32, 0.48], [1.46, 0.56], [1.44, 0.86], [1.28, 0.98], [1.2, 0.9], [1.38, 1.02], [1.6, 0.96], [1.74, 0.82]],
];
const KEEP_W = 1.78;
// "UPRIGHT" in little capitals, [width, strokes]
const CAPS = {
  U: [0.6, [[[0, 0], [0, 0.66], [0.12, 0.94], [0.3, 1], [0.48, 0.94], [0.6, 0.66], [0.6, 0]]]],
  P: [0.54, [[[0, 1], [0, 0], [0.36, 0], [0.52, 0.1], [0.54, 0.26], [0.48, 0.42], [0.34, 0.5], [0, 0.5]]]],
  R: [0.58, [[[0, 1], [0, 0], [0.36, 0], [0.52, 0.1], [0.54, 0.26], [0.48, 0.42], [0.34, 0.5], [0, 0.5]], [[0.26, 0.5], [0.58, 1]]]],
  I: [0.12, [[[0.06, 0], [0.06, 1]]]],
  G: [0.62, [[[0.6, 0.16], [0.46, 0.02], [0.28, 0], [0.1, 0.1], [0, 0.34], [0, 0.66], [0.1, 0.9], [0.3, 1], [0.48, 0.96], [0.62, 0.82], [0.62, 0.56], [0.36, 0.56]]]],
  H: [0.56, [[[0, 0], [0, 1]], [[0.56, 0], [0.56, 1]], [[0, 0.5], [0.56, 0.5]]]],
  T: [0.6, [[[0, 0], [0.6, 0]], [[0.3, 0], [0.3, 1]]]],
};
const UPRIGHT = 'UPRIGHT';
const CAP_GAP = 0.2;
const UPRIGHT_W = [...UPRIGHT].reduce((w, c) => w + CAPS[c][0], 0) + CAP_GAP * (UPRIGHT.length - 1);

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
  // one cloth, one light: the coat's gradient across her (lit from the upper right), the same in every piece
  const coatFill = (ctx, a, x0 = 64, x1 = 96) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, flashed(a, O.coat.sh));
    g.addColorStop(0.35, flashed(a, O.coat.base));
    g.addColorStop(0.8, flashed(a, O.coat.lt));
    g.addColorStop(1, flashed(a, O.coat.hi));
    return g;
  };
  // Square to us as she turns (her drawing changes sides while she faces us, so what's drawn three-quarters comes
  // round to the middle first, or it jumps: tests/turns.test.js): her coat's front edge, buttons and label slide to the
  // middle of her front.
  const frontK = (a) => {
    const f = clamp(a.turnF ?? 0, 0, 1);
    return f * f * (3 - 2 * f);
  };
  const FRONT_X = 83.2;
  const frontX = (a) => FRONT_X + (CX - FRONT_X) * frontK(a);
  const HEM_FRONT = 1.1;
  const hemShift = (a) => HEM_FRONT * frontK(a);

  // a sea-glass button: a frosted aqua pebble, a little flat, deeper at its lower edge, a soft glint
  function button(ctx, a, x, y, r) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.35, r * 1.05, r * 0.8, 0, 0, TAU);
    ctx.fillStyle = rgbaOf(O.coat.deep, 0.4);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.86, -0.25, 0, TAU);
    const g = ctx.createRadialGradient(x + r * 0.3, y - r * 0.35, 0, x, y, r * 1.1);
    g.addColorStop(0, flashed(a, O.glass.lt));
    g.addColorStop(0.55, flashed(a, O.glass.base));
    g.addColorStop(1, flashed(a, O.glass.sh));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgbaOf(O.glass.deep, 0.75);
    ctx.lineWidth = r * 0.16;
    ctx.stroke();
    // (the light through it, caught at its lower edge, and the glint at its top)
    ctx.beginPath();
    ctx.ellipse(x - r * 0.15, y + r * 0.42, r * 0.5, r * 0.2, -0.1, 0, TAU);
    ctx.fillStyle = rgbaOf(O.glass.hi, 0.45);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + r * 0.32, y - r * 0.34, r * 0.24, r * 0.15, -0.5, 0, TAU);
    ctx.fillStyle = rgbaOf('#ffffff', 0.95);
    ctx.fill();
    ctx.restore();
  }

  // ---------- the skirt's cloth ----------
  function skirtCloth(a, D) {
    const st = (a.mo.nbCl ??= {});
    if (st.at === a.now && st.d) return st.d;
    const dt = Math.max(0, Math.min(0.05, st.at == null ? 0 : (a.now ?? 0) - st.at));
    st.at = a.now;
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    if (st.sx !== undefined && st.sx !== sx) for (const w of st.hem ?? []) if (w) (w.x = -w.x), (w.vx = -w.vx);
    st.sx = sx;
    const nw = a.nbw ?? {};
    const L = HEM_Y - SK_TOP;
    const flare = nw.flare ?? 0;
    const lift = nw.hemLift ?? 0;
    const leash = 0.12 * L * D.SC;
    const d = [];
    for (let i = 0; i < HEM_N; i++) {
      const side = (i / (HEM_N - 1) - 0.5) * 2;
      const c = [HEM_X[i] + side * flare * 5, HEM_Y + HEM_DY[i] - lift * L - flare * Math.abs(side) * 2.4];
      const carried = toRig(a, D, 'torso', c);
      const top = toRig(a, D, 'torso', [HEM_X[i], SK_TOP]);
      const below = [top[0], top[1] + (L - lift * L) * D.SC];
      const tx = mix(carried[0], below[0], 0.3);
      const ty = mix(carried[1], below[1], 0.3);
      const w = hemWeight(hemState(st, 'hem', i, tx, ty), tx, ty, dt, HEM_K[i], { ratio: 0.5, leash, give: leash * 0.6 });
      const h = fromRig(a, D, 'torso', [w.x, w.y]);
      d.push([h[0] - HEM_X[i], h[1] - (HEM_Y + HEM_DY[i])]);
    }
    st.d = d;
    return d;
  }
  // (a point of the skirt, or of the cloud it sinks into, moved with its hem: the more the lower down)
  const warpOf = (d, dx = 0) => (p) => {
    const u = clamp((p[1] - SK_TOP) / (HEM_Y - SK_TOP), 0, 1.6);
    const w = Math.min(1.25, u * u * (1.6 - 0.6 * Math.min(1, u)));
    const f = clamp(((p[0] - HEM_X[0]) / (HEM_X[HEM_N - 1] - HEM_X[0])) * (HEM_N - 1), 0, HEM_N - 1);
    const i = Math.min(HEM_N - 2, Math.floor(f));
    const t = f - i;
    return [p[0] + (mix(d[i][0], d[i + 1][0], t) + dx) * w, p[1] + mix(d[i][1], d[i + 1][1], t) * w];
  };
  // the skirt's outline: its top tucked up under her chest, its sides falling straight past her waist (a raincoat
  // hangs from the chest, it doesn't hug the waist: no dip in her outline where top and skirt meet, the part check's
  // garment rule), then flaring evenly (a curve, no corner) to the hem
  const SKIRT = () => [
    [70.2, 82], [89.8, 82], [90.2, 86], [90.2, 89], [90.2, 91.5], [90.25, 94], [90.35, 96.5], [90.6, 99], [91.2, 102], [92.4, 106], [94.4, 111], [HEM_X[6], HEM_Y + HEM_DY[6]],
    ...HEM_X.slice(1, 6).reverse().map((x, j) => [x, HEM_Y + HEM_DY[5 - j]]),
    [HEM_X[0], HEM_Y + HEM_DY[0]], [65.6, 111], [67.7, 106], [68.8, 102], [69.4, 99], [69.65, 96.5], [69.75, 94], [69.8, 91.5], [69.8, 89], [69.8, 86],
  ];
  // the hem's line itself (front to back), for its stitched band
  const HEM_LINE = () => HEM_X.map((x, i) => [x, HEM_Y + HEM_DY[i]]);
  // a patch pocket with a buttoned flap: its top edge at y, from x0, w wide
  function pocket(ctx, a, W, x0, y, w, lit) {
    const h = 6.2;
    const body = [[x0, y], [x0 + w, y], [x0 + w, y + h * 0.8], [x0 + w - w * 0.12, y + h], [x0 + w * 0.12, y + h], [x0, y + h * 0.8]].map(W);
    // (its shade where it stands off the coat, then the patch, a stitch round it)
    ctx.save();
    ctx.translate(-0.25, 0.45);
    smooth(ctx, body);
    ctx.fillStyle = rgbaOf(O.coat.deep, 0.35);
    ctx.fill();
    ctx.restore();
    smooth(ctx, body);
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    // (each in the coat's own turn: lightest toward her middle, darker toward the side the coat turns away on)
    g.addColorStop(0, flashed(a, lit ? O.coat.lt : O.coat.sh));
    g.addColorStop(1, flashed(a, lit ? O.coat.base : O.coat.base));
    ctx.fillStyle = g;
    ctx.fill();
    const ins = (p, k) => [mix(p[0], x0 + w / 2, k), mix(p[1], y + h / 2, k)];
    smooth(ctx, body.map((p) => ins(p, 0.16)));
    ctx.strokeStyle = rgbaOf(O.coat.stitch, 0.7);
    ctx.lineWidth = 0.22;
    ctx.setLineDash([0.55, 0.45]);
    ctx.stroke();
    ctx.setLineDash([]);
    // the flap over its mouth: a soft rounded tab, a shadow under it, its sea-glass button
    const flap = [[x0 - 0.3, y - 0.8], [x0 + w + 0.3, y - 0.8], [x0 + w + 0.2, y + 1.3], [x0 + w * 0.5, y + 2.5], [x0 - 0.2, y + 1.3]].map(W);
    ctx.save();
    ctx.translate(0, 0.55);
    smooth(ctx, flap);
    ctx.fillStyle = rgbaOf(O.coat.deep, 0.26);
    ctx.fill();
    ctx.restore();
    smooth(ctx, flap);
    ctx.fillStyle = flashed(a, lit ? O.coat.lt : O.coat.base);
    ctx.fill();
    const fl = [flap[0], flap[1]].map(([px, py]) => [px, py + 0.25]);
    stroke(ctx, [ins(fl[0], 0.1), ins(fl[1], 0.1)].map(([px]) => [px, fl[0][1]]), rgbaOf(O.coat.hi, 0.35), 0.3);
    const bp = W([x0 + w * 0.5, y + 1.2]);
    button(ctx, a, bp[0], bp[1], 0.85);
  }
  function skirt(ctx, a, mode, D) {
    const W = warpOf(skirtCloth(a, D), hemShift(a));
    const S = SKIRT().map(W);
    ctx.save();
    enter(ctx, a, D, 'torso');
    smooth(ctx, S);
    paint(ctx, a, mode, coatFill(ctx, a), lw, O.coat.ink);
    if (mode === 'fill') {
      ctx.save();
      smooth(ctx, S);
      ctx.clip();
      const fk = frontK(a);
      const fx = frontX(a);
      // deeper toward the hem, where the cloud's shade comes up onto it
      const vg = ctx.createLinearGradient(0, SK_TOP, 0, HEM_Y + 2);
      vg.addColorStop(0, rgbaOf(O.coat.sh, 0));
      vg.addColorStop(1, rgbaOf(O.coat.sh, 0.45));
      ctx.fillStyle = vg;
      ctx.fillRect(56, SK_TOP - 2, 50, 30);
      // (and in shade down her far side, soft: many faint strokes along the edge itself)
      const farEdge = [[69.8, SK_TOP - 2], [69.65, 96.5], [69.4, 99], [68.8, 102], [67.7, 106], [65.6, 111], [HEM_X[0], HEM_Y + HEM_DY[0] + 2]].map(W);
      for (let k = 14; k >= 1; k--) stroke(ctx, farEdge, rgbaOf(O.coat.sh, 0.06 * (1 - fk * 0.5)), k * 0.7);
      // soft long folds falling from the hips, each a shade with a light beside it
      // (a soft shade only: a light laid hard beside it reads as a seam)
      for (const [x0, x1, al] of [[73, 68.6, 0.3], [86.4, 91.6, 0.22]]) {
        band(ctx, [[x0, SK_TOP + 1], [mix(x0, x1, 0.5), 104], [x1, HEM_Y - 1]].map(W), O.coat.deep, al, 2.6);
      }
      // the hem: turned up and stitched, a deeper band with a light on its fold
      const hl = HEM_LINE();
      // (its shade ramping in down to the hem: a gradient, never a hard band)
      const hg = ctx.createLinearGradient(0, HEM_Y - 5.4, 0, HEM_Y + 1.6);
      hg.addColorStop(0, rgbaOf(O.coat.deep, 0));
      hg.addColorStop(0.55, rgbaOf(O.coat.deep, 0.16));
      hg.addColorStop(1, rgbaOf(O.coat.deep, 0.42));
      ctx.fillStyle = hg;
      ctx.fillRect(56, HEM_Y - 5.4, 50, 9);
      stroke(ctx, hl.map(([x, y]) => W([x, y - 2.5])), rgbaOf(O.coat.stitch, 0.75), 0.24, [0.6, 0.45]);

      // her pockets: the near one foreshortened in three-quarters, both the same as she faces us
      const fw = mix(0.52, 1, fk);
      pocket(ctx, a, W, fx - mix(13.4, 12.2, fk), 99.6, 7.6, false);
      pocket(ctx, a, W, fx + mix(4.3, 4.6, fk), 99.6, 7.6 * fw, true);
      // her coat's front edge: the overlap's shadow, its light, a stitch beside it, down to the hem
      const edge = [[fx + 0.6, SK_TOP], [fx + 0.9, 104], [fx + 1.3, HEM_Y + 1.2]];
      // (the overlap's edge: a clear dark line, the cloth's own sewn edge, with a soft light ramping in beside it)
      stroke(ctx, edge.map(([x, y]) => W([x - 0.2, y])), rgbaOf(O.coat.ink, 0.7), 0.4);
      band(ctx, edge.map(([x, y]) => W([x + 0.7, y])), O.coat.hi, 0.3, 0.8);
      stroke(ctx, edge.map(([x, y]) => W([x + 1.3, y])), rgbaOf(O.coat.stitch, 0.6), 0.2, [0.6, 0.45]);
      // two buttons down her skirt's front
      for (const y of [98.4, 104.8]) {
        const p = W([fx + 2.3, y]);
        button(ctx, a, p[0], p[1], 1.05);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- the coat's top, inside her outline (chest frame) ----------
  function top(ctx, a, mode, D) {
    if (!a.blTorsoPts) return;
    if (mode === 'line') {
      // (her body's own outline is her skin's brown ink; where the coat covers her, its edge is the coat's ink: drawn
      // over the skin's line, a touch wider, so no brown rim shows round her coat)
      // (above her waist only: below it the skirt, wider than her, is the coat's edge, and her hips' curve never shows)
      ctx.save();
      ctx.save();
      enter(ctx, a, D, 'chest');
      ctx.beginPath();
      ctx.rect(30, 20, 100, 70);
      ctx.restore();
      ctx.clip();
      bodyPath(ctx, a);
      ctx.lineWidth = lw * 1.2;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.coat.ink;
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.save();
    bodyPath(ctx, a);
    ctx.clip();
    ctx.save();
    enter(ctx, a, D, 'chest');
    ctx.fillStyle = coatFill(ctx, a);
    // (down to under the sash, its edge hidden behind it: below the sash only the skirt shows; in the same light as the
    // skirt, so where the skirt shows beside her waist the two are one cloth)
    ctx.fillRect(56, 60, 50, 33.2);
    const fx = frontX(a);
    // two soft folds from the shoulders down to the sash
    band(ctx, [[72.8, 76], [73.6, 81], [74.6, 87]], O.coat.deep, 0.22, 2.2);
    band(ctx, [[87.4, 76], [86.6, 81], [85.8, 87]], O.coat.hi, 0.3, 2.2);
    // the front edge: the overlap's shadow and light, a stitch beside it, two buttons
    const edge = [[fx + 0.4, 75], [fx + 0.6, 81], [fx + 0.6, 87.5]];
    stroke(ctx, edge.map(([x, y]) => [x - 0.2, y]), rgbaOf(O.coat.ink, 0.7), 0.4);
    band(ctx, edge.map(([x, y]) => [x + 0.7, y]), O.coat.hi, 0.3, 0.8);
    stroke(ctx, edge.map(([x, y]) => [x + 1.3, y]), rgbaOf(O.coat.stitch, 0.6), 0.2, [0.6, 0.45]);
    for (const y of [79.4, 84.2]) button(ctx, a, fx + 2.1, y, 1.05);
    ctx.restore();
    ctx.restore();
  }

  // ---------- her cream collar: two round flaps lying on her shoulders (chest frame) ----------
  const NECK_X = 80.6;
  function collar(ctx, a, mode, D) {
    if (mode === 'line' || !a.blTorsoPts) return;
    ctx.save();
    bodyPath(ctx, a);
    ctx.clip();
    ctx.save();
    enter(ctx, a, D, 'chest');
    const fk = frontK(a);
    const cx = mix(NECK_X, CX, fk);
    // (the near flap a little narrower in three-quarters, turned from us; both the same as she faces us)
    const flap = (s) => {
      const k = s > 0 ? mix(0.82, 1, fk) : 1;
      const X = (v) => cx + s * v * k;
      return [[X(2.4), 68.8], [X(5.4), 69.2], [X(8), 70.6], [X(8.6), 73], [X(7.4), 75.6], [X(4.6), 77], [X(1.6), 76.8], [X(0.3), 75.2], [X(0.6), 72]];
    };
    for (const s of [-1, 1]) {
      const F = flap(s);
      // (its shadow on the coat, then the flap: lit toward its outer edge, in shade where it turns under at the neck)
      ctx.save();
      ctx.translate(0, 0.6);
      smooth(ctx, F);
      ctx.fillStyle = rgbaOf(O.coat.deep, 0.45);
      ctx.fill();
      ctx.restore();
      smooth(ctx, F);
      const g = ctx.createLinearGradient(cx, 69, cx + s * 8, 76);
      g.addColorStop(0, flashed(a, O.cream.sh));
      g.addColorStop(0.45, flashed(a, s > 0 ? O.cream.lt : O.cream.base));
      g.addColorStop(1, flashed(a, s > 0 ? O.cream.hi : O.cream.lt));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      smooth(ctx, F);
      ctx.clip();
      // (a stitch round its rim, and a soft light along its outer roll)
      smooth(ctx, F.map(([x, y]) => [mix(x, cx + s * 4.4, 0.16), mix(y, 73, 0.16)]));
      ctx.strokeStyle = rgbaOf(O.cream.deep, 0.5);
      ctx.lineWidth = 0.18;
      ctx.setLineDash([0.5, 0.4]);
      ctx.stroke();
      ctx.setLineDash([]);
      stroke(ctx, F.slice(2, 6).map(([x, y]) => [mix(x, cx + s * 4.4, 0.08), mix(y, 73, 0.08)]), rgbaOf('#ffffff', 0.5), 0.5);
      ctx.restore();
      // (its edge, a fine cream-shade line, never ink: it lies inside her outline)
      smooth(ctx, F);
      ctx.strokeStyle = rgbaOf(O.cream.ink, 0.55);
      ctx.lineWidth = 0.22;
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // ---------- the label tied round her waist (waist frame, inside her outline) ----------
  const SASH_T = 86.6;
  const SASH_B = 93.6;
  // (one glyph's strokes, from x, y the top of its em box, `em` tall)
  const glyph = (ctx, strokes, x, y, em, w, col, smoothed) => {
    for (const s of strokes) {
      const P = s.map(([u, v]) => [x + u * em, y + v * em]);
      if (smoothed) curve(ctx, P);
      else {
        ctx.beginPath();
        ctx.moveTo(...P[0]);
        for (const p of P.slice(1)) ctx.lineTo(...p);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  };
  // the this-way-up arrows: two little up arrows side by side
  const arrows = (ctx, x, y, h, col) => {
    for (const dx of [0, h * 0.5]) {
      glyph(ctx, [[[0, 1], [0, 0.12]], [[-0.22, 0.34], [0, 0.06], [0.22, 0.34]]], x + dx, y, h, h * 0.13, col, false);
    }
  };
  function sash(ctx, a, mode, D) {
    if (mode === 'line' || !a.blTorsoPts) return;
    ctx.save();
    // (round her coat, to its edge: clipped to the coat's skirt, which reaches up behind it and is the coat's outline
    // there, wider than her waist)
    const m0 = ctx.getTransform();
    enter(ctx, a, D, 'torso');
    smooth(ctx, SKIRT().map(warpOf(skirtCloth(a, D), hemShift(a))));
    ctx.clip();
    ctx.setTransform(m0);
    ctx.save();
    enter(ctx, a, D, 'waistB');
    const fk = frontK(a);
    const fx = frontX(a);
    // the paper: round her (lit at the near side, in shade where it turns away), a soft shadow under its lower edge
    const shg = ctx.createLinearGradient(0, SASH_B - 0.2, 0, SASH_B + 1.6);
    shg.addColorStop(0, rgbaOf(O.coat.deep, 0.4));
    shg.addColorStop(1, rgbaOf(O.coat.deep, 0));
    ctx.fillStyle = shg;
    ctx.fillRect(56, SASH_B - 0.2, 50, 1.8);
    const g = ctx.createLinearGradient(66, 0, 94, 0);
    g.addColorStop(0, flashed(a, O.label.sh));
    g.addColorStop(0.45, flashed(a, O.label.paper));
    g.addColorStop(1, flashed(a, '#fffaf0'));
    ctx.fillStyle = g;
    smooth(ctx, [[56, SASH_T + 0.3], [80, SASH_T - 0.3], [104, SASH_T + 0.3], [104, SASH_B], [80, SASH_B + 0.35], [56, SASH_B]]);
    ctx.fill();
    // its printed rules, a thick and a thin, top and bottom
    for (const [y, w] of [[SASH_T + 0.75, 0.32], [SASH_T + 1.3, 0.14], [SASH_B - 0.75, 0.32], [SASH_B - 1.3, 0.14]]) {
      stroke(ctx, [[56, y], [80, y - (y < 90 ? 0.25 : -0.25)], [104, y]], rgbaOf(O.label.print, 0.85), w);
    }
    // the lettering, centred a little toward her wide side in three-quarters, squeezed a touch as it wraps round
    const sq = mix(0.86, 1, fk);
    const cx = fx - mix(1.4, 0, fk);
    ctx.save();
    ctx.translate(cx, 0);
    // (her drawing is mirrored when she faces the other way; the label's print never is: it always reads)
    const tm = ctx.getTransform();
    ctx.scale(sq * (tm.a * tm.d - tm.b * tm.c < 0 ? -1 : 1), 1);
    const col = flashed(a, O.label.print);
    const em = 2.6;
    // "keep": one running line, a swash under it
    glyph(ctx, SCRIPT_KEEP, -(KEEP_W * em) / 2, SASH_T + 0.9, em, 0.25, col, true);
    // "UPRIGHT" in little capitals under it
    const ch = 1.15;
    let x = -(UPRIGHT_W * ch) / 2;
    for (const c of UPRIGHT) {
      const [w, st] = CAPS[c];
      glyph(ctx, st, x, SASH_B - 2.95, ch, 0.17, col, false);
      x += (w + CAP_GAP) * ch;
    }
    // a this-way-up arrow pair either side
    arrows(ctx, -7.4, SASH_T + 1.9, 3.1, col);
    arrows(ctx, 5.9, SASH_T + 1.9, 3.1, col);
    ctx.restore();
    // (a soft crease across it where it's tied tight, and its light along the top)
    stroke(ctx, [[56, SASH_T + 0.35], [80, SASH_T - 0.1], [104, SASH_T + 0.35]], rgbaOf('#ffffff', 0.6), 0.3);
    band(ctx, [[66, SASH_B - 0.3], [72, SASH_B - 1.4], [78, SASH_B - 0.4]], O.label.sh, 0.5, 0.6);
    ctx.restore();
    ctx.restore();
  }
  // its two tails hanging behind her on springs (waist frame, under everything)
  function sashTails(ctx, a, mode, D) {
    const st = (a.mo.nbTl ??= {});
    const dt = Math.max(0, Math.min(0.05, st.at == null ? 0 : (a.now ?? 0) - st.at));
    if (st.at !== a.now) {
      st.at = a.now;
      st.c ??= [];
      [[61.8, 102.4], [65, 105.8]].forEach((goal, i) => {
        const g = toRig(a, D, 'waistB', goal);
        const top = toRig(a, D, 'waistB', [69.4, 91]);
        const tx = mix(g[0], top[0] - (6 + i * 2.6) * D.SC * (a.turnSx ?? 1), 0.25);
        const ty = mix(g[1], top[1] + (11.4 + i * 3.4) * D.SC, 0.25);
        const w = (st.c[i] ??= { x: tx, y: ty, vx: 0, vy: 0 });
        hemWeight(w, tx, ty, dt, i ? 40 : 48, { ratio: 0.55, leash: 4 * D.SC, give: 2.4 * D.SC });
      });
    }
    ctx.save();
    enter(ctx, a, D, 'waistB');
    const ends = (st.c ?? []).map((w) => fromRig(a, D, 'waistB', [w.x, w.y]));
    // the knot, then each tail: a ribbon of label paper with a notched end
    // (each a ribbon about 3 wide, a soft S as it falls, its end cut in a notch)
    const tails = ends.map(([ex, ey], i) => {
      const r0 = [70.2 - i * 0.4, SASH_T + 2.2 + i * 1.6];
      const mid = [mix(r0[0], ex, 0.5) - 1.6 + i, mix(r0[1], ey, 0.45)];
      const w = 1.6 - i * 0.15;
      return [[r0[0] + w, r0[1] - w * 0.6], [mid[0] + w * 1.1, mid[1]], [ex + w * 1.2, ey - 0.4], [ex + w * 1.1, ey + 1.6], [ex, ey + 0.2], [ex - w * 1.1, ey + 1.4], [ex - w * 1.1, ey - 0.6], [mid[0] - w * 0.9, mid[1]], [r0[0] - w, r0[1] + w * 0.6]];
    });
    for (const [i, T] of tails.entries()) {
      smooth(ctx, T);
      paint(ctx, a, mode, i ? O.label.sh : O.label.paper, lw, O.label.ink);
      if (mode === 'fill') {
        ctx.save();
        smooth(ctx, T);
        ctx.clip();
        stroke(ctx, [T[0], T[1], T[2]].map(([x, y]) => [x + 0.7, y + 0.5]), rgbaOf(O.label.print, 0.7), 0.26);
        band(ctx, [T[7], T[6], T[5]], O.label.sh, 0.6, 1.2);
        ctx.restore();
      }
    }
    // the bow's two loops, standing out from the small of her back
    for (const L of [
      [[71.2, SASH_T + 2.2], [66.6, SASH_T - 1.4], [64.2, SASH_T + 0.6], [65.2, SASH_T + 4.4], [70.6, SASH_T + 4.2]],
      [[71.2, SASH_T + 4.6], [65.8, SASH_T + 6.2], [64.8, SASH_T + 9.2], [67.4, SASH_T + 9.8], [71.4, SASH_T + 6]],
    ]) {
      smooth(ctx, L);
      paint(ctx, a, mode, O.label.paper, lw, O.label.ink);
      if (mode === 'fill') {
        ctx.save();
        smooth(ctx, L);
        ctx.clip();
        const g = ctx.createLinearGradient(64, 0, 71.4, 0);
        g.addColorStop(0, flashed(a, O.label.paper));
        g.addColorStop(1, flashed(a, O.label.sh));
        ctx.fillStyle = g;
        ctx.fillRect(62, SASH_T - 3, 11, 14);
        stroke(ctx, L.slice(1, 4).map(([x, y]) => [mix(x, 68, 0.25), mix(y, L[2][1], 0.1)]), rgbaOf(O.label.print, 0.6), 0.24);
        ctx.restore();
      }
    }
    // the knot
    ctx.beginPath();
    ctx.ellipse(70.6, SASH_T + 3.4, 2, 2.6, -0.2, 0, TAU);
    paint(ctx, a, mode, O.label.paper, lw, O.label.ink);
    if (mode === 'fill') {
      ctx.beginPath();
      ctx.ellipse(70.8, SASH_T + 3.9, 1.3, 1.7, -0.2, 0, TAU);
      ctx.fillStyle = rgbaOf(O.label.sh, 0.7);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- the sleeves: long, a little bell at the wrist, cream cuffs turned back (rig space) ----------
  const norm = ([x, y]) => {
    const l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  function sleeveGeom(a, D, side) {
    const st = (a.mo.nbSl ??= {});
    const up = `arm${side}u`;
    const fo = `arm${side}f`;
    const at = (bone, p) => apply(a.blMat(bone), p);
    const Sh = at(up, D.loc(`sh${side}`, up));
    const E = at(fo, D.loc(`el${side}`, fo));
    const Wr = at(fo, D.loc(`wr${side}`, fo));
    const k = D.SC;
    const u1 = norm([E[0] - Sh[0], E[1] - Sh[1]]);
    const u2 = norm([Wr[0] - E[0], Wr[1] - E[1]]);
    const n1 = [-u1[1], u1[0]];
    const n2 = [-u2[1], u2[0]];
    const ne = norm([n1[0] + n2[0], n1[1] + n2[1]]);
    const cosH = Math.max(0.45, n1[0] * ne[0] + n1[1] * ne[1]);
    const Wsh = 3.3 * k;
    const Wel = 2.85 * k;
    const Wwr = 3.25 * k;
    const off = (p, n, w) => [p[0] + n[0] * w, p[1] + n[1] * w];
    // (the mouth a little past the wrist, the bell)
    const M = [Wr[0] + u2[0] * 0.7 * k, Wr[1] + u2[1] * 0.7 * k];
    const P = {
      Sh, E, Wr, M, u1, u2, n1, n2, k, Wsh,
      L: [off(Sh, n1, Wsh * 1.15), off(E, ne, Wel / cosH), off(M, n2, Wwr)],
      R: [off(Sh, n1, -Wsh * 1.15), off(E, ne, (-Wel / cosH) * 0.85), off(M, n2, -Wwr)],
    };
    // (its shoulder end: a round cap over the joint, a little high, from one side of the sleeve round the back to the
    // other, so as the arm lifts the sleeve's top runs on from her shoulder with no dip)
    P.cap = [0.25, 0.5, 0.75].map((t) => {
      const th = t * Math.PI;
      const d = [Math.cos(th) * n1[0] - Math.sin(th) * u1[0], Math.cos(th) * n1[1] - Math.sin(th) * u1[1]];
      return [Sh[0] + d[0] * Wsh * 1.3, Sh[1] + d[1] * Wsh * 1.3 - Wsh * 0.45 * Math.sin(th)];
    });
    st[side] = P;
    return P;
  }
  const sleevePath = (ctx, P) => {
    const { L, R, cap } = P;
    smooth(ctx, [...[...cap].reverse(), L[0], [mix(L[0][0], L[1][0], 0.5), mix(L[0][1], L[1][1], 0.5)], L[1], L[2], [mix(L[2][0], R[2][0], 0.5) + P.u2[0] * 0.5 * P.k, mix(L[2][1], R[2][1], 0.5) + P.u2[1] * 0.5 * P.k], R[2], R[1], [mix(R[1][0], R[0][0], 0.5), mix(R[1][1], R[0][1], 0.5)], R[0]]);
  };
  function sleeve(ctx, a, mode, D, side) {
    const P = sleeveGeom(a, D, side);
    const k = P.k;
    ctx.save();
    sleevePath(ctx, P);
    if (mode === 'line') {
      ctx.lineWidth = lw * k;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.coat.ink;
      ctx.stroke();
    } else {
      // (the same light as the rest of the coat: brighter on her near sleeve, the far one in shade)
      const far = side === 'F';
      const g = ctx.createLinearGradient(P.Sh[0], P.Sh[1], P.M[0], P.M[1]);
      // (the far one starting in the coat's own colour at her far shoulder, so they meet as one cloth)
      g.addColorStop(0, flashed(a, far ? '#9aa3e6' : O.coat.lt));
      g.addColorStop(0.7, flashed(a, far ? O.coat.sh : O.coat.base));
      g.addColorStop(1, flashed(a, far ? O.coat.sh : O.coat.base));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      sleevePath(ctx, P);
      ctx.clip();
      // a shade down its under side, a light down its top, a soft crease at the elbow
      band(ctx, [P.R[0], P.R[1], P.R[2]].map((p, i) => [mix(p[0], [P.Sh, P.E, P.M][i][0], 0.3), mix(p[1], [P.Sh, P.E, P.M][i][1], 0.3)]), O.coat.deep, far ? 0.5 : 0.4, 2 * k);
      band(ctx, [P.L[0], P.L[1], P.L[2]].map((p, i) => [mix(p[0], [P.Sh, P.E, P.M][i][0], 0.45), mix(p[1], [P.Sh, P.E, P.M][i][1], 0.45)]), O.coat.hi, far ? 0.25 : 0.55, 1.1 * k);
      const ec = [P.E[0] - P.u2[0] * 0.4 * k, P.E[1] - P.u2[1] * 0.4 * k];
      stroke(ctx, [[mix(P.R[1][0], ec[0], 0.1), mix(P.R[1][1], ec[1], 0.1)], [mix(P.R[1][0], ec[0], 0.75), mix(P.R[1][1], ec[1], 0.75) + 0.3 * k]], rgbaOf(O.coat.deep, 0.45), 0.4 * k);
      // the cream cuff, turned back over the wrist: a band round the sleeve's end, its rolled edge lit
      const c0 = [P.Wr[0] - P.u2[0] * 1.4 * k, P.Wr[1] - P.u2[1] * 1.4 * k];
      const cw = 3.6 * k;
      const cuff = [
        [c0[0] + P.n2[0] * cw, c0[1] + P.n2[1] * cw], [c0[0] - P.n2[0] * cw, c0[1] - P.n2[1] * cw],
        [P.M[0] - P.n2[0] * cw + P.u2[0] * 0.4 * k, P.M[1] - P.n2[1] * cw + P.u2[1] * 0.4 * k], [P.M[0] + P.n2[0] * cw + P.u2[0] * 0.4 * k, P.M[1] + P.n2[1] * cw + P.u2[1] * 0.4 * k],
      ];
      ctx.beginPath();
      ctx.moveTo(...cuff[0]);
      for (const p of cuff.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      const cg = ctx.createLinearGradient(...cuff[1], ...cuff[0]);
      cg.addColorStop(0, flashed(a, far ? O.cream.sh : O.cream.base));
      cg.addColorStop(1, flashed(a, far ? O.cream.base : O.cream.hi));
      ctx.fillStyle = cg;
      ctx.fill();
      stroke(ctx, [cuff[0], cuff[1]], rgbaOf(O.coat.deep, 0.5), 0.45 * k);
      stroke(ctx, [cuff[0], cuff[1]].map(([x, y]) => [x + P.u2[0] * 0.5 * k, y + P.u2[1] * 0.5 * k]), rgbaOf('#ffffff', far ? 0.3 : 0.7), 0.35 * k);
      stroke(ctx, [cuff[0], cuff[1]].map(([x, y]) => [x + P.u2[0] * 1.3 * k, y + P.u2[1] * 1.3 * k]), rgbaOf(O.cream.deep, 0.5), 0.15 * k, [0.5 * k, 0.4 * k]);
      // (the mouth's shadow inside, where the hand comes out)
      ctx.beginPath();
      ctx.ellipse(P.M[0], P.M[1], Math.hypot(P.L[2][0] - P.R[2][0], P.L[2][1] - P.R[2][1]) * 0.42, 1.1 * k, Math.atan2(P.n2[1], P.n2[0]), 0, TAU);
      ctx.fillStyle = rgbaOf(O.cream.deep, 0.7);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- her cloud: her lower body, puffs over a flat dark rain-base (torso frame) ----------
  // [x, y, r] in kid units; the back ones under everything, the front ones over her coat's hem (fill only: they lie
  // inside the back cloud's outline)
  const BACK = [
    [60.8, 115.8, 5.8], [99.2, 115.8, 5.8], [64.8, 122.6, 7.8], [95.2, 122.6, 7.8], [72.2, 127.8, 8.6], [87.8, 127.8, 8.6], [80, 124, 9.4],
    [80, 132.4, 7.6], [68.8, 132.6, 6.2], [91.2, 132.6, 6.2], [74.4, 109, 7.4], [85.6, 109, 7.4],
  ];
  const BASE_Y = 139.6;
  const FRONT = [[63.8, 120.4, 4.6], [70.6, 122.4, 4.2], [77.8, 123, 5.2], [86.2, 122.8, 4.8], [93.4, 121, 4.4], [98.6, 119.4, 3.4]];
  // (a puff's place this frame: breathing on its own carried clock; in three-quarters a little thrown back behind her,
  // square as she faces us)
  const puffAt = (a, W, [x, y, r], i) => {
    const ph = a.mo?.nbCloudPh ?? 0;
    const back = (1 - frontK(a)) * (x < CX ? 1.4 : 0.4);
    const p = W([x - back, y + Math.sin(ph * TAU + i * 1.7) * 0.35]);
    return [p[0], p[1], r * (1 + Math.sin(ph * TAU * 2 + i * 2.3) * 0.03)];
  };
  const rainBase = (ctx, W) => {
    const L = W([66, BASE_Y]);
    const R = W([94, BASE_Y]);
    smooth(ctx, [W([64, 128]), W([96, 128]), [R[0] + 2.4, R[1] - 2], R, L, [L[0] - 2.4, L[1] - 2]]);
  };
  // (one soft light over her whole cloud, top to rain-base: never a light per puff, or it reads as a heap of bubbles)
  const cloudShade = (ctx, a, W) => {
    const t = W([80, 104]);
    const b = W([80, BASE_Y + 1]);
    const g = ctx.createLinearGradient(0, t[1], 0, b[1]);
    g.addColorStop(0, flashed(a, O.cloud.hi));
    g.addColorStop(0.3, flashed(a, O.cloud.lt));
    g.addColorStop(0.62, flashed(a, O.cloud.base));
    g.addColorStop(0.84, flashed(a, O.cloud.sh));
    g.addColorStop(1, flashed(a, O.cloud.deep));
    return g;
  };
  // a puff's soft crease where it sits over the puffs below it (a shade along its lower rim, inside the cloud), and a
  // light along its upper rim
  const puffMarks = (ctx, x, y, r, top, crease = true) => {
    if (crease) {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.98, Math.PI * 0.2, Math.PI * 0.8);
    ctx.strokeStyle = rgbaOf(O.cloud.deep, 0.22);
    ctx.lineWidth = r * 0.08;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.98, Math.PI * 0.32, Math.PI * 0.68);
    ctx.strokeStyle = rgbaOf(O.cloud.sh, 0.22);
    ctx.lineWidth = r * 0.3;
    ctx.stroke();
    }
    if (top) {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.84, Math.PI * 1.3, Math.PI * 1.85);
      ctx.strokeStyle = rgbaOf('#ffffff', 0.6);
      ctx.lineWidth = r * 0.12;
      ctx.stroke();
    }
  };
  function cloudBack(ctx, a, D) {
    const W = warpOf(skirtCloth(a, D), hemShift(a));
    const P = BACK.map((q, i) => puffAt(a, W, q, i));
    ctx.save();
    enter(ctx, a, D, 'torso');
    const all = () => {
      ctx.beginPath();
      for (const [x, y, r] of P) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
    };
    // the outline: every puff and the rain-base in ink, then the fill over it, so the ink shows only on her cloud's
    // outer edge
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = O.cloud.ink;
    all();
    ctx.stroke();
    rainBase(ctx, W);
    ctx.stroke();
    ctx.fillStyle = cloudShade(ctx, a, W);
    all();
    ctx.fill('nonzero');
    rainBase(ctx, W);
    ctx.fill();
    ctx.save();
    all();
    rainBase(ctx, W);
    ctx.clip('nonzero');
    stormTint(ctx, a);
    // its creases, lowest first, so each upper puff's crease lies over the one below
    // (only the upper puffs: the lower ones melt into the rain-base's shade)
    const order = P.map((p, i) => [p, i]).sort((A, B) => B[0][1] - A[0][1]);
    for (const [[x, y, r], i] of order) if (BACK[i][1] < 123) puffMarks(ctx, x, y, r, BACK[i][1] < 120 && i % 2 === 0);
    // the far side in shade, where it turns away from the light; the rain-base's lip, a soft light along it
    const hg = ctx.createLinearGradient(...W([54, 0]), ...W([80, 0]));
    hg.addColorStop(0, rgbaOf(O.cloud.deep, 0.3));
    hg.addColorStop(1, rgbaOf(O.cloud.deep, 0));
    ctx.fillStyle = hg;
    ctx.fillRect(48, 104, 34, 40);
    const lipL = W([66, BASE_Y - 3.4]);
    const lipR = W([94, BASE_Y - 3.4]);
    band(ctx, [lipL, [(lipL[0] + lipR[0]) / 2, lipL[1] + 0.9], lipR].map(([x, y]) => [x, y - 0.5]), O.cloud.lt, 0.22, 0.9);
    ctx.restore();
    ctx.restore();
  }
  // (stormy, her cloud goes a heavy rain-grey from the bottom up: a wash over it, deepest at the rain-base)
  function stormTint(ctx, a) {
    const st = clamp(a.nbw?.storm ?? 0, 0, 1);
    if (st < 0.01) return;
    const g = ctx.createLinearGradient(0, 104, 0, BASE_Y + 1);
    g.addColorStop(0, rgbaOf(O.storm.base, 0.25 * st));
    g.addColorStop(1, rgbaOf(O.storm.deep, 0.55 * st));
    ctx.fillStyle = g;
    ctx.fillRect(40, 96, 80, 50);
  }
  function cloudFront(ctx, a, mode, D) {
    if (mode === 'line') return;
    const W = warpOf(skirtCloth(a, D), hemShift(a));
    const P = FRONT.map((q, i) => puffAt(a, W, q, i + 20));
    ctx.save();
    enter(ctx, a, D, 'torso');
    // (a soft shadow they cast up onto the coat's hem)
    for (const [x, y, r] of P) glow(ctx, x - r * 0.1, y - r * 0.6, r * 1.1, O.coat.deep, 0.22);
    // the puffs in the same light as the cloud behind them, so they melt into it
    ctx.fillStyle = cloudShade(ctx, a, W);
    ctx.beginPath();
    for (const [x, y, r] of P) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill('nonzero');
    for (const [x, y, r] of P) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.clip();
      puffMarks(ctx, x, y, r, r > 4.5, false);
      ctx.restore();
    }
    ctx.save();
    ctx.beginPath();
    for (const [x, y, r] of P) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
    ctx.clip('nonzero');
    stormTint(ctx, a);
    ctx.restore();
    ctx.restore();
  }

  // ---------- her drizzle: a few gentle drops always falling from under her cloud (rig space, straight down) ----------
  const LANES = [[67.4, 0], [73.6, 0.43], [80.2, 0.17], [86.4, 0.66], [92.6, 0.31], [70.4, 0.82], [83.4, 0.55], [89.6, 0.08]];
  const FALL = 26;
  function drizzle(ctx, a, D) {
    const k = D.SC;
    const W = warpOf(skirtCloth(a, D), hemShift(a));
    const ph = a.mo?.nbRainPh ?? 0;
    const heavy = clamp(a.nbw?.rain ?? 0, 0, 1);
    // (gliding, the drops are left behind her: falling slanted back; her rain stopping as she's beaten)
    const slant = (a.nbw?.slant ?? 0) * (a.turnSx ?? (a.flip ? -1 : 1));
    const dry = clamp(a.nbw?.dry ?? 0, 0, 1);
    for (const [i, [x, off]] of LANES.entries()) {
      // (the last three lanes only when it pours)
      const lw8 = i < 5 ? 1 : sm01((heavy - 0.15 - (i - 5) * 0.2) / 0.25);
      if (lw8 <= 0) continue;
      const u = (ph * (1 + heavy * 0.5) + off) % 1;
      // (each drop forms at the base, swells, lets go and falls, speeding up, fading near the end)
      const form = clamp(u / 0.18, 0, 1);
      const fall = clamp((u - 0.18) / 0.82, 0, 1);
      if (fall <= 0 && i % 2 && heavy < 0.5) continue;
      const q0 = toRig(a, D, 'torso', W([x, BASE_Y - 0.4]));
      const y = q0[1] + fall * fall * FALL * k;
      const p0 = [q0[0] - slant * fall * fall * 7 * k, q0[1]];
      const al = (fall > 0 ? 1 - sm01((fall - 0.6) / 0.4) : form) * (0.85 + heavy * 0.15) * lw8 * (1 - dry);
      if (al < 0.01) continue;
      const r = (0.55 + form * 0.35) * k;
      const len = (1 + fall * 1.6) * r;
      ctx.save();
      ctx.globalAlpha *= al;
      ctx.beginPath();
      ctx.moveTo(p0[0], y - len * 1.6);
      ctx.bezierCurveTo(p0[0] + r * 0.4, y - len * 0.7, p0[0] + r, y - r * 0.3, p0[0] + r, y);
      ctx.arc(p0[0], y, r, 0, Math.PI);
      ctx.bezierCurveTo(p0[0] - r, y - r * 0.3, p0[0] - r * 0.4, y - len * 0.7, p0[0], y - len * 1.6);
      const g = ctx.createLinearGradient(p0[0] - r, y - len, p0[0] + r, y + r);
      g.addColorStop(0, flashed(a, O.drop.lt));
      g.addColorStop(0.6, flashed(a, O.drop.mid));
      g.addColorStop(1, flashed(a, O.drop.edge));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = rgbaOf(O.drop.deep, 0.8);
      ctx.lineWidth = 0.22 * k;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(p0[0] - r * 0.35, y - r * 0.2, r * 0.18, r * 0.35, 0.3, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.restore();
    }
  }

  // ---------- her umbrella: comically big, a whole sky's worth of canopy held up over herself (the player's ask,
  // 2026-12-12) (rig space, from the holding hand's grip) ----------
  // nw.umb: { ang (radians from straight up, + toward her front), open 0 shut .. 1 open }
  const UMB_UP = 98;
  const UMB_R = 47;
  const UMB_H = 27;
  // (its small details grown with it, but less than it: a big umbrella, not a zoomed-in small one)
  const UB = 2;
  function umbrella(ctx, a, mode, D, side) {
    const hs = a.blShapes?.[`hand${side}`];
    if (!hs) return;
    const k = D.SC;
    const u = a.nbw?.umb ?? {};
    const open = clamp(u.open ?? 1, 0, 1);
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    // (the grip: the middle of her closed hand)
    const G = apply(hs.M, hs.c);
    const ang = (u.ang ?? 0.12) * sx;
    const up = [Math.sin(ang), -Math.cos(ang)];
    const nr = [-up[1], up[0]];
    const at = (s, t) => [G[0] + up[0] * s * k + nr[0] * t * k, G[1] + up[1] * s * k + nr[1] * t * k];
    ctx.save();
    // the shaft, from the crook below her hand to the tip above the canopy
    const shaft = () => {
      ctx.beginPath();
      ctx.moveTo(...at(-3.2, 0));
      ctx.lineTo(...at(UMB_UP + 2.2 * UB, 0));
    };
    // the crook: a wooden hook curling from under her hand
    const crook = () => {
      ctx.beginPath();
      const c = at(-4.2, -1.3 * sx);
      ctx.moveTo(...at(-2.6, 0));
      ctx.quadraticCurveTo(...at(-4.6, 0.1 * sx), ...at(-5.2, -1.1 * sx));
      ctx.quadraticCurveTo(...at(-5.4, -2.6 * sx), ...at(-4.1, -2.7 * sx));
      void c;
    };
    // the canopy: a low dome, its rib tips a scalloped edge
    const NRIB = 8;
    // (its ribs round the shaft, turning as she twirls it: each rib at an angle round the shaft, seen where it faces
    // us; `spin` in turns)
    const spin = (((u.spin ?? 0) % 1) + 1) % 1;
    const RING = NRIB * 2;
    const ribT = [];
    for (let j = 0; j < RING; j++) {
      const ph = ((j + spin * RING) / RING) * TAU;
      if (Math.cos(ph) > 0.02) ribT.push([Math.sin(ph), j]);
    }
    ribT.sort((p, q) => p[0] - q[0]);
    const R = UMB_R * mix(0.25, 1, open);
    const H = UMB_H * mix(1.3, 1, open);
    const top = UMB_UP;
    const rimS = top - H;
    // (the rim seen a little from below: the middle ribs' tips lower than the outer ones)
    const ribAt = (t) => [rimS - (1 - t * t) * 1.2 * UB + t * t * 0.6 * UB, t * R];
    // (its rim's points: the two edges of its outline, and every rib tip between that faces us)
    const tips = [-1, ...ribT.map(([t]) => t).filter((t) => t > -0.97 && t < 0.97), 1];
    const rib = (i) => ribAt(tips[i]);
    const NT = tips.length - 1;
    const dome = () => {
      ctx.beginPath();
      ctx.moveTo(...at(...rib(0)));
      ctx.bezierCurveTo(...at(top - H * 0.1, -R * 1.02), ...at(top + 0.2, -R * 0.45), ...at(top + 0.2, 0));
      ctx.bezierCurveTo(...at(top + 0.2, R * 0.45), ...at(top - H * 0.1, R * 1.02), ...at(...rib(NT)));
      for (let i = NT - 1; i >= 0; i--) {
        const p = rib(i + 1);
        const q = rib(i);
        // (each panel's edge sags between its rib tips, the more the wider the panel)
        const sag = 1.5 * UB * Math.min(1, (p[1] - q[1]) / (R * 0.35));
        ctx.quadraticCurveTo(...at((p[0] + q[0]) / 2 - sag, (p[1] + q[1]) / 2), ...at(...q));
      }
      ctx.closePath();
    };
    // (which rib starts each panel, for its colour: periwinkle and cream in turn round the ring)
    const panelJ = (i) => {
      const t = tips[i];
      const hit = ribT.find(([rt]) => Math.abs(rt - t) < 1e-6);
      if (hit) return hit[1];
      // (the panel at the left edge: the rib just round the back from the first one seen)
      const first = ribT.find(([rt]) => rt > -0.97);
      return first ? (first[1] - 1 + RING) % RING : 0;
    };
    if (mode === 'line') {
      ctx.lineWidth = lw * k;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = O.wood.ink;
      shaft();
      ctx.lineWidth = (lw + 1.4) * k;
      ctx.stroke();
      crook();
      ctx.lineWidth = (lw + 1.5) * k;
      ctx.stroke();
      dome();
      ctx.lineWidth = lw * k;
      ctx.strokeStyle = O.coat.ink;
      ctx.stroke();
      ctx.restore();
      return;
    }
    // shaft and crook
    shaft();
    ctx.strokeStyle = flashed(a, O.wood.sh);
    ctx.lineWidth = 1.4 * k;
    ctx.lineCap = 'round';
    ctx.stroke();
    crook();
    ctx.strokeStyle = flashed(a, O.wood.base);
    ctx.lineWidth = 1.5 * k;
    ctx.stroke();
    crook();
    ctx.strokeStyle = rgbaOf(O.wood.lt, 0.8);
    ctx.lineWidth = 0.45 * k;
    ctx.stroke();
    // the canopy: its panels periwinkle and cream in turn, lit from the upper right, each sagging a little
    dome();
    ctx.fillStyle = flashed(a, O.coat.base);
    ctx.fill();
    ctx.save();
    dome();
    ctx.clip();
    for (let i = 0; i < NT; i++) {
      const p = rib(i);
      const q = rib(i + 1);
      const m0 = (p[1] + q[1]) / 2;
      ctx.beginPath();
      ctx.moveTo(...at(top + 1, 0));
      ctx.lineTo(...at(p[0] - 0.5 * UB, p[1] * 1.05));
      ctx.quadraticCurveTo(...at((p[0] + q[0]) / 2 - 1.5 * UB, m0), ...at(q[0] - 0.5 * UB, q[1] * 1.05));
      ctx.closePath();
      const cream = panelJ(i) % 2 === 1;
      const lit = (m0 / R + 1) / 2;
      const pal = cream ? O.cream : O.coat;
      ctx.fillStyle = flashed(a, lit > 0.66 ? pal.lt : lit > 0.33 ? pal.base : pal.sh);
      ctx.fill();
    }
    // (the dome's roundness: a light high on its near shoulder, shade low on its far side, the rim deeper)
    const c0 = at(top - H * 0.35, R * 0.35);
    glow(ctx, c0[0], c0[1], R * 0.8 * k, '#ffffff', 0.4);
    const c1 = at(rimS, -R * 0.7);
    glow(ctx, c1[0], c1[1], R * 0.9 * k, O.coat.deep, 0.35);
    for (let i = 1; i < NT; i++) {
      const p = rib(i);
      ctx.beginPath();
      ctx.moveTo(...at(top + 0.2, 0));
      ctx.quadraticCurveTo(...at(top - H * 0.3, p[1] * 0.85), ...at(...p));
      ctx.strokeStyle = rgbaOf(O.coat.deep, 0.45);
      ctx.lineWidth = 0.45 * k;
      ctx.stroke();
    }
    ctx.restore();
    // the underside showing under the sagging edges, and a little bead on every rib tip
    for (let i = 0; i <= NT; i++) {
      const p = at(...rib(i));
      ctx.beginPath();
      ctx.arc(p[0], p[1], 0.65 * UB * k, 0, TAU);
      ctx.fillStyle = flashed(a, O.cream.lt);
      ctx.fill();
      ctx.strokeStyle = rgbaOf(O.cream.ink, 0.8);
      ctx.lineWidth = 0.3 * k;
      ctx.stroke();
    }
    // the sea-glass tip on top
    const tip = at(top + 1.6 * UB, 0);
    button(ctx, a, tip[0], tip[1], 1.1 * UB * k);
    // (shaken: the drops flung off its rim, out and down either side, `shed` seconds after the shake)
    if (u.shed != null && u.shed < 0.9) {
      const t = u.shed;
      for (let i = 0; i < 10; i++) {
        const sd = i % 2 ? 1 : -1;
        const j = Math.floor(i / 2);
        const rimP = at(...ribAt(sd * (0.55 + 0.11 * j)));
        const vx = sd * (14 + 9 * j) * k;
        const x = rimP[0] + vx * t;
        const y = rimP[1] - (10 + 4 * (j % 3)) * k * t + 60 * k * t * t;
        const r = (0.8 + 0.25 * (j % 3)) * k;
        ctx.save();
        ctx.globalAlpha *= 1 - sm01((t - 0.5) / 0.4);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 1.2, 0, 0, TAU);
        ctx.fillStyle = O.drop.mid;
        ctx.fill();
        ctx.strokeStyle = O.drop.deep;
        ctx.lineWidth = 0.22 * k;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- her little thundercloud: stormy, it gathers over her umbrella and rains on it (rig space) ----------
  // (smooth and round, never spiky: a soft lemon flicker inside it for its thunder, no zigzag bolt)
  const STORM_PUFFS = [[-6.4, 1.4, 4.2], [-1.6, -1.4, 5.4], [4.2, -0.2, 4.6], [8.2, 1.8, 3.2], [1.2, 2.6, 4.4], [-9.4, 2.8, 2.6]];
  function thunder(ctx, a, D, side) {
    const st = clamp(a.nbw?.storm ?? 0, 0, 1);
    if (st < 0.02) return;
    const hs = a.blShapes?.[`hand${side}`];
    if (!hs) return;
    const k = D.SC;
    const u = a.nbw?.umb ?? {};
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    const G = apply(hs.M, hs.c);
    const ang = (u.ang ?? 0.12) * sx;
    // (over the canopy's middle, straight up from it, bobbing on its own clock; growing in as it gathers)
    const ph = a.mo?.nbStormPh ?? 0;
    const tip = [G[0] + Math.sin(ang) * (UMB_UP - UMB_H * 0.5) * k, G[1] - Math.cos(ang) * (UMB_UP - UMB_H * 0.5) * k];
    const c = [tip[0] + Math.sin(ph * TAU) * 1.2 * k, tip[1] - (UMB_H * 0.5 + 18 + Math.sin(ph * TAU * 2) * 0.8) * k];
    const g = sm01(st);
    const sc = mix(0.4, 1, g) * 1.7 * k;
    // its rain first, falling onto the canopy and splashing off its edge
    const rph = a.mo?.nbRainPh ?? 0;
    for (let i = 0; i < 9; i++) {
      const uu = (rph * 2.2 + i * 0.37) % 1;
      const x = c[0] + (-12 + i * 3) * k;
      const y0 = c[1] + 3 * k;
      const y1 = tip[1] - (UMB_H * 0.5 - ((x - tip[0]) / k / UMB_R) ** 2 * UMB_H * 0.5) * k;
      const y = mix(y0, y1, uu);
      ctx.save();
      ctx.globalAlpha *= g * (1 - sm01((uu - 0.85) / 0.15)) * 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y - 1.4 * k);
      ctx.lineTo(x, y);
      ctx.strokeStyle = O.drop.edge;
      ctx.lineWidth = 0.42 * k;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
    // (drops running off the canopy's rim, either side)
    for (const sd of [-1, 1]) {
      const uu = (rph * 1.6 + (sd > 0 ? 0.5 : 0)) % 1;
      const rim = [G[0] + (Math.sin(ang) * (UMB_UP - UMB_H) + Math.cos(ang) * sd * UMB_R) * k, G[1] + (-Math.cos(ang) * (UMB_UP - UMB_H) + Math.sin(ang) * sd * UMB_R) * k];
      const yy = rim[1] + uu * uu * 9 * k;
      ctx.save();
      ctx.globalAlpha *= g * (1 - sm01((uu - 0.6) / 0.4));
      ctx.beginPath();
      ctx.arc(rim[0] + sd * uu * 1.2 * k, yy, 0.6 * k, 0, TAU);
      ctx.fillStyle = O.drop.mid;
      ctx.fill();
      ctx.strokeStyle = O.drop.deep;
      ctx.lineWidth = 0.2 * k;
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha *= g;
    const puffs = STORM_PUFFS.map(([x, y, r], i) => [c[0] + x * sc, c[1] + (y + Math.sin(ph * TAU + i * 1.3) * 0.3) * sc, r * sc]);
    const all = () => {
      ctx.beginPath();
      for (const [x, y, r] of puffs) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
    };
    all();
    ctx.lineWidth = lw * k;
    ctx.strokeStyle = O.storm.ink;
    ctx.stroke();
    const sg = ctx.createLinearGradient(0, c[1] - 7 * sc, 0, c[1] + 6 * sc);
    sg.addColorStop(0, flashed(a, O.storm.hi));
    sg.addColorStop(0.45, flashed(a, O.storm.base));
    sg.addColorStop(1, flashed(a, O.storm.deep));
    ctx.fillStyle = sg;
    all();
    ctx.fill('nonzero');
    ctx.save();
    all();
    ctx.clip('nonzero');
    // its thunder: a soft flicker of light inside it now and then (two quick pulses, eased)
    const fp = a.mo?.nbFlashPh ?? 0;
    // (and a big one when she grumbles out loud: her Grumble's and Cloudburst's landings, act.js flashForce)
    const fl = Math.max(0, Math.sin(clamp(fp / 0.08, 0, 1) * Math.PI), 0.7 * Math.sin(clamp((fp - 0.1) / 0.08, 0, 1) * Math.PI), a.nbw?.flashForce ?? 0);
    if (fl > 0.01) glow(ctx, c[0] + 1 * sc, c[1] + 0.5 * sc, 8 * sc, O.storm.flash, 0.9 * fl);
    // (a soft light along its top)
    for (const [x, y, r] of puffs.slice(0, 4)) {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.8, Math.PI * 1.25, Math.PI * 1.8);
      ctx.strokeStyle = rgbaOf(O.storm.hi, 0.6);
      ctx.lineWidth = r * 0.14;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // ---------- her rainbow: beaten, the rain clears and a little rainbow arcs up out of her cloud (torso frame) ----------
  function rainbow(ctx, a, D) {
    const r = clamp(a.nbw?.bow ?? 0, 0, 1);
    if (r < 0.01) return;
    const W = warpOf(skirtCloth(a, D), hemShift(a));
    ctx.save();
    enter(ctx, a, D, 'torso');
    // (springing up out of her cloud's front and arching down in front of her, growing along its arc as it appears;
    // its foot in her cloud, behind its puffs)
    const c = W([106, 134]);
    const R0 = 21;
    const a0 = Math.PI * 1.04;
    const a1 = a0 + Math.PI * 0.92 * sm01(r);
    const bw = 1.5;
    ctx.globalAlpha *= sm01(r * 2) * 0.9;
    ctx.lineCap = 'round';
    for (const [i, col] of O.bow.entries()) {
      ctx.beginPath();
      ctx.arc(c[0], c[1], R0 - i * bw, a0, a1);
      ctx.strokeStyle = col;
      ctx.lineWidth = bw * 1.08;
      ctx.stroke();
    }
    // (a soft white light along its outer band)
    ctx.beginPath();
    ctx.arc(c[0], c[1], R0 + bw * 0.25, a0, a1);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();
  }

  // (for the part check: where a sleeve meets her body at the shoulder, top and underarm, and its cuff, in the rig's
  // space, as last drawn)
  const sleeveEnds = (a, side) => {
    const P = a.mo?.nbSl?.[side];
    if (!P) return null;
    const [A, B] = [P.L[0], P.R[0]];
    const [top, pit] = A[1] < B[1] ? [A, B] : [B, A];
    return { top: [top[0], top[1] - P.Wsh * 0.15], pit, cuff: P.Wr };
  };
  return { skirt, top, collar, sash, sashTails, sleeve, cloudBack, cloudFront, drizzle, umbrella, thunder, rainbow, frontX, hemShift, sleeveEnds };
}
