// The new Snow Girl's clothes (2026-12-11, the full remake; same character as before, every drawing new): a little snow
// girl dressed for a summer she can't have.
//   coat    a mint puffer coat to her knees, quilted in soft puffs (each lit on top, shaded under), zipped up the front
//           with a snowflake pull, a coral drawstring at the waist, its summer-coral lining showing at the front edge
//           and the hem, a round white fur collar up under her chin and white fur along the hem; the skirt on springs
//   sleeves puffy, quilted at the elbow, white fur cuffs
//   legs    pale lilac knit tights, white fluffy snow boots with mint soles
//   ice     her shaved ice: a striped paper cup, a dome of shaved ice soaked in strawberry and blue syrup, a spoon-straw
// Everything is drawn on her rig's own shapes this frame, so it moves with her. Units: inside a bone (enter) the kid
// base's box (render/mobs/blankbase.js: neck base 86, shoulders 91 at +-13, chest 97.8, waist 101 at +-11.8, hips 108
// at +-14.4, knees 123, ankles 138, middle x 80); the sleeves, tights, boots and her ice in the rig's own space.
import { apply, invM, rippleK, hemWeight, hemState } from '../bossart/cloth.js';

const TAU = Math.PI * 2;
const CX = 80;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const mixP = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const mixHex = (h1, h2, u) => {
  const p = parseInt(h1.slice(1), 16);
  const q = parseInt(h2.slice(1), 16);
  const c = (sh) => Math.round(mix((p >> sh) & 255, (q >> sh) & 255, u));
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
};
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
  g.addColorStop(0.2, rgbaOf(col, al));
  g.addColorStop(0.8, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  stroke(ctx, pts, g, w);
}
// (the outline of a tube along `pts`, `wl` its width at each point)
function tubeOf(pts, wl) {
  const L = [];
  const R = [];
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const nx = -(p1[1] - p0[1]) / l;
    const ny = (p1[0] - p0[0]) / l;
    L.push([pts[i][0] + nx * wl[i] * 0.5, pts[i][1] + ny * wl[i] * 0.5]);
    R.push([pts[i][0] - nx * wl[i] * 0.5, pts[i][1] - ny * wl[i] * 0.5]);
  }
  return [...L, ...R.reverse()];
}
// (a closed smoothed outline added to the path being built, turned to wind the way `dir` says (+1/-1), so several of
// them fill and clip as one shape under the nonzero rule, overlaps and all)
const areaOf = (pts) => pts.reduce((s, p, i) => {
  const q = pts[(i + 1) % pts.length];
  return s + p[0] * q[1] - q[0] * p[1];
}, 0);
const smoothSub = (ctx, pts, dir) => {
  const P = Math.sign(areaOf(pts)) === dir ? pts : [...pts].reverse();
  const n = P.length;
  const mid = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
  ctx.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(...P[i % n], ...mid(i));
  ctx.closePath();
};
const fillPoly = (ctx, pts) => {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
};

export const O = {
  coat: { hi: '#f4fffb', lt: '#cff6e8', base: '#a2e6d0', sh: '#76c8b3', deep: '#52a494', ink: '#3f877c' },
  lin: { lt: '#ffd0c2', base: '#ff9a86', sh: '#e8705e', ink: '#c2544c' },
  fur: { hi: '#ffffff', base: '#f6f9ff', sh: '#d6e2f4', deep: '#b0c2e2', ink: '#8aa0c8' },
  tights: { lt: '#e6e4ff', base: '#cbc8f4', sh: '#a7a2e2', deep: '#8a84cc' },
  sole: { base: '#7fd4bd', sh: '#52a494' },
  cup: { white: '#ffffff', stripe: '#ff8a9a', sh: '#e2d6e4', ink: '#c27088' },
  ice: { hi: '#ffffff', base: '#eef6ff', sh: '#c6daf4', berry: '#ff5f86', berryLt: '#ffa6bc', blue: '#5cc0ff', blueLt: '#b6e6ff' },
  straw: { base: '#ff8fae', lt: '#ffd0dc' },
};

// ---------- her coat's skirt: from her waist to a hem on springs (torso frame) ----------
const SK_TOP = 100;
const HEM_Y = 125;
const HEM_N = 7;
const HEM_X = Array.from({ length: HEM_N }, (_, i) => mix(61.6, 98.4, i / (HEM_N - 1)));
const HEM_DY = HEM_X.map((x, i) => Math.sin((i / (HEM_N - 1)) * Math.PI) * 1.2);
const HEM_K = rippleK(HEM_N, 64, 40);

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
  const bodyPath = (ctx, a) => fillPoly(ctx, a.blTorsoPts);
  // one cloth, one light: the coat's gradient across her (lit from the upper right), the same in every piece
  // (wide enough to take in her sleeves held out either side: the lit side light mint, only its far edge near white)
  const coatFill = (ctx, a, x0 = 62, x1 = 112) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, flashed(a, O.coat.sh));
    g.addColorStop(0.3, flashed(a, O.coat.base));
    g.addColorStop(0.62, flashed(a, O.coat.lt));
    g.addColorStop(1, flashed(a, mixHex(O.coat.lt, O.coat.hi, 0.5)));
    return g;
  };
  // a quilting seam across the coat: a soft shade line with the next puff's light just under it, a soft shade over it;
  // all three fading out as they wrap round her sides, so the coat meets its sleeves as one cloth (the part check)
  const quilt = (ctx, pts, k = 1) => {
    // (soft: each a few faint strokes, wide to narrow, so it swells in and out like a puff, never a hard stripe)
    for (let j = 4; j >= 1; j--) band(ctx, pts.map(([x, y]) => [x, y - 0.9 * k]), O.coat.sh, 0.12, j * 0.7 * k);
    band(ctx, pts, O.coat.deep, 0.55, 0.4 * k);
    for (let j = 4; j >= 1; j--) band(ctx, pts.map(([x, y]) => [x, y + 1 * k]), O.coat.hi, 0.16, j * 0.5 * k);
  };
  // a little snowflake: six soft arms, each with a small V near its tip
  const flake = (ctx, x, y, s, r, col, al) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.strokeStyle = rgbaOf(col, al);
    ctx.lineWidth = s * 0.2;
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
  // white fur along a line: a soft thick roll, lit on top, a few short soft tufts along its edge (no bumps cut in it)
  const furRoll = (ctx, a, pts, w, k = 1) => {
    stroke(ctx, pts, flashed(a, O.fur.sh), w);
    stroke(ctx, pts.map(([x, y]) => [x, y - w * 0.12]), flashed(a, O.fur.base), w * 0.78);
    band(ctx, pts.map(([x, y]) => [x + w * 0.1, y - w * 0.26]), O.fur.hi, 0.9, w * 0.34);
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i];
      stroke(ctx, [[x - w * 0.2, y + w * 0.1], [x, y + w * 0.28], [x + w * 0.16, y + w * 0.18]], rgbaOf(O.fur.deep, 0.35), 0.35 * k);
    }
  };

  // ---------- the skirt's cloth ----------
  function skirtCloth(a, D) {
    const st = (a.mo.sgCl ??= {});
    if (st.at === a.now && st.d) return st.d;
    const dt = Math.max(0, Math.min(0.05, st.at == null ? 0 : (a.now ?? 0) - st.at));
    st.at = a.now;
    const sx = a.turnSx ?? (a.flip ? -1 : 1);
    if (st.sx !== undefined && st.sx !== sx) for (const w of st.hem ?? []) if (w) (w.x = -w.x), (w.vx = -w.vx);
    st.sx = sx;
    const sg = a.sg ?? {};
    const L = HEM_Y - SK_TOP;
    const flare = sg.flare ?? 0;
    // (walking, the hem is let swing further: the knees push it and it rocks with her steps)
    const wk = (a.walkW ?? 0) * (1 - clamp(a.turnF ?? 0, 0, 1));
    const leash = (0.14 + 0.16 * wk) * L * D.SC;
    const d = [];
    for (let i = 0; i < HEM_N; i++) {
      const side = (i / (HEM_N - 1) - 0.5) * 2;
      const c = [HEM_X[i] + side * flare * 5, HEM_Y + HEM_DY[i] - flare * Math.abs(side) * 2.4];
      const carried = toRig(a, D, 'torso', c);
      const top = toRig(a, D, 'torso', [HEM_X[i], SK_TOP]);
      const below = [top[0], top[1] + L * D.SC];
      // (a padded coat is stiff: it hangs mostly as her hips carry it, a little toward straight down)
      let tx = mix(carried[0], below[0], 0.2);
      let ty = mix(carried[1], below[1], 0.2);
      // (walking: her lifted knee pushes the front of the hem up and out, the back trails a touch, and each footfall
      // bounces it; `a.sgKnee` and `a.sg.jolt` from her walk, index.js)
      const kn = a.sgKnee;
      const u = i / (HEM_N - 1);
      if (kn && wk > 0) {
        const wf = clamp((u - 0.3) / 0.7, 0, 1) ** 1.3;
        const push = kn.up * (0.55 + 0.45 * clamp(kn.fwd, 0, 1)) * wf * wk;
        tx += push * 0.3 * L * D.SC;
        ty -= push * 0.22 * L * D.SC;
        // (the back of it trailing, and the whole hem rocking side to side with her hips, a beat behind them)
        tx -= clamp((0.5 - u) / 0.5, 0, 1) * 0.08 * L * D.SC * wk;
        tx += Math.sin((a.sgWalkP ?? 0) * 2 * Math.PI - 1.2) * 0.07 * L * D.SC * wk;
      }
      ty += (sg.jolt ?? 0) * 0.04 * L * D.SC;
      const w = hemWeight(hemState(st, 'hem', i, tx, ty), tx, ty, dt, HEM_K[i], { ratio: 0.6, leash, give: leash * 0.5 });
      const h = fromRig(a, D, 'torso', [w.x, w.y]);
      d.push([h[0] - HEM_X[i], h[1] - (HEM_Y + HEM_DY[i])]);
    }
    st.d = d;
    return d;
  }
  // Square to us as she turns: her zip and pull come round to the middle of her front as she faces us (in three-quarters
  // they sit a little toward her near side), so nothing jumps as her drawing changes sides (tests/turns.test.js).
  const frontK = (a) => {
    const f = clamp(a.turnF ?? 0, 0, 1);
    return f * f * (3 - 2 * f);
  };
  const ZIP_X = 82.4;
  const zipX = (a) => ZIP_X + (CX - ZIP_X) * frontK(a);
  // (a point of the skirt moved with its hem: by the weights either side of it, the more the lower down)
  const warpOf = (d) => (p) => {
    const u = clamp((p[1] - SK_TOP) / (HEM_Y - SK_TOP), 0, 1.1);
    const w = u * u * (1.6 - 0.6 * u);
    const f = clamp(((p[0] - HEM_X[0]) / (HEM_X[HEM_N - 1] - HEM_X[0])) * (HEM_N - 1), 0, HEM_N - 1);
    const i = Math.min(HEM_N - 2, Math.floor(f));
    const t = f - i;
    return [p[0] + mix(d[i][0], d[i + 1][0], t) * w, p[1] + mix(d[i][1], d[i + 1][1], t) * w];
  };
  // the skirt's outline: its top on her body's own outline at the waist, flaring out evenly (a curve, no corner) to
  // the hem, so the coat's edge runs on round her waist with no notch where the top and the skirt meet
  // (its top's sides read off her body's own outline at rest (the skin keeps it: blTorsoRest), a hair outside it, so the
  // coat's edge runs on from the top's with no step in; the part check's garment rule, 2026-12-11)
  // (its sides: one smooth flare from her chest (15.6 out from her middle at 93, just past her chest's own outline) down
  // past her hips to the hem, curving out evenly all the way, never in at the waist nor bending at a corner)
  const aLine = (y) => 15.6 + 0.0027 * Math.max(0, y - 93) ** 2;
  const hullX = (a, y, side) => {
    const H = a.blTorsoRest;
    if (!H) return CX + side * 12;
    let best = null;
    for (let i = 0; i < H.length; i++) {
      const p = H[i];
      const q = H[(i + 1) % H.length];
      if ((p[1] - y) * (q[1] - y) > 0 || p[1] === q[1]) continue;
      const x = p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]);
      if ((x - CX) * side > 0 && (best === null || (x - CX) * side > (best - CX) * side)) best = x;
    }
    return best ?? CX + side * 12;
  };
  // (a padded coat doesn't follow her waist in: its sides run on the A-line from her chest to her hips, filled in over
  // the waist's dip (top's `fillIn`); its skirt's top starts on them)
  // (and never in from the padding above it: `reach`, her chest's edge each side, as the padding takes it)
  const sideX = (a, y, sd, reach = 0) => Math.max((hullX(a, y, sd) - CX) * sd, aLine(y), reach) * sd + CX;
  // (`ride`: where a point of its top, in her hips' frame, lies once it bends with her chest like the padding above it)
  const SKIRT = (a, edge = {}, ride = (q) => q) => {
    const side = (y, sd) => ride([sideX(a, y, sd, edge[sd]?.(y) ?? 0), y]);
    const R = [side(SK_TOP, 1), side(102, 1), side(105, 1), side(108, 1)];
    const L = [side(SK_TOP, -1), side(102, -1), side(105, -1), side(108, -1)];
    // (the hem moved out with its sides, each point by its share across: the far corner by the far side's shift, the
    // near by the near's)
    const sR = edge[1]?.shift ?? 0;
    const sL = edge[-1]?.shift ?? 0;
    const hx = (i) => HEM_X[i] + mix(-sL, sR, i / (HEM_N - 1));
    return [
      L[0], R[0], R[1], R[2], R[3], side(113, 1), side(119, 1), [hx(6), HEM_Y + HEM_DY[6]],
      ...[5, 4, 3, 2, 1].map((i) => [hx(i), HEM_Y + HEM_DY[i]]),
      [hx(0), HEM_Y + HEM_DY[0]], side(119, -1), side(113, -1), L[3], L[2], L[1],
    ];
  };
  function skirt(ctx, a, mode, D) {
    const W = warpOf(skirtCloth(a, D));
    const edge = { 1: edgeOf(a, D, 1), [-1]: edgeOf(a, D, -1) };
    // (its top bends with her chest as the padding does, so where they meet her side runs on in one line)
    const ride = (q) => fromRig(a, D, 'torso', ridden(a, D, q));
    const S = SKIRT(a, edge, ride).map(W);
    // (its hem's points, moved out with its sides as SKIRT moves them)
    const HX = HEM_X.map((x, i) => x + mix(-edge[-1].shift, edge[1].shift, i / (HEM_N - 1)));
    ctx.save();
    enter(ctx, a, D, 'torso');
    smooth(ctx, S);
    paint(ctx, a, mode, coatFill(ctx, a), (lw + 0.1) / D.SC, O.coat.ink);
    if (mode === 'line') {
      // (the fur along the hem stands a little proud of the coat: its own soft outline under it)
      stroke(ctx, HX.map((x, i) => W([x, HEM_Y + HEM_DY[i] + 0.4])), O.fur.ink, 3.2 + (lw + 0.1) / D.SC);
    }
    if (mode === 'fill') {
      ctx.save();
      smooth(ctx, S);
      ctx.clip();
      // deeper toward the hem and down her far side, where it turns away from the light
      const vg = ctx.createLinearGradient(0, SK_TOP, 0, HEM_Y + 2);
      vg.addColorStop(0, rgbaOf(O.coat.sh, 0));
      vg.addColorStop(1, rgbaOf(O.coat.sh, 0.35));
      ctx.fillStyle = vg;
      ctx.fillRect(56, SK_TOP - 2, 50, 30);
      const sk = SKIRT(a, edge, ride);
      const farEdge = [[sk[0][0], SK_TOP - 2], ...sk.slice(-3).reverse(), sk[sk.length - 4], sk[sk.length - 5], [HX[0], HEM_Y + HEM_DY[0] + 2]].map(W);
      for (let k = 14; k >= 1; k--) stroke(ctx, farEdge, rgbaOf(O.coat.sh, 0.06), k * 0.7);
      // two quilted puffs round her, each seam bowing down a little in the middle with her shape
      for (const y of [109, 117]) quilt(ctx, [[60, y], [70, y + 0.9], [80, y + 1.3], [90, y + 0.9], [100, y]].map(W));
      // her zip down the front, from under the drawstring to the hem, the coral lining showing a sliver beside it
      const zx = zipX(a);
      const zip = [[zx, SK_TOP + 1], [zx + 0.3, 112], [zx + 0.6, HEM_Y + 0.6]].map(W);
      stroke(ctx, zip.map(([x, y]) => [x + 0.7, y]), flashed(a, O.lin.base), 0.7);
      stroke(ctx, zip, rgbaOf(O.coat.deep, 0.9), 0.5);
      stroke(ctx, zip.map(([x, y]) => [x - 0.5, y]), rgbaOf(O.coat.hi, 0.6), 0.3);
      // a little snowflake on the skirt, low on her near side
      const [fx, fy] = W([88.6, 120.6]);
      flake(ctx, fx, fy, 1.4, 0.3, O.coat.hi, 0.9);
      ctx.restore();
      // the fur along the hem, over the coat's edge, and the coral lining peeking under it at the front opening
      furRoll(ctx, a, HX.map((x, i) => W([x, HEM_Y + HEM_DY[i] + 0.4])), 3.2);
    }
    ctx.restore();
  }

  // ---------- the coat's top (chest frame, painted inside her body's outline), its drawstring and its collar ----------
  const DS_Y = 101.4;
  // (over her waist's dip each side, from her chest to her hips: the coat's padding, straight down. It rides her
  // shoulders at its top, then her hips from her chest down, so its side is one straight line with the skirt's below it
  // however her chest turns against her hips; `edgeOf` keeps it out past her body's edge in either frame)
  // (never in from her body's own edge above it, from her shoulder down: when she lifts an arm or twists, her shoulder's
  // side rounds out past the A-line, and the padding falls straight down from it, never stepping back in; seen from
  // each bone the padding rides, plus the outline's bulge between its points and the coat's ink beyond it)
  // (worked out once a frame: kept on her with the body outline it was read from)
  // (how far past her body's edge the padding keeps: past the body's own outline stroke, half its width, and a little)
  const PAD_OUT = 0.6;
  const edgeOf = (a, D, sd) => {
    const memo = a.mo && (a.mo.sgEdge ??= {});
    if (memo && memo.pts === a.blTorsoPts && memo[sd]) return memo[sd];
    const E = [];
    for (const bone of ['chest', 'torso']) {
      const p = D.J[D.PIV[bone]];
      const inv = invM(a.blMat(bone));
      for (const q of a.blTorsoPts) {
        const r = apply(inv, q);
        const x = r[0] / D.SC + p[0];
        const y = r[1] / D.SC + p[1];
        if (y > 76 && y < 102) E.push([y, (x - CX) * sd]);
      }
    }
    // (above her chest the padding follows her shoulder's slope; from her chest down, the flare, moved out whole as far
    // as her body's edge pokes past its start (a raised shoulder), so it stays one smooth curve to the hem: `shift`)
    let top = 0;
    for (const [, ex] of E) top = Math.max(top, ex + PAD_OUT);
    const shift = Math.max(0, top - aLine(93));
    const f = (y) => {
      if (y >= 93) return aLine(y) + shift;
      let r = 0;
      for (const [ey, ex] of E) if (ey <= y + 1.5) r = Math.max(r, ex + PAD_OUT);
      return r;
    };
    f.shift = shift;
    if (memo) {
      if (memo.pts !== a.blTorsoPts) {
        memo.pts = a.blTorsoPts;
        delete memo[1];
        delete memo[-1];
        delete memo.pad1;
        delete memo['pad-1'];
      }
      memo[sd] = f;
    }
    return f;
  };
  const FILL_Y = [85.6, 86.6, 88.6, 90.2, 93, 98.6, 101.6, 105, 108.4, 108.6];
  const fillIn = (sd, W) => FILL_Y.map((y, i) => [CX + sd * (i === 0 || i === FILL_Y.length - 1 ? 11 : W(y)), y]);
  const ridden = (a, D, q) => {
    const y = q[1];
    const at = (bone) => toRig(a, D, bone, q);
    if (y <= 90) return at('chest');
    if (y < 95) return mixP(at('chest'), at('torso'), (y - 90) / 5);
    return at('torso');
  };
  const padOf = (a, D, sd) => {
    const memo = a.mo?.sgEdge;
    const key = `pad${sd}`;
    const W = edgeOf(a, D, sd);
    if (memo && memo[key]) return memo[key];
    const P = fillIn(sd, W).map((q) => ridden(a, D, q));
    if (memo) memo[key] = P;
    return P;
  };
  // (the coat's top as one shape: her body's outline and the padding each side, so its shading and quilting run on
  // over the padding as one cloth)
  const coatPath = (ctx, a, D) => {
    bodyPath(ctx, a);
    const dir = Math.sign(areaOf(a.blTorsoPts));
    for (const sd of [-1, 1]) smoothSub(ctx, padOf(a, D, sd), dir);
  };
  // (its outline; its fill is the top's own, clipped to `coatPath`, and below the drawstring the skirt, as wide)
  function sides(ctx, a, mode, D) {
    if (mode !== 'line') return;
    for (const sd of [-1, 1]) {
      ctx.save();
      smooth(ctx, padOf(a, D, sd));
      ctx.lineWidth = lw + 0.1;
      ctx.strokeStyle = flashed(a, O.coat.ink);
      ctx.stroke();
      ctx.restore();
    }
  }
  function top(ctx, a, mode, D) {
    if (!a.blTorsoPts) return;
    sides(ctx, a, mode, D);
    if (mode === 'line') {
      // (the coat's edge is her body's own outline from her collar down: drawn over it in the coat's ink, a touch
      // wider, so no skin-coloured line shows round the coat)
      ctx.save();
      ctx.save();
      enter(ctx, a, D, 'chest');
      ctx.beginPath();
      ctx.rect(40, 84.6, 80, 40);
      ctx.restore();
      ctx.clip();
      bodyPath(ctx, a);
      ctx.lineWidth = lw + 0.12;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.coat.ink;
      ctx.stroke();
      ctx.restore();
    }
    if (mode === 'fill') {
      ctx.save();
      coatPath(ctx, a, D);
      ctx.clip();
      ctx.save();
      enter(ctx, a, D, 'chest');
      ctx.fillStyle = coatFill(ctx, a);
      // (down to just under the drawstring, tucked behind it: below it only the skirt shows)
      ctx.fillRect(56, 76, 50, 28.4);
      // the shade under her chest and down her far side
      // (deepest just over the drawstring, easing back by the top's lower edge to the skirt's own shade there, so top and
      // skirt meet in one tone)
      const sg = ctx.createLinearGradient(0, 92, 0, 104.4);
      sg.addColorStop(0, rgbaOf(O.coat.sh, 0));
      sg.addColorStop(0.65, rgbaOf(O.coat.sh, 0.3));
      sg.addColorStop(1, rgbaOf(O.coat.sh, 0.06));
      ctx.fillStyle = sg;
      ctx.fillRect(56, 92, 50, 12);
      ctx.restore();
      ctx.restore();
      // (where her far sleeve lies behind the body's edge: the edge's last soft pixel of skin painted over in the coat's
      // own colour, so sleeve and coat meet as one cloth with no pale hairline between them)
      const PF = a.mo?.sgSl?.sF?.pts;
      if (PF) {
        ctx.save();
        sleeveShape(ctx, PF);
        ctx.clip();
        // (the path in the rig's space, stroked in her chest's frame so the coat's gradient lies as it does on the coat)
        bodyPath(ctx, a);
        enter(ctx, a, D, 'chest');
        ctx.strokeStyle = coatFill(ctx, a);
        ctx.lineWidth = (lw + 0.12) / D.SC;
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      coatPath(ctx, a, D);
      ctx.clip();
      ctx.save();
      enter(ctx, a, D, 'chest');
      // its quilted puffs across her chest
      // (edge to edge like the skirt's, over the padding too; the clip ends them at her sides)
      for (const y of [91.6, 96.6]) quilt(ctx, [[58, y - 0.3], [62, y], [71, y + 0.8], [80, y + 1.1], [89, y + 0.8], [98, y], [102, y - 0.3]]);
      // the zip up the front to the collar, its snowflake pull just under the collar
      const zx = zipX(a);
      const zip = [[zx - 0.4, 87], [zx - 0.2, 94], [zx, DS_Y]];
      stroke(ctx, zip.map(([x, y]) => [x + 0.7, y]), flashed(a, O.lin.base), 0.7);
      stroke(ctx, zip, rgbaOf(O.coat.deep, 0.9), 0.5);
      stroke(ctx, zip.map(([x, y]) => [x - 0.5, y]), rgbaOf(O.coat.hi, 0.6), 0.3);
      stroke(ctx, [[zx - 0.3, 88.4], [zx - 0.1, 91.2]], flashed(a, O.fur.ink), 0.6);
      flake(ctx, zx - 0.1, 92.2, 1.2, 0.2, '#ffffff', 1);
      ctx.restore();
      ctx.restore();
    }
    // the coral drawstring round her waist (over the seam where top and skirt meet), its two toggles hanging at the
    // zip; drawn inside her outline
    if (mode === 'fill') {
      ctx.save();
      // (all the way round her to the coat's edges each side, clipped to them)
      coatPath(ctx, a, D);
      ctx.clip();
      enter(ctx, a, D, 'waistB');
      const zx = zipX(a);
      const ds = [[58, DS_Y - 1.1], [62, DS_Y - 0.7], [71, DS_Y + 0.3], [80, DS_Y + 0.7], [89, DS_Y + 0.3], [98, DS_Y - 0.7], [102, DS_Y - 1.1]];
      stroke(ctx, ds.map(([x, y]) => [x, y + 0.5]), rgbaOf(O.coat.deep, 0.5), 1.8);
      stroke(ctx, ds, flashed(a, O.lin.base), 1.3);
      stroke(ctx, ds.map(([x, y]) => [x, y - 0.4]), rgbaOf(O.lin.lt, 0.8), 0.4);
      for (const [dx, len] of [[-1.2, 4.4], [1.4, 3.6]]) {
        const p0 = [zx + dx * 0.4, DS_Y + 0.6];
        const p1 = [zx + dx, DS_Y + len];
        stroke(ctx, [p0, mixP(p0, p1, 0.5), p1], flashed(a, O.lin.sh), 0.55);
        ctx.beginPath();
        ctx.ellipse(p1[0], p1[1] + 0.5, 0.8, 1, 0, 0, TAU);
        ctx.fillStyle = flashed(a, O.fur.base);
        ctx.fill();
        ctx.strokeStyle = O.fur.ink;
        ctx.lineWidth = 0.3;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // her collar: a round white fur roll up under her chin, all the way round her neck (chest frame; its back half
  // under her neck, drawn first, its front over it)
  const COLLAR = { x: 80.6, y: 86.4, rx: 9.6, ry: 2.6, w: 3.6 };
  const collarArc = (from, to) => {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const an = mix(from, to, k / 12);
      pts.push([COLLAR.x + Math.cos(an) * COLLAR.rx, COLLAR.y + Math.sin(an) * COLLAR.ry]);
    }
    return pts;
  };
  function collar(ctx, a, mode, D) {
    ctx.save();
    enter(ctx, a, D, 'chest');
    const front = collarArc(Math.PI * 1.02, -0.02);
    if (mode === 'line') {
      stroke(ctx, collarArc(Math.PI, Math.PI * 2), O.fur.ink, COLLAR.w + (lw + 0.1) / D.SC);
      stroke(ctx, front.map(([x, y]) => [x, y + 0.2]), O.fur.ink, COLLAR.w + (lw + 0.1) / D.SC);
    } else {
      // (the back of the roll behind her neck, in shade)
      stroke(ctx, collarArc(Math.PI, Math.PI * 2), flashed(a, O.fur.sh), COLLAR.w);
      furRoll(ctx, a, front.map(([x, y]) => [x, y + 0.2]), COLLAR.w);
      // (its shade on her coat under it)
      band(ctx, front.map(([x, y]) => [x, y + COLLAR.w * 0.62]), O.coat.deep, 0.25, 1.2);
    }
    ctx.restore();
  }
  // (the top of her collar, in the chest frame's kid units: for the head check's posture test)
  const collarTop = () => [[COLLAR.x - 6, COLLAR.y - COLLAR.w * 0.5], [COLLAR.x, COLLAR.y - COLLAR.w * 0.5 + COLLAR.ry * 0.0], [COLLAR.x + 6, COLLAR.y - COLLAR.w * 0.5]];

  // ---------- her sleeves: puffy, quilted at the elbow, white fur cuffs (rig space) ----------
  // (built on the arm's own outline this frame (the skin keeps it: blShapes), wider all along, so the sleeve covers
  // the whole arm from inside her body to the wrist, its round shoulder too)
  function sleeveCloth(a, D, side) {
    const st = (a.mo.sgSl ??= {});
    const S = (st[`s${side}`] ??= {});
    if (S.at === a.now && S.pts) return S.pts;
    const A = a.blShapes?.[`arm${side}`];
    if (!A) return null;
    const dt = Math.max(0, Math.min(0.05, S.at == null ? 0 : (a.now ?? 0) - S.at));
    S.at = a.now;
    const Wr = A.wr;
    // (the puffs lag a beat behind the arm, then settle: a little spring on how full they are)
    const speed = S.prev ? Math.hypot(Wr[0] - S.prev[0], Wr[1] - S.prev[1]) / Math.max(dt, 1 / 120) : 0;
    S.prev = Wr;
    const goal = clamp(speed / (60 * D.SC), 0, 1) * 0.08;
    S.v = (S.v ?? 0) + ((goal - (S.puff ?? 0)) * 90 - (S.v ?? 0) * 12) * dt;
    S.puff = (S.puff ?? 0) + S.v * dt;
    const k = D.SC;
    const p = 1 + (S.puff ?? 0);
    // (the arm's own line, its round shoulder first: the sleeve is the arm's own shape, grown)
    const pts = A.pts;
    const n = pts.length;
    // padded: wider than the arm all along, full over the upper arm and the forearm, a little in at the elbow
    const wl = A.wl.map((w, i) => {
      if (i === 0) return w * 1.12 + 0.8 * k;
      const u = (i - 1) / (n - 2);
      const bump = Math.exp(-(((u - 0.36) / 0.14) ** 2)) * 0.22 + Math.exp(-(((u - 0.76) / 0.12) ** 2)) * 0.18;
      return w * 1.2 * (1 + bump * p) + 0.9 * k;
    });
    S.pts = { Sh: A.sh, E: A.el, Wr, pts, wl, k, ball: wl[0] / 2 };
    return S.pts;
  }
  // the sleeve's shape: built the way the arm is (a round at each of its points, joined by their tangents), grown, so
  // it covers the arm exactly wherever it bends (a smoothed outline cut inside the arm's rounds at the shoulder)
  const sleeveShape = (ctx, P) => {
    ctx.beginPath();
    const { pts, wl } = P;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const r = wl[i] / 2;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
      if (i) {
        const [x0, y0] = pts[i - 1];
        const r0 = wl[i - 1] / 2;
        const dx = x - x0;
        const dy = y - y0;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
        ctx.lineTo(x + nx * r, y + ny * r);
        ctx.lineTo(x - nx * r, y - ny * r);
        ctx.lineTo(x0 - nx * r0, y0 - ny * r0);
        ctx.closePath();
      }
    }
  };
  function sleeve(ctx, a, mode, D, side) {
    const P = sleeveCloth(a, D, side);
    if (!P) return;
    const far = side === 'F';
    ctx.save();
    sleeveShape(ctx, P);
    if (mode === 'line') {
      ctx.lineWidth = lw + 0.12;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.coat.ink;
      ctx.stroke();
      // (the cuff's fur stands proud of the sleeve)
      const cuff = cuffOf(P);
      stroke(ctx, cuff, O.fur.ink, 3.4 * P.k + lw + 0.12);
    } else {
      // (one cloth in one light with the coat: the coat's own gradient, laid across her chest's frame this frame, so where
      // sleeve and coat meet at the shoulder they're the same colour)
      ctx.save();
      enter(ctx, a, D, 'chest');
      ctx.fillStyle = coatFill(ctx, a);
      ctx.fill();
      ctx.restore();
      ctx.save();
      sleeveShape(ctx, P);
      ctx.clip();
      const k = P.k;
      // a soft light down the puffs' lit side, a shade down their other side
      const along = (u, off) => {
        const m = P.pts.length - 1;
        const f = 1 + u * (m - 1);
        const i = Math.min(m - 1, Math.floor(f));
        const t = f - i;
        const q0 = P.pts[i];
        const q1 = P.pts[i + 1];
        const l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1;
        const nx = -(q1[1] - q0[1]) / l;
        const ny = (q1[0] - q0[0]) / l;
        const w = mix(P.wl[i], P.wl[i + 1], t);
        return [mix(q0[0], q1[0], t) + nx * w * off, mix(q0[1], q1[1], t) + ny * w * off];
      };
      const lit = [0.34, 0.5, 0.64, 0.8, 0.94].map((u) => along(u, -0.22));
      const shade = [0.34, 0.5, 0.64, 0.8, 0.94].map((u) => along(u, 0.32));
      band(ctx, shade, O.coat.sh, far ? 0.5 : 0.45, 2.6 * k);
      band(ctx, lit, O.coat.hi, far ? 0.3 : 0.65, 1.6 * k);
      // the quilting seam across the elbow, and one across the upper arm
      for (const u of [0.56, 0.9]) {
        const seam = [along(u, -0.48), along(u, 0), along(u, 0.48)];
        const c2 = [seam[0], [seam[1][0], seam[1][1] + 0.6 * k], seam[2]];
        stroke(ctx, c2, rgbaOf(O.coat.deep, 0.75), 0.45 * k);
        band(ctx, c2.map(([x, y]) => [x, y + 1 * k]), O.coat.hi, far ? 0.3 : 0.6, 1.1 * k);
      }
      ctx.restore();
      // the fur cuff round her wrist
      furRoll(ctx, a, cuffOf(P), 3.4 * P.k, P.k);
    }
    ctx.restore();
  }
  // (the cuff: across the sleeve's mouth, a little up the arm from the wrist)
  const cuffOf = (P) => {
    const n = P.pts.length;
    const W0 = P.pts[n - 1];
    const E0 = P.pts[n - 2];
    const l = Math.hypot(W0[0] - E0[0], W0[1] - E0[1]) || 1;
    const ux = (W0[0] - E0[0]) / l;
    const uy = (W0[1] - E0[1]) / l;
    const c = [W0[0] - ux * 1.4 * P.k, W0[1] - uy * 1.4 * P.k];
    const h = P.wl[n - 1] * 0.56;
    return [[c[0] + uy * h, c[1] - ux * h], [c[0] + ux * 0.4 * P.k, c[1] + uy * 0.4 * P.k], [c[0] - uy * h, c[1] + ux * h]];
  };
  const sleeveEnds = (a, side) => {
    const P = a.mo?.sgSl?.[`s${side}`]?.pts;
    if (!P) return null;
    // (where the sleeve comes out of her coat on her outline: up and out on its shoulder's round, away from her middle
    // (from the arm's root inside her body to its shoulder), and under the arm below it)
    const i = Math.round((P.pts.length - 1) * 0.3);
    const sh = tubeOf(P.pts, P.wl);
    const r0 = P.pts[1];
    const l = Math.hypot(P.Sh[0] - r0[0], P.Sh[1] - r0[1]) || 1;
    const ox = (P.Sh[0] - r0[0]) / l;
    const oy = (P.Sh[1] - r0[1]) / l;
    const dx = ox * 0.75;
    const dy = oy * 0.75 - 0.66;
    const dl = Math.hypot(dx, dy) || 1;
    return { top: [P.Sh[0] + (dx / dl) * P.ball, P.Sh[1] + (dy / dl) * P.ball], pit: sh[sh.length - 1 - i], cuff: P.Wr };
  };

  // ---------- her tights and snow boots (rig space, over the base's legs and feet) ----------
  function tights(ctx, a, mode, side) {
    const L = a.blShapes?.[`leg${side}`];
    if (!L) return;
    if (mode === 'line') {
      // (her tights' edge in their own deep lilac over her leg's outline, from under her coat to her boot)
      fillPoly(ctx, tubeOf(L.pts.slice(3), L.wl.slice(3)));
      ctx.lineWidth = lw + 0.08;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = O.tights.deep;
      ctx.stroke();
      return;
    }
    const far = side === 'F';
    ctx.save();
    fillPoly(ctx, tubeOf(L.pts, L.wl));
    ctx.clip();
    const top = L.pts[0];
    const bot = L.pts[L.pts.length - 1];
    const g = ctx.createLinearGradient(top[0] - L.wl[0], 0, top[0] + L.wl[0], 0);
    g.addColorStop(0, flashed(a, far ? O.tights.sh : O.tights.base));
    g.addColorStop(1, flashed(a, far ? O.tights.base : O.tights.lt));
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(top[0], bot[0]) - 40, top[1] - 10, 80, bot[1] - top[1] + 20);
    // the knit: a soft light down its middle, a fine rib or two, a shade at the knee
    band(ctx, L.pts.map(([x, y], i) => [x + L.wl[i] * 0.16, y]), '#ffffff', far ? 0.18 : 0.38, L.wl[2] * 0.22);
    for (const off of [-0.2, 0.06]) stroke(ctx, L.pts.map(([x, y], i) => [x + L.wl[i] * off, y]), rgbaOf(O.tights.deep, 0.2), L.wl[2] * 0.04);
    ctx.restore();
  }
  function boot(ctx, a, mode, D, side) {
    const L = a.blShapes?.[`leg${side}`];
    const F = a.blShapes?.[`foot${side}`];
    if (!L || !F) return;
    const far = side === 'F';
    const k = D.SC;
    const n = L.pts.length;
    // the shaft: the lower part of her shin, a little wider than it, from just under the knee's swell down to the ankle
    const from = Math.max(0, Math.round(n * 0.76));
    const sp = L.pts.slice(from);
    const sw = L.wl.slice(from).map((w) => w * 1.14);
    const shaft = tubeOf(sp, sw);
    // the foot: the base's own foot, puffed up round
    ctx.save();
    ctx.transform(...F.M);
    const foot = F.pts.map(([x, y]) => [x * 1.14 + 0.3 * k, y * 1.12 - 0.3 * k]);
    smooth(ctx, foot);
    paint(ctx, a, mode, far ? O.fur.sh : O.fur.base, lw + 0.12, O.fur.ink);
    if (mode === 'fill') {
      ctx.save();
      smooth(ctx, foot);
      ctx.clip();
      // its mint rubber sole and toe cap, a light along the top of the foot
      const ys = Math.max(...foot.map((p) => p[1]));
      ctx.fillStyle = flashed(a, far ? O.sole.sh : O.sole.base);
      ctx.fillRect(-20 * k, ys - 1.8 * k, 40 * k, 4 * k);
      stroke(ctx, [[-8 * k, ys - 1.9 * k], [12 * k, ys - 1.9 * k]], rgbaOf('#ffffff', 0.6), 0.4 * k);
      // a round mint toe cap, lit on top
      const xs = Math.max(...foot.map((q) => q[0]));
      ctx.beginPath();
      ctx.ellipse(xs - 2.2 * k, ys - 2.4 * k, 3.4 * k, 2.8 * k, 0, 0, TAU);
      ctx.fillStyle = flashed(a, far ? O.sole.sh : O.sole.base);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(xs - 2 * k, ys - 3.8 * k, 1.6 * k, 0.6 * k, -0.2, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fill();
      // a soft shade along the top of the foot, where the shaft comes down into it
      band(ctx, [[-4 * k, ys - 5.6 * k], [1 * k, ys - 5.2 * k], [5 * k, ys - 4.2 * k]], O.fur.deep, 0.35, 1.2 * k);
      ctx.restore();
    }
    ctx.restore();
    // the shaft over the foot's top
    ctx.save();
    smooth(ctx, shaft);
    paint(ctx, a, mode, far ? O.fur.sh : O.fur.base, lw + 0.12, O.fur.ink);
    if (mode === 'fill') {
      ctx.save();
      smooth(ctx, shaft);
      ctx.clip();
      band(ctx, sp.map(([x, y], i) => [x + sw[i] * 0.2, y]), O.fur.hi, far ? 0.4 : 0.9, sw[0] * 0.3);
      band(ctx, sp.map(([x, y], i) => [x - sw[i] * 0.3, y]), O.fur.deep, 0.35, sw[0] * 0.26);
      ctx.restore();
      // its fluffy fur cuff round the top
      const c0 = sp[0];
      const c1 = sp[1];
      const l = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) || 1;
      const nx = -(c1[1] - c0[1]) / l;
      const ny = (c1[0] - c0[0]) / l;
      const h = sw[0] * 0.62;
      furRoll(ctx, a, [[c0[0] + nx * h, c0[1] + ny * h], [c0[0], c0[1] + 0.5 * k], [c0[0] - nx * h, c0[1] - ny * h]], 3.4 * k, k);
      // a mint strap round the ankle, fastened with a snowflake button on the outside
      const ia = Math.round((sp.length - 1) * 0.72);
      const q0 = sp[ia];
      const q1 = sp[Math.min(sp.length - 1, ia + 1)];
      const l2 = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1;
      const mx = -(q1[1] - q0[1]) / l2;
      const my = (q1[0] - q0[0]) / l2;
      const h2 = sw[ia] * 0.5;
      const strap = [[q0[0] + mx * h2, q0[1] + my * h2], [q0[0], q0[1] + 0.4 * k], [q0[0] - mx * h2, q0[1] - my * h2]];
      ctx.save();
      smooth(ctx, shaft);
      ctx.clip();
      stroke(ctx, strap, flashed(a, far ? O.sole.sh : O.sole.base), 1.6 * k);
      stroke(ctx, strap.map(([x, y]) => [x, y - 0.5 * k]), 'rgba(255,255,255,0.45)', 0.4 * k);
      ctx.restore();
      flake(ctx, strap[0][0] - mx * 0.8 * k, strap[0][1] - my * 0.8 * k, 1 * k, 0.2, '#ffffff', 1);
    } else {
      const c0 = sp[0];
      const c1 = sp[1];
      const l = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) || 1;
      const nx = -(c1[1] - c0[1]) / l;
      const ny = (c1[0] - c0[0]) / l;
      const h = sw[0] * 0.62;
      stroke(ctx, [[c0[0] + nx * h, c0[1] + ny * h], [c0[0], c0[1] + 0.5 * k], [c0[0] - nx * h, c0[1] - ny * h]], O.fur.ink, 3.4 * k + lw + 0.12);
    }
    ctx.restore();
  }

  // ---------- her shaved ice, upright in her hand (rig space) ----------
  function ice(ctx, a, mode, D, side) {
    const hs = a.blShapes?.[`hand${side}`];
    if (!hs) return;
    let c = apply(hs.M, hs.c);
    // (turning, it comes to the middle between both her hands, the same from either side when her drawing changes over)
    const mid = clamp(a.sg?.iceMid ?? 0, 0, 1);
    const ho = a.blShapes?.[`hand${side === 'N' ? 'F' : 'N'}`];
    if (mid > 0 && ho) {
      const o = apply(ho.M, ho.c);
      c = [c[0] + ((o[0] - c[0]) / 2) * mid, c[1] + ((o[1] - c[1]) / 2) * mid];
    }
    const k = D.SC;
    const sg = a.sg ?? {};
    // (held by its base in her fingers, so the cup shows above them, tipped a touch with her wrist)
    const tilt = clamp(sg.iceTilt ?? 0, -0.6, 0.6);
    ctx.save();
    ctx.translate(c[0], c[1] - 5.6 * k);
    ctx.rotate(tilt);
    ctx.scale(k, k);
    const H = 7;
    const T0 = 4.2;
    const B0 = 3;
    const cup = [[-T0, -H * 0.5], [T0, -H * 0.5], [B0, H * 0.5], [-B0, H * 0.5]];
    // the shaved ice heaped in a round dome over the cup's rim
    const dome = [];
    for (let i = 0; i <= 16; i++) {
      const an = Math.PI + (i / 16) * Math.PI;
      dome.push([Math.cos(an) * (T0 + 0.6), -H * 0.5 + Math.sin(an) * 4.6]);
    }
    dome.push([T0 + 0.6, -H * 0.5 + 0.6], [-T0 - 0.6, -H * 0.5 + 0.6]);
    const domePath = () => smooth(ctx, dome);
    const cupPath = () => smooth(ctx, [[-T0 - 0.3, -H * 0.5], [0, -H * 0.5 - 0.3], [T0 + 0.3, -H * 0.5], [B0 + 0.2, H * 0.5], [0, H * 0.5 + 0.3], [-B0 - 0.2, H * 0.5]]);
    if (mode === 'line') {
      // (her spoon-straw's outline first, under everything)
      stroke(ctx, [[1.2, -H * 0.5 - 1], [2.6, -H * 0.5 - 5], [3.4, -H * 0.5 - 8.2]], O.cup.ink, 1.1 + lw * 2 / k);
      domePath();
      paint(ctx, a, mode, null, lw / k, O.fur.ink);
      cupPath();
      paint(ctx, a, mode, null, lw / k, O.cup.ink);
      ctx.restore();
      return;
    }
    // the spoon-straw stuck in the ice, behind the front of the dome
    stroke(ctx, [[1.2, -H * 0.5 - 1], [2.6, -H * 0.5 - 5], [3.4, -H * 0.5 - 8.2]], flashed(a, O.straw.base), 1.1);
    stroke(ctx, [[1.4, -H * 0.5 - 1.4], [2.7, -H * 0.5 - 5], [3.3, -H * 0.5 - 7.8]], rgbaOf(O.straw.lt, 0.8), 0.35);
    ctx.beginPath();
    ctx.ellipse(3.5, -H * 0.5 - 8.4, 0.9, 0.5, -0.5, 0, TAU);
    ctx.fillStyle = flashed(a, O.straw.base);
    ctx.fill();
    // the dome: snow-white, a cold blue shade underneath and down its far side
    domePath();
    const dg = ctx.createRadialGradient(1.2, -H * 0.5 - 3.2, 0.4, 0, -H * 0.5 - 1, 6);
    dg.addColorStop(0, flashed(a, O.ice.hi));
    dg.addColorStop(0.55, flashed(a, O.ice.base));
    dg.addColorStop(1, flashed(a, O.ice.sh));
    ctx.fillStyle = dg;
    ctx.fill();
    ctx.save();
    domePath();
    ctx.clip();
    // two syrups soaking down from the top: strawberry over her far side, blue over her near, each soft-edged with a
    // brighter streak where it pours
    for (const [x0, col, lt] of [[-1.8, O.ice.berry, O.ice.berryLt], [2, O.ice.blue, O.ice.blueLt]]) {
      const g = ctx.createRadialGradient(x0, -H * 0.5 - 4.6, 0.2, x0, -H * 0.5 - 3, 3.6);
      g.addColorStop(0, rgbaOf(col, 0.9));
      g.addColorStop(0.6, rgbaOf(col, 0.55));
      g.addColorStop(1, rgbaOf(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-8, -H * 0.5 - 6, 16, 8);
      band(ctx, [[x0 - 0.6, -H * 0.5 - 4.4], [x0 - 0.2, -H * 0.5 - 2.4], [x0 + 0.2, -H * 0.5 - 0.6]], lt, 0.7, 0.6);
    }
    // the shaved ice's grain: a few soft white flecks and a cold shade along its foot
    for (const [x, y] of [[-2.6, -6.4], [0.4, -7.6], [2.8, -6], [-0.8, -5.2], [1.6, -4.6], [-3.4, -4.8]]) {
      ctx.beginPath();
      ctx.arc(x, y, 0.32, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
    }
    band(ctx, [[-T0, -H * 0.5 + 0.2], [0, -H * 0.5 + 0.5], [T0, -H * 0.5 + 0.2]], O.ice.sh, 0.7, 1);
    ctx.restore();
    // the paper cup: white with coral stripes, a fold of shade on its far side, a rolled rim
    cupPath();
    ctx.fillStyle = flashed(a, O.cup.white);
    ctx.fill();
    ctx.save();
    cupPath();
    ctx.clip();
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 1.6 - 0.45, -H * 0.5 - 1);
      ctx.lineTo(i * 1.6 + 0.45, -H * 0.5 - 1);
      ctx.lineTo(i * 1.15 + 0.32, H * 0.5 + 1);
      ctx.lineTo(i * 1.15 - 0.32, H * 0.5 + 1);
      ctx.closePath();
      ctx.fillStyle = flashed(a, O.cup.stripe);
      ctx.fill();
    }
    const cg = ctx.createLinearGradient(-T0, 0, T0, 0);
    cg.addColorStop(0, rgbaOf(O.cup.sh, 0.8));
    cg.addColorStop(0.45, rgbaOf(O.cup.sh, 0));
    cg.addColorStop(0.8, 'rgba(255,255,255,0)');
    cg.addColorStop(1, 'rgba(255,255,255,0.6)');
    ctx.fillStyle = cg;
    ctx.fillRect(-6, -H, 12, H * 2);
    stroke(ctx, [[-T0, -H * 0.5 + 0.3], [0, -H * 0.5 + 0.6], [T0, -H * 0.5 + 0.3]], 'rgba(255,255,255,0.95)', 0.8);
    ctx.restore();
    ctx.restore();
  }

  // ---------- her moves' effects (drawn in her torso's frame, kid units, her front at +x) ----------
  // (cute and soft: round puffs, smooth curls and little snowflakes, never spiky; each with a cool blue edge so it reads
  // on snow and on a pale wall alike)
  const puff = (ctx, x, y, r, al, cols = ['#ffffff', '#d8ecff', '#8cc6f2']) => {
    if (al <= 0.01 || r <= 0.05) return;
    const g = ctx.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
    g.addColorStop(0, rgbaOf(cols[0], 0.95 * al));
    g.addColorStop(0.6, rgbaOf(cols[1], 0.8 * al));
    g.addColorStop(0.88, rgbaOf(cols[2], 0.5 * al));
    g.addColorStop(1, rgbaOf(cols[2], 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.88, 0, 0, TAU);
    ctx.fill();
  };
  const fxAt = (a, D, bone, q) => fromRig(a, D, 'torso', toRig(a, D, bone, q));
  // (her head's middle and her mouth, in the head bone's kid units: index.js HCX/HCY and the mouth under them)
  const HEAD_C = [81, 61.7];
  const MOUTH = [82.4, 74.6];
  function fx(ctx, a, D) {
    const list = a.sgFx ?? [];
    const c = a.sg?.catch;
    if (!list.length && !c) return;
    const T = a.sgHold ?? 'N';
    ctx.save();
    enter(ctx, a, D, 'torso');
    for (const f of list) {
      if (f.k === 'freeze') {
        // the cold bursting out of her head: two soft rings of frost swelling out, a ring of snowflakes thrown wide
        const p = clamp(f.T / 0.8, 0, 1);
        const o = fxAt(a, D, 'head', HEAD_C);
        const al = Math.sin(Math.PI * Math.min(1, p * 1.3)) * (1 - p * 0.3);
        for (const [lag, w0] of [[0, 3.4], [0.18, 2.2]]) {
          const q = clamp((p - lag) / (1 - lag), 0, 1);
          if (q <= 0) continue;
          const r = 26 + q * 22;
          for (const [w, col, k] of [[w0 + 1.6, '#8cc6f2', 0.7], [w0, '#ffffff', 1]]) {
            ctx.beginPath();
            ctx.ellipse(o[0], o[1], r, r * 0.8, 0, 0, TAU);
            ctx.strokeStyle = rgbaOf(col, al * k * (1 - q));
            ctx.lineWidth = w * (1 - q * 0.6);
            ctx.stroke();
          }
        }
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * TAU + 0.3;
          const q = clamp(p * 1.2 - (i % 3) * 0.05, 0, 1);
          const r = 24 + q * (20 + (i % 3) * 5);
          flake(ctx, o[0] + Math.cos(an) * r, o[1] + Math.sin(an) * r * 0.8, 2.4 + (i % 2) * 0.6, q * 3 + i, '#ffffff', al);
          flake(ctx, o[0] + Math.cos(an) * r, o[1] + Math.sin(an) * r * 0.8, 3.2 + (i % 2) * 0.6, q * 3 + i, '#8cc6f2', al * 0.35);
        }
      } else if (f.k === 'fling') {
        // a round clump of syrupy shaved ice tossed out ahead of her: up in an arc and down, crumbs trailing off it,
        // bursting into a soft splat of snow where it lands
        const p = clamp((f.T + 0.04) / 0.62, 0, 1);
        const hs = a.blShapes?.[`hand${T}`];
        const h0 = hs ? fromRig(a, D, 'torso', apply(hs.M, hs.c)) : [96, 96];
        const o = [h0[0] + 2, h0[1] - 12];
        const X = (u) => o[0] + u * 46;
        const Y = (u) => o[1] - Math.sin(Math.PI * u) * 12 + u * u * 34;
        const fly = clamp(p / 0.8, 0, 1);
        if (p < 0.8) {
          const x = X(fly);
          const y = Y(fly);
          for (let i = 1; i <= 4; i++) {
            const u = Math.max(0, fly - i * 0.05);
            puff(ctx, X(u), Y(u) + Math.sin(i * 2.3) * 1.4, 1.2 - i * 0.18, 0.7 - i * 0.12, ['#ffffff', '#ffd4e0', '#ff8aa8']);
          }
          // (the clump: snow-white, berry and blue syrup running through it, a few white flecks)
          puff(ctx, x, y, 4.6, 1, ['#ffffff', '#f2f6ff', '#9cc8f0']);
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(x, y, 4, 3.5, 0, 0, TAU);
          ctx.clip();
          ctx.fillStyle = rgbaOf('#ff5f86', 0.85);
          ctx.beginPath();
          ctx.ellipse(x - 1.6, y - 1.2, 2.6, 2, -0.4, 0, TAU);
          ctx.fill();
          ctx.fillStyle = rgbaOf('#5cc0ff', 0.85);
          ctx.beginPath();
          ctx.ellipse(x + 1.8, y - 0.6, 2.2, 1.8, 0.3, 0, TAU);
          ctx.fill();
          ctx.restore();
          for (const [dx, dy] of [[-1.4, -2], [1, -2.4], [2.2, 0.4], [-0.4, 0.8]]) {
            ctx.fillStyle = rgbaOf('#ffffff', 0.95);
            ctx.beginPath();
            ctx.arc(x + dx, y + dy, 0.45, 0, TAU);
            ctx.fill();
          }
        } else {
          const q = (p - 0.8) / 0.2;
          const x = X(1);
          const y = Y(1);
          const al = 1 - q;
          for (let i = 0; i < 6; i++) {
            const an = Math.PI + (i / 5) * Math.PI;
            puff(ctx, x + Math.cos(an) * q * 9, y + Math.sin(an) * q * 6, 2.6 * (1 - q * 0.4), al, i % 2 ? ['#ffffff', '#ffd4e0', '#ff8aa8'] : ['#ffffff', '#d8ecff', '#8cc6f2']);
          }
          for (let i = 0; i < 3; i++) flake(ctx, x - 6 + i * 6, y - 3 - q * 8, 2, q * 3 + i, '#ffffff', al);
        }
      } else if (f.k === 'stomp') {
        // the stomp: snow puffing up round her near boot and rolling out both ways along the ground, a few
        // snowflakes popping up out of it
        const p = clamp(f.T / 0.7, 0, 1);
        const b = fxAt(a, D, 'footN', D.J.ankN);
        const g = [b[0] + 2, b[1] + 3];
        const al = Math.sin(Math.PI * Math.min(1, p * 1.3)) * (1 - p * 0.3);
        for (let i = 0; i < 5; i++) {
          for (const sd of [-1, 1]) {
            const q = clamp(p * 1.3 - i * 0.07, 0, 1);
            puff(ctx, g[0] + sd * (3 + q * (12 + i * 7)), g[1] - q * (3 + i) - Math.sin(q * Math.PI) * 3, 3.6 + q * 5 - i * 0.4, al * (1 - i * 0.12));
          }
        }
        for (let i = 0; i < 5; i++) {
          const q = clamp(p * 1.2 - i * 0.06, 0, 1);
          flake(ctx, g[0] - 10 + i * 5, g[1] - 4 - Math.sin(Math.PI * q) * (12 + (i % 2) * 6), 2.2, q * 4 + i, '#ffffff', al);
        }
      }
    }
    // (the snowflake she waits for with her tongue out: drifting down onto it, then gone)
    if (c && c.w > 0.05) {
      const m = fxAt(a, D, 'head', MOUTH);
      const q = clamp((c.u - 0.5) / 1.6, 0, 1);
      if (q < 1) {
        const x = m[0] + 6 * (1 - q) + Math.sin(q * 7) * 2.4 * (1 - q);
        const y = m[1] - 3 - 30 * (1 - q);
        flake(ctx, x, y, 3, q * 4, '#8cc6f2', 0.5 * c.w);
        flake(ctx, x, y, 2.4, q * 4, '#ffffff', c.w);
      }
    }
    ctx.restore();
  }
  return { skirt, top, collar, collarTop, sleeve, sleeveEnds, tights, boot, ice, zipX, fx };
}
